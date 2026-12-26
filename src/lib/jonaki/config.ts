/**
 * Jonaki configuration — every model id and limit lives here
 * (docs/chatbot-jonaki.md §3). Never use a model id that isn't in this file.
 *
 * Structured outputs: the answer call asks for `json_schema` first (Groq's
 * OpenAI-compatible `response_format` with a strict schema); if Groq rejects
 * that for the pinned model we retry the same call with `json_object` and
 * validate with Zod. STRUCTURED_OUTPUT_MODE records which one is used first,
 * as required by docs/chatbot-jonaki.md §5.6.
 */

export const MODELS = {
  answer: 'openai/gpt-oss-120b',
  /** Used when the first answer model is over its budget or unreachable. Its budget is separate. */
  answerFallback: 'openai/gpt-oss-20b',
  injection: 'meta-llama/llama-prompt-guard-2-86m',
  policy: 'openai/gpt-oss-safeguard-20b',
} as const;

/** Order tried for the answer call's response_format. */
export const STRUCTURED_OUTPUT_MODE: 'json_schema' = 'json_schema';

export const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const LIMITS = {
  /** Keep only the last 6 turns of history (docs §5.1). */
  maxTurns: 6,
  /** Each user message ≤ 600 characters. */
  maxUserChars: 600,
  /** Reply schema max length. */
  maxReplyChars: 900,
  maxCitations: 4,
  /** Knowledge sent with one question, besides the core facts (docs §4). */
  knowledgeTokens: 1100,
  knowledgeChunks: 7,
  /** Sliding-window limits per client (docs §5.2). */
  perMinute: 8,
  perDay: 60,
} as const;

export const TIMEOUTS = {
  answerMs: 12_000,
  guardMs: 4_000,
  policyMs: 6_000,
} as const;

export const RATE_LIMIT_REPLY_AFTER_SECONDS = 60;

export type FeatureFlags = {
  usePromptGuard: boolean;
  useSafeguard: boolean;
};

type EnvSource = Record<string, string | undefined>;

function readEnv(name: string): string | undefined {
  // Vercel injects runtime env vars into process.env. Locally, Vite/Astro loads
  // .env files into import.meta.env. Check both; never read from a client bundle.
  let fromImportMeta: string | undefined;
  try {
    fromImportMeta = (import.meta.env as unknown as EnvSource | undefined)?.[name];
  } catch {
    fromImportMeta = undefined;
  }
  const raw = fromImportMeta ?? process.env[name];
  if (raw === undefined || raw === null) return undefined;
  const value = String(raw).trim();
  return value === '' ? undefined : value;
}

function boolEnv(name: string, fallback: boolean): boolean {
  const raw = readEnv(name);
  if (raw === undefined) return fallback;
  return !/^(0|false|no|off)$/i.test(raw);
}

export function getFlags(): FeatureFlags {
  return {
    usePromptGuard: boolEnv('USE_PROMPT_GUARD', true),
    useSafeguard: boolEnv('USE_SAFEGUARD', true),
  };
}

export function getEnv(name: string): string | undefined {
  return readEnv(name);
}

/** True when the server has enough configuration to call Groq. */
export function hasGroqKey(): boolean {
  return Boolean(readEnv('GROQ_API_KEY'));
}
