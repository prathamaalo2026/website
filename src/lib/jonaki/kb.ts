/**
 * Jonaki's knowledge base access (docs/chatbot-jonaki.md §4).
 *
 * src/generated/kb.json is built at deploy time by scripts/build-kb.mjs, which
 * skips every block containing TODO(team). It is imported statically so the
 * Vercel function bundle includes it.
 *
 * Only the passages that bear on the question are sent to the model: MiniSearch
 * (BM25) ranks them, and a token budget caps them. The knowledge base can grow
 * without a question costing more, which matters because Groq's free tier
 * allows 8,000 tokens a minute.
 */
import MiniSearch from 'minisearch';
import kbJson from '../../generated/kb.json';
import { LIMITS } from './config';

export type Lang = 'en' | 'bn';

export interface KbChunk {
  id: string;
  lang: Lang;
  title: string;
  url: string;
  text: string;
  /** Question-bank entries only: other phrasings (search only) and follow-up ids. */
  ask?: string[];
  next?: string[];
  /** Name of the page section the answer comes from, for the link under it. */
  source?: string;
}

interface KbData {
  builtAt: string;
  hash: string;
  chunks: KbChunk[];
  coreFacts: Record<Lang, KbChunk>;
  stats: {
    tokens: Record<string, number>;
    chunkCount: Record<string, number>;
    faqIncluded: boolean;
  };
}

const kb = kbJson as unknown as KbData;

export const KB_HASH: string = kb.hash;
export const KB_STATS = kb.stats;

const isFaq = (c: KbChunk) => c.id.startsWith('faq/');

/** Same estimate as scripts/build-kb.mjs. */
export function estimateTokens(text: string, lang: Lang): number {
  return Math.ceil(text.length / (lang === 'bn' ? 2.2 : 4));
}

/** Lower-case words with punctuation gone; Bengali vowel signs are kept. */
export function words(text: string): string[] {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter(Boolean);
}

/** Words that carry no topic, so a match on them alone means nothing. */
const STOP = new Set(
  words(`a an the is are was were be am do does did you your yours we our i me my it its this that these those of to in on at for
    from by with and or but if so what which who whom whose when where why how can could will would shall should may might have has
    had there here about any some get got tell please pratham aalo school want need more much many yet now like just also
    কি কী কে কোন কোনো কেন কবে কোথায় কীভাবে কেমন কত আপনি আপনারা আপনাদের আপনার আমি আমার আমরা আমাদের তুমি তোমার তোমরা এই সেই এটা ওটা
    এর ও আর বা না হবে হয় হয়েছে আছে করে করতে করেন করব চাই পারি প্রথম আলো আলোর স্কুল স্কুলে স্কুলের স্কুলটা একটা এখন এখনও জন্য সঙ্গে থেকে
    ki ke kon kono keno kobe kothay kibhabe kivabe kemon koto apni apnara apnader apnar ami amar amra amader tumi tomar ei eta ta ar ba na hobe hoy ache achhe kore korte koren korbo chai pari`),
);
const topicWords = (text: string) => words(text).filter((w) => !STOP.has(w));

const searchers: Partial<Record<Lang, MiniSearch>> = {};

function getSearcher(lang: Lang): MiniSearch {
  const existing = searchers[lang];
  if (existing) return existing;
  const searcher = new MiniSearch({
    fields: ['title', 'ask', 'text'],
    storeFields: [],
    idField: 'id',
    tokenize: words,
    processTerm: (term) => (STOP.has(term) ? null : term),
    searchOptions: { boost: { title: 3, ask: 2.5 }, prefix: (t) => t.length > 3, fuzzy: (t) => (t.length > 4 ? 0.2 : false) },
  });
  searcher.addAll(
    kb.chunks.filter((c) => c.lang === lang).map((c) => ({ id: c.id, title: c.title, ask: (c.ask ?? []).join('\n'), text: c.text })),
  );
  searchers[lang] = searcher;
  return searcher;
}

const byKey = new Map(kb.chunks.map((c) => [`${c.lang}:${c.id}`, c]));

function rank(question: string, lang: Lang): { chunk: KbChunk; score: number }[] {
  return getSearcher(lang)
    .search(question)
    .flatMap((h) => {
      const chunk = byKey.get(`${lang}:${String(h.id)}`);
      return chunk ? [{ chunk, score: h.score }] : [];
    });
}

export interface RetrievedKnowledge {
  coreChunk: KbChunk;
  chunks: KbChunk[];
}

/** What to show the model when a question matches nothing ("tell me more"). */
const STARTERS = ['faq/what', 'faq/who-for', 'faq/now', 'faq/volunteer'];

/**
 * The passages that bear on a question, best first, within the token budget.
 * `previous` is the visitor's last question: a short follow-up ("why?") is
 * searched together with it.
 */
export function getKnowledgeFor(question: string, lang: Lang, previous = ''): RetrievedKnowledge {
  const query = previous && topicWords(question).length < 3 ? `${question} ${previous}` : question;
  let picked = rank(query, lang).map((r) => r.chunk);
  if (picked.length === 0) picked = STARTERS.map((id) => byKey.get(`${lang}:${id}`)!).filter(Boolean);

  const chunks: KbChunk[] = [];
  let budget = LIMITS.knowledgeTokens;
  for (const chunk of picked) {
    if (chunks.length >= LIMITS.knowledgeChunks) break;
    const cost = estimateTokens(`${chunk.title}\n${chunk.text}`, lang) + 40;
    if (cost > budget) continue;
    budget -= cost;
    chunks.push(chunk);
  }
  return { coreChunk: kb.coreFacts[lang], chunks };
}

/* ---------- The question bank ---------- */

const plain = (text: string) => words(text).join(' ');
const exact = new Map<string, string>();
for (const c of kb.chunks) {
  if (isFaq(c)) for (const q of [c.title, ...(c.ask ?? [])]) if (!exact.has(plain(q))) exact.set(plain(q), c.id);
}

/** The approved answer when the visitor asked one of the known questions word for word. */
export function findExactAnswer(question: string, lang: Lang): KbChunk | undefined {
  const id = exact.get(plain(question));
  return id ? byKey.get(`${lang}:${id}`) : undefined;
}

/**
 * The approved answer closest to the question, for when no model can be
 * reached. Strict: at least half of the question's topic words must appear in the
 * question bank's own phrasings, otherwise nothing is returned.
 */
export function findCloseAnswer(question: string, lang: Lang): KbChunk | undefined {
  const asked = topicWords(question);
  if (asked.length === 0) return undefined;
  for (const { chunk } of rank(question, lang).slice(0, 4)) {
    if (!isFaq(chunk)) continue;
    const known = new Set([chunk.title, ...(chunk.ask ?? [])].flatMap(topicWords));
    const hits = asked.filter((w) => known.has(w) || (w.length > 4 && [...known].some((k) => k.length > 3 && (k.startsWith(w) || w.startsWith(k)))));
    if (hits.length / asked.length >= 0.5) return chunk;
  }
  return undefined;
}

/** Up to two follow-up questions, in the visitor's language, that they have not asked. */
export function followUps(question: string, citations: string[], lang: Lang, asked: string[]): string[] {
  const seen = new Set(asked.map((q) => exact.get(plain(q))).filter(Boolean));
  const lead = citations.find((id) => id.startsWith('faq/')) ?? rank(question, lang).find((r) => isFaq(r.chunk))?.chunk.id;
  if (!lead) return [];
  return (byKey.get(`${lang}:${lead}`)?.next ?? [])
    .map((id) => `faq/${id}`)
    .filter((id) => !seen.has(id))
    .flatMap((id) => byKey.get(`${lang}:${id}`)?.title ?? [])
    .slice(0, 2);
}

/** Find a chunk by id, preferring the given language. */
export function findChunk(id: string, lang?: Lang): KbChunk | undefined {
  if (id === 'core-facts') return kb.coreFacts[lang ?? 'en'];
  return (lang && byKey.get(`${lang}:${id}`)) || kb.chunks.find((c) => c.id === id);
}

/** All chunk ids known to the KB (both languages) — used by tests and sources. */
export function allChunkIds(): string[] {
  return Array.from(new Set<string>(['core-facts', ...kb.chunks.map((c) => c.id)]));
}
