/**
 * Minimal Groq Chat Completions client (OpenAI-compatible). Server-side only:
 * the GROQ_API_KEY comes from server env and is never logged or returned.
 */
import { GROQ_API_URL } from './config';

export class GroqError extends Error {
  status: number;
  bodySnippet: string;
  constructor(message: string, status = 0, bodySnippet = '') {
    super(message);
    this.name = 'GroqError';
    this.status = status;
    this.bodySnippet = bodySnippet;
  }
}

export interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GroqChatBody {
  model: string;
  messages: GroqMessage[];
  temperature?: number;
  max_completion_tokens?: number;
  reasoning_effort?: 'low' | 'medium' | 'high';
  response_format?: Record<string, unknown>;
  top_p?: number;
  [key: string]: unknown;
}

export interface GroqChoice {
  message?: { role?: string; content?: string | null };
  finish_reason?: string;
}

export interface GroqResponse {
  choices?: GroqChoice[];
  usage?: Record<string, unknown>;
  [key: string]: unknown;
}

export async function groqChat(
  body: GroqChatBody,
  opts: { apiKey: string; timeoutMs: number },
): Promise<GroqResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs);
  let res: Response;
  try {
    res = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${opts.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    throw new GroqError(aborted ? 'timeout' : 'network', 0, '');
  } finally {
    clearTimeout(timer);
  }

  const raw = await res.text();
  if (!res.ok) {
    // Keep only a short, safe snippet of the error body (no secrets are in it).
    let snippet = raw.slice(0, 400);
    try {
      const parsed = JSON.parse(raw) as { error?: { message?: string; type?: string; code?: string } };
      if (parsed?.error?.message) snippet = String(parsed.error.message).slice(0, 400);
    } catch {
      /* raw text snippet */
    }
    throw new GroqError(`http_${res.status}`, res.status, snippet);
  }
  try {
    return JSON.parse(raw) as GroqResponse;
  } catch {
    throw new GroqError('invalid_json', res.status, '');
  }
}

/** Extract the first choice's text content. */
export function firstContent(res: GroqResponse): string {
  const content = res.choices?.[0]?.message?.content;
  return typeof content === 'string' ? content : '';
}
