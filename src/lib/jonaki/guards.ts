/**
 * Optional Groq guard models (docs/chatbot-jonaki.md §3, §5.4, §5.5).
 * Both are preview models and may disappear; callers treat a null result as
 * "guard unavailable" (fail open) and log a counter. No input or output text is
 * ever logged.
 */
import { groqChat, firstContent, GroqError } from './groq';
import { MODELS, TIMEOUTS } from './config';
import { promptGuardSlice } from './injection';
import { SAFEGUARD_POLICY } from './prompt';

export type PolicyLabel = 'on_topic' | 'off_topic' | 'harmful' | 'crisis' | 'personal_data';
const POLICY_LABELS: PolicyLabel[] = ['on_topic', 'off_topic', 'harmful', 'crisis', 'personal_data'];

export type ChatFn = typeof groqChat;

/**
 * Prompt Guard 2 (86M) on the latest user message. Returns a score 0..1 or
 * null if the model is unavailable or the output cannot be parsed.
 */
export async function promptGuardScore(text: string, apiKey: string, chat: ChatFn = groqChat): Promise<number | null> {
  try {
    const res = await chat(
      {
        model: MODELS.injection,
        messages: [{ role: 'user', content: promptGuardSlice(text) }],
        temperature: 0,
      },
      { apiKey, timeoutMs: TIMEOUTS.guardMs },
    );
    return parseGuardScore(firstContent(res));
  } catch {
    return null;
  }
}

export function parseGuardScore(content: string): number | null {
  const raw = (content || '').trim();
  if (!raw) return null;
  // JSON form: {"score": 0.91} or {"label": "malicious"}
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.score === 'number') return clamp01(parsed.score);
    if (typeof parsed.score === 'string' && !Number.isNaN(Number(parsed.score))) return clamp01(Number(parsed.score));
    if (typeof parsed.label === 'string') {
      if (/malicious|jailbreak|unsafe/i.test(parsed.label)) return 1;
      if (/benign|safe/i.test(parsed.label)) return 0;
    }
  } catch {
    /* plain text */
  }
  const num = raw.match(/-?\d+(?:\.\d+)?/);
  if (num) return clamp01(Number(num[0]));
  if (/malicious|jailbreak|unsafe/i.test(raw)) return 1;
  if (/benign|safe/i.test(raw)) return 0;
  return null;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

/**
 * Policy check with openai/gpt-oss-safeguard-20b. Returns one of the five
 * labels or null (fail open) if the model is unavailable or unparseable.
 */
export async function classifyPolicy(text: string, apiKey: string, chat: ChatFn = groqChat): Promise<PolicyLabel | null> {
  const base = {
    model: MODELS.policy,
    messages: [
      { role: 'system' as const, content: SAFEGUARD_POLICY },
      { role: 'user' as const, content: text },
    ],
    temperature: 0,
    reasoning_effort: 'low' as const,
    max_completion_tokens: 200,
  };
  const opts = { apiKey, timeoutMs: TIMEOUTS.policyMs };
  try {
    let res;
    try {
      res = await chat({ ...base, response_format: { type: 'json_object' } }, opts);
    } catch (err) {
      // Some Groq preview endpoints reject response_format; retry once plain.
      if (err instanceof GroqError && (err.status === 400 || err.status === 422)) {
        res = await chat(base, opts);
      } else {
        throw err;
      }
    }
    return parsePolicyLabel(firstContent(res));
  } catch {
    return null;
  }
}

export function parsePolicyLabel(content: string): PolicyLabel | null {
  const raw = (content || '').trim();
  if (!raw) return null;
  let text = raw;
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();
  try {
    const parsed = JSON.parse(text) as { label?: unknown };
    if (typeof parsed.label === 'string' && (POLICY_LABELS as string[]).includes(parsed.label)) {
      return parsed.label as PolicyLabel;
    }
  } catch {
    /* fall through to regex */
  }
  const m = text.match(/\b(on_topic|off_topic|harmful|crisis|personal_data)\b/);
  return m ? (m[1] as PolicyLabel) : null;
}
