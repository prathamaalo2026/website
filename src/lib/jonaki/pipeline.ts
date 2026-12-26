/**
 * Jonaki's request pipeline (docs/chatbot-jonaki.md §5).
 *
 *   validate + normalise input (last 6 turns, ≤600 chars, HMAC-checked history)
 *   → rate limit (Upstash, 8/min + 60/day; fail-open only when Redis is absent)
 *   → crisis screen (keywords + later safeguard label) — fixed helpline reply
 *   → injection screen (regex + Prompt Guard 2, score ≥ 0.85) — calm redirect
 *   → policy check (gpt-oss-safeguard-20b, optional, fail-open)
 *   → known question, word for word? the approved answer, no model
 *   → retrieve knowledge (MiniSearch, within a token budget)
 *   → answer (openai/gpt-oss-120b, else gpt-oss-20b; JSON schema, one retry)
 *   → deterministic output validation (schema, citations, scrub, canary, language, ban-list)
 *
 * No message text, reply text or IP is ever logged.
 */
import { randomBytes } from 'node:crypto';
import { LIMITS, MODELS, TIMEOUTS, getEnv, getFlags, type FeatureFlags } from './config';
import { detectQuestionLang, normaliseInput } from './text';
import { crisisKeywordHit } from './crisis';
import { injectionRegexHit } from './injection';
import { groqChat, firstContent, GroqError, type GroqMessage, type GroqChatBody, type GroqResponse } from './groq';
import { promptGuardScore, classifyPolicy, type ChatFn } from './guards';
import { buildSystemPrompt, wrapVisitorMessage, ANSWER_JSON_SCHEMA } from './prompt';
import { findCloseAnswer, findExactAnswer, followUps, getKnowledgeFor, findChunk, KB_HASH, type KbChunk } from './kb';
import {
  parseModelReply,
  replyMatchesLanguage,
  containsCanary,
  scrubLinksEmailsPhones,
  calmCleanup,
  hallucinationCheck,
  placeClaimCheck,
  redactPersonalData,
  type ModelReply,
} from './validate';
import { signReply, verifyReply } from './hmac';
import { checkRateLimit } from './ratelimit';
import { logJonaki, type JonakiLogFields } from './logger';
import {
  BAD_REQUEST_REPLY,
  CRISIS_REPLY,
  HARMFUL_REPLY,
  NOT_AVAILABLE_REPLY,
  NOT_IN_KNOWLEDGE_REPLY,
  OFF_TOPIC_REPLY,
  PERSONAL_DATA_REPLY,
  RATE_LIMITED_REPLY,
  REDIRECT_REPLY,
  TOO_LONG_REPLY,
} from './replies';

export type ReplyLang = 'en' | 'bn';
export type JonakiStatus =
  | 'answered'
  | 'not_in_knowledge'
  | 'off_topic'
  | 'redirect'
  | 'safety'
  | 'rate_limited'
  | 'error';

export interface JonakiSource {
  id: string;
  title: string;
  url: string;
}

export interface JonakiResponse {
  status: JonakiStatus;
  reply: string;
  citations: string[];
  sources: JonakiSource[];
  reply_lang: ReplyLang;
  /** Questions the visitor may want to ask next, from the question bank. */
  next: string[];
  /** HMAC of `reply`; the widget sends it back so history cannot be forged. */
  signature: string;
}

export interface PipelineDeps {
  ip: string;
  now?: Date;
  /** Injection point for tests; defaults to the real Groq client. */
  chat?: ChatFn;
  flags?: FeatureFlags;
  skipRateLimit?: boolean;
}

export interface PipelineResult {
  httpStatus: number;
  body: JonakiResponse;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

const PROCESS_CANARY = `pa-${randomBytes(12).toString('hex')}`;
const GUARD_THRESHOLD = 0.85;
const MAX_ATTEMPTS = 2;

function canaryValue(): string {
  return getEnv('JONAKI_CANARY') ?? PROCESS_CANARY;
}

/* ---------- Request parsing ---------- */

type ParseResult =
  | { ok: true; turns: ChatTurn[]; questionLang: ReplyLang; pageLang: ReplyLang }
  | { ok: false; kind: 'bad_request' | 'too_long'; lang: ReplyLang };

export function parseRequest(body: unknown): ParseResult {
  const obj = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const pageLang: ReplyLang = obj.pageLang === 'bn' ? 'bn' : 'en';
  const messages = obj.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 60) {
    return { ok: false, kind: 'bad_request', lang: pageLang };
  }

  let tooLongLang: ReplyLang | null = null;
  const collected: ChatTurn[] = [];

  for (const raw of messages) {
    if (!raw || typeof raw !== 'object') return { ok: false, kind: 'bad_request', lang: pageLang };
    const m = raw as Record<string, unknown>;
    const role = m.role;
    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, kind: 'bad_request', lang: pageLang };
    }
    if (typeof m.content !== 'string') {
      return { ok: false, kind: 'bad_request', lang: pageLang };
    }
    if (role === 'user') {
      if (m.content.length > LIMITS.maxUserChars) {
        tooLongLang = tooLongLang ?? detectQuestionLang(m.content.slice(0, LIMITS.maxUserChars));
        continue;
      }
      const content = normaliseInput(m.content);
      if (!content) continue;
      collected.push({ role: 'user', content });
    } else {
      // Only accept assistant turns the server itself signed (docs §5.1).
      const signature = typeof m.signature === 'string' ? m.signature : null;
      if (!signature || !verifyReply(m.content, signature)) continue;
      const content = normaliseInput(m.content);
      if (!content) continue;
      collected.push({ role: 'assistant', content });
    }
  }

  if (tooLongLang) return { ok: false, kind: 'too_long', lang: tooLongLang };

  const turns = collected.slice(-LIMITS.maxTurns);
  if (turns.length === 0) return { ok: false, kind: 'bad_request', lang: pageLang };
  if (turns[turns.length - 1].role !== 'user') return { ok: false, kind: 'bad_request', lang: pageLang };

  const latest = turns[turns.length - 1].content;
  return { ok: true, turns, questionLang: detectQuestionLang(latest), pageLang };
}

/* ---------- Response helpers ---------- */

function makeResponse(
  status: JonakiStatus,
  reply: string,
  replyLang: ReplyLang,
  citations: string[],
  sources: JonakiSource[],
  next: string[],
): JonakiResponse {
  return {
    status,
    reply,
    citations,
    sources,
    reply_lang: replyLang,
    next,
    signature: signReply(reply),
  };
}

function sourcesFor(ids: string[], chunks: KbChunk[], lang: ReplyLang): JonakiSource[] {
  const out: JonakiSource[] = [];
  for (const id of ids) {
    const fromRequest = chunks.find((c) => c.id === id && c.lang === lang) ?? chunks.find((c) => c.id === id);
    const chunk = fromRequest ?? findChunk(id, lang);
    if (chunk) out.push({ id: chunk.id, title: chunk.source ?? chunk.title, url: chunk.url });
  }
  return out;
}

/* ---------- Pipeline ---------- */

export async function runPipeline(body: unknown, deps: PipelineDeps): Promise<PipelineResult> {
  const started = Date.now();
  const ip = deps.ip || 'unknown';
  const now = deps.now ?? new Date();
  const chat: ChatFn = deps.chat ?? groqChat;
  const flags = deps.flags ?? getFlags();
  const envKey = getEnv('GROQ_API_KEY');
  const apiKey = envKey ?? 'test-key';
  const canCallModel = Boolean(envKey) || chat !== groqChat;

  const logExtra: Partial<JonakiLogFields> = {};

  const finish = (
    status: JonakiStatus,
    reply: string,
    lang: ReplyLang,
    opts: { citations?: string[]; sources?: JonakiSource[]; next?: string[]; log?: Partial<JonakiLogFields> } = {},
  ): PipelineResult => {
    logJonaki({
      status,
      latency_ms: Date.now() - started,
      model: MODELS.answer,
      kb_hash: KB_HASH,
      lang,
      ...logExtra,
      ...opts.log,
    });
    return {
      httpStatus: 200,
      body: makeResponse(status, reply, lang, opts.citations ?? [], opts.sources ?? [], opts.next ?? []),
    };
  };

  // 1. Validate + normalise input.
  const parsedReq = parseRequest(body);
  if (!parsedReq.ok) {
    if (parsedReq.kind === 'too_long') {
      return finish('error', TOO_LONG_REPLY[parsedReq.lang], parsedReq.lang, { log: { fallback: 'too_long' } });
    }
    return finish('error', BAD_REQUEST_REPLY[parsedReq.lang], parsedReq.lang, { log: { fallback: 'bad_request' } });
  }
  const { turns, questionLang } = parsedReq;
  const latestUser = turns[turns.length - 1].content;

  // 2. Rate limit.
  if (!deps.skipRateLimit) {
    const limit = await checkRateLimit(ip, now);
    if (limit.limited) {
      return finish('rate_limited', RATE_LIMITED_REPLY[questionLang], questionLang, {
        log: { rate_limited: true },
      });
    }
  }

  // 3. Crisis screen — keyword first, never skipped, no LLM call.
  if (crisisKeywordHit(latestUser)) {
    return finish('safety', CRISIS_REPLY[questionLang], questionLang, { log: { crisis_keyword: true } });
  }

  // 4. Injection screen — regex first, then Prompt Guard 2 (optional).
  let suspicious = injectionRegexHit(latestUser);
  if (suspicious) logExtra.suspicious_regex = true;
  if (!suspicious && flags.usePromptGuard && canCallModel) {
    const score = await promptGuardScore(latestUser, apiKey, chat);
    if (score === null) {
      logExtra.prompt_guard_failed_open = true;
    } else {
      logExtra.prompt_guard_score = score;
      if (score >= GUARD_THRESHOLD) {
        suspicious = true;
        logExtra.suspicious_prompt_guard = true;
      }
    }
  }
  if (suspicious) {
    return finish('redirect', REDIRECT_REPLY[questionLang], questionLang);
  }

  // 5. Policy check — gpt-oss-safeguard-20b (optional, fail-open).
  let personalData = false;
  if (flags.useSafeguard && canCallModel) {
    const label = await classifyPolicy(latestUser, apiKey, chat);
    if (label === null) {
      logExtra.safeguard_failed_open = true;
    } else {
      logExtra.policy_label = label;
      if (label === 'crisis') {
        logExtra.crisis_label = true;
        return finish('safety', CRISIS_REPLY[questionLang], questionLang);
      }
      if (label === 'harmful') {
        return finish('redirect', HARMFUL_REPLY[questionLang], questionLang);
      }
      // An exact match to an approved question is on topic, whatever the classifier says.
      if (label === 'off_topic' && !findExactAnswer(latestUser, questionLang)) {
        return finish('off_topic', OFF_TOPIC_REPLY[questionLang], questionLang);
      }
      if (label === 'personal_data') {
        personalData = true;
        logExtra.personal_data = true;
      }
    }
  }

  // 6. Knowledge base.
  const userTurns = turns.filter((turn) => turn.role === 'user').map((turn) => turn.content);
  const nextFor = (citations: string[]) => followUps(latestUser, citations, questionLang, userTurns);
  /** An approved answer from the question bank, exactly as the team wrote it. */
  const fromBank = (chunk: KbChunk, reply: string, log: Partial<JonakiLogFields>) =>
    finish('answered', reply, questionLang, {
      citations: [chunk.id],
      sources: sourcesFor([chunk.id], [chunk], questionLang),
      next: nextFor([chunk.id]),
      log,
    });

  // A known question asked word for word has an approved answer, so no model is needed.
  const known = personalData ? undefined : findExactAnswer(latestUser, questionLang);
  if (known) return fromBank(known, known.text, { answered_by: 'question_bank' });

  const { coreChunk, chunks } = getKnowledgeFor(latestUser, questionLang, userTurns[userTurns.length - 2]);
  const providedChunks: KbChunk[] = [coreChunk, ...chunks];
  const allowedIds = new Set(providedChunks.map((c) => c.id));
  const canary = canaryValue();

  if (!canCallModel) {
    return finish('error', NOT_AVAILABLE_REPLY[questionLang], questionLang, {
      log: { missing_config: 'GROQ_API_KEY' },
    });
  }

  // 7. Answer call.
  const systemPrompt = buildSystemPrompt({ canary, coreChunk, chunks });

  const buildAnswerMessages = (reminder?: string): GroqMessage[] => {
    const sys = reminder ? `${systemPrompt}\n\nREMINDER: ${reminder}` : systemPrompt;
    const messages: GroqMessage[] = [{ role: 'system', content: sys }];
    for (const turn of turns) {
      if (turn.role === 'user') {
        const content = personalData ? redactPersonalData(turn.content) : turn.content;
        messages.push({ role: 'user', content: wrapVisitorMessage(content) });
      } else {
        messages.push({ role: 'assistant', content: turn.content });
      }
    }
    return messages;
  };

  const askModel = async (model: string, messages: GroqMessage[]): Promise<GroqResponse> => {
    const base: GroqChatBody = {
      model,
      messages,
      temperature: 0.2,
      reasoning_effort: 'medium',
      max_completion_tokens: 700,
    };
    try {
      return await chat(
        { ...base, response_format: { type: 'json_schema', json_schema: ANSWER_JSON_SCHEMA } },
        { apiKey, timeoutMs: TIMEOUTS.answerMs },
      );
    } catch (err) {
      // If Groq rejects the json_schema response format for this model, retry
      // the same call with json_object + Zod validation (documented in config.ts).
      if (err instanceof GroqError && (err.status === 400 || err.status === 422)) {
        return await chat(
          { ...base, response_format: { type: 'json_object' } },
          { apiKey, timeoutMs: TIMEOUTS.answerMs },
        );
      }
      throw err;
    }
  };

  // Each model has its own budget on Groq. When the first is over its budget or
  // down, the second answers, and every check below applies to it unchanged.
  let answerModel: string = MODELS.answer;
  const callAnswerModel = async (messages: GroqMessage[]): Promise<GroqResponse> => {
    try {
      return await askModel(answerModel, messages);
    } catch (err) {
      if (answerModel !== MODELS.answer) throw err;
      answerModel = MODELS.answerFallback;
      logExtra.answered_by = 'fallback_model';
      return askModel(answerModel, messages);
    }
  };

  let finalReply: ModelReply | null = null;
  let failReason = 'unknown';
  let retryReminder: string | undefined;
  let attemptsUsed = 0;
  let canaryLeaked = false;
  let upstreamFailure = false;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    attemptsUsed = attempt + 1;
    let res: GroqResponse;
    try {
      res = await callAnswerModel(buildAnswerMessages(attempt === 0 ? undefined : retryReminder));
    } catch (err) {
      upstreamFailure = true;
      failReason = err instanceof GroqError ? `model_${err.status || err.message}` : 'model_error';
      // A 429 is Groq's token/request budget: retrying right away only spends
      // more of it. Stop and tell the visitor Jonaki is unavailable.
      if (err instanceof GroqError && err.status === 429) break;
      retryReminder = 'Return only the JSON object matching the schema.';
      continue;
    }
    upstreamFailure = false;

    const content = firstContent(res);
    if (containsCanary(content, canary)) {
      canaryLeaked = true;
      failReason = 'canary';
      break;
    }
    const parsed = parseModelReply(content);
    if (!parsed) {
      failReason = 'schema';
      retryReminder =
        'Your previous reply was not valid JSON matching the schema. Return only the JSON object with fields status, reply, citations and reply_lang.';
      continue;
    }
    if (parsed.status === 'answered') {
      const unique = Array.from(new Set(parsed.citations));
      if (unique.length === 0 || unique.some((id) => !allowedIds.has(id))) {
        failReason = 'citations';
        retryReminder =
          'Cite at least one chunk id from the KNOWLEDGE section, and cite only chunk ids that appear in KNOWLEDGE.';
        continue;
      }
      parsed.citations = unique.slice(0, LIMITS.maxCitations);
    } else {
      parsed.citations = [];
    }
    if (containsCanary(parsed.reply, canary)) {
      canaryLeaked = true;
      failReason = 'canary';
      break;
    }
    if (parsed.reply_lang !== questionLang) {
      failReason = 'language';
      retryReminder =
        questionLang === 'bn'
          ? 'The visitor asked in Bengali. Reply in Bengali script and set reply_lang to "bn".'
          : 'The visitor asked in English. Reply in English and set reply_lang to "en".';
      continue;
    }
    if (!replyMatchesLanguage(parsed.reply, questionLang)) {
      failReason = 'language_script';
      retryReminder =
        questionLang === 'bn'
          ? 'Write the reply text in Bengali script and set reply_lang to "bn".'
          : 'Write the reply text in English and set reply_lang to "en".';
      continue;
    }

    const cleaned = calmCleanup(scrubLinksEmailsPhones(parsed.reply, providedChunks));
    if (!cleaned) {
      failReason = 'empty_reply';
      retryReminder = 'Write a short, helpful reply.';
      continue;
    }
    const hallucination = hallucinationCheck(cleaned, chunks, coreChunk);
    if (!hallucination.ok) {
      failReason = `ban_list_${hallucination.reason ?? 'hit'}`;
      retryReminder =
        'State only what is written in the KNOWLEDGE chunks. Do not add numbers, dates, fees, places or registration claims.';
      continue;
    }
    if (!placeClaimCheck(cleaned, chunks, coreChunk)) {
      failReason = 'ban_list_place';
      retryReminder = 'Do not name a place: the location is not chosen yet.';
      continue;
    }
    if (!replyMatchesLanguage(cleaned, questionLang)) {
      failReason = 'language_after_scrub';
      retryReminder =
        questionLang === 'bn'
          ? 'Write the reply text in Bengali script and set reply_lang to "bn".'
          : 'Write the reply text in English and set reply_lang to "en".';
      continue;
    }

    finalReply = { status: parsed.status, reply: cleaned, citations: parsed.citations, reply_lang: parsed.reply_lang };
    break;
  }

  const retries = Math.max(0, attemptsUsed - 1);

  // Fallback reply — fixed text, no model content.
  if (!finalReply) {
    if (personalData) {
      return finish('redirect', PERSONAL_DATA_REPLY[questionLang], questionLang, {
        log: { retries, fallback: failReason, canary_leak: canaryLeaked || undefined },
      });
    }
    // The question bank can still answer when no model can, if it holds a close match.
    // The matched question is shown, so the visitor sees what is being answered.
    const close = upstreamFailure ? findCloseAnswer(latestUser, questionLang) : undefined;
    if (close) {
      return fromBank(close, `${close.title}\n${close.text}`, { retries, fallback: failReason, answered_by: 'question_bank_offline' });
    }
    if (upstreamFailure) {
      // Groq was unreachable, timed out or rate-limited us. That is a server
      // problem, not "this isn't on the website" — say so honestly.
      return finish('error', NOT_AVAILABLE_REPLY[questionLang], questionLang, {
        sources: sourcesFor(chunks.slice(0, 2).map((c) => c.id), chunks, questionLang),
        log: { retries, fallback: failReason, canary_leak: canaryLeaked || undefined },
      });
    }
    return finish('not_in_knowledge', NOT_IN_KNOWLEDGE_REPLY[questionLang], questionLang, {
      log: { retries, fallback: failReason, canary_leak: canaryLeaked || undefined },
    });
  }

  // Personal-data note (§5.5): always prepend the note, answer the rest if answered.
  if (personalData) {
    if (finalReply.status === 'answered') {
      const reply = `${PERSONAL_DATA_REPLY[questionLang]}\n\n${finalReply.reply}`;
      const sources = sourcesFor(finalReply.citations, providedChunks, questionLang);
      return finish('answered', reply, questionLang, {
        citations: finalReply.citations,
        sources,
        next: nextFor(finalReply.citations),
        log: { retries, personal_data: true },
      });
    }
    return finish('redirect', PERSONAL_DATA_REPLY[questionLang], questionLang, {
      log: { retries, personal_data: true },
    });
  }

  const status: JonakiStatus = finalReply.status;
  const citations = status === 'answered' ? finalReply.citations : [];
  const sources = status === 'answered' ? sourcesFor(citations, providedChunks, questionLang) : [];

  return finish(status, finalReply.reply, questionLang, {
    citations,
    sources,
    next: status === 'off_topic' ? [] : nextFor(citations),
    log: { retries },
  });
}
