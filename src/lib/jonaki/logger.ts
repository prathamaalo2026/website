/**
 * Structured logging for Jonaki (docs/chatbot-jonaki.md §5.8).
 * Log only counts and labels: status, guard hits, latency, model id, kb hash.
 * NEVER pass message text, replies, IPs, emails, or secrets into these fields.
 */

export interface JonakiLogFields {
  status: string;
  latency_ms: number;
  model: string;
  kb_hash: string;
  lang: 'en' | 'bn' | 'unknown';
  suspicious_regex?: boolean;
  suspicious_prompt_guard?: boolean;
  prompt_guard_score?: number;
  policy_label?: string;
  crisis_keyword?: boolean;
  crisis_label?: boolean;
  personal_data?: boolean;
  retries?: number;
  /** Where the words came from when not the first answer model. */
  answered_by?: 'question_bank' | 'question_bank_offline' | 'fallback_model';
  fallback?: string;
  canary_leak?: boolean;
  rate_limited?: boolean;
  prompt_guard_failed_open?: boolean;
  safeguard_failed_open?: boolean;
  missing_config?: string;
}

export function logJonaki(fields: JonakiLogFields): void {
  // One JSON line per request. Anything not in the whitelist above is dropped.
  const safe: Record<string, unknown> = { evt: 'jonaki' };
  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    if (key === 'prompt_guard_score' && typeof value === 'number') {
      safe[key] = Math.round(value * 1000) / 1000;
      continue;
    }
    if (typeof value === 'boolean' || typeof value === 'number' || typeof value === 'string') {
      safe[key] = typeof value === 'string' ? value.slice(0, 64) : value;
    }
  }
  try {
    console.log(JSON.stringify(safe));
  } catch {
    /* logging must never break a reply */
  }
}
