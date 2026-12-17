/**
 * Rate limiting (docs/chatbot-jonaki.md §5.2): @upstash/ratelimit sliding
 * window, 8 requests/minute and 60/day per client. Key = SHA-256(IP + daily
 * salt) — the raw IP is never stored or logged.
 *
 * When Upstash env vars are absent (local dev, unit tests) or Redis is slow,
 * the limiter fails open so the site still answers. On Vercel both vars are
 * set as server-only env vars.
 */
import { createHash } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { getEnv, LIMITS } from './config';

let limiters: { minute: Ratelimit; day: Ratelimit } | null | undefined;

function getLimiters(): { minute: Ratelimit; day: Ratelimit } | null {
  if (limiters !== undefined) return limiters;
  const url = getEnv('UPSTASH_REDIS_REST_URL');
  const token = getEnv('UPSTASH_REDIS_REST_TOKEN');
  if (!url || !token) {
    limiters = null;
    return null;
  }
  try {
    const redis = new Redis({ url, token });
    limiters = {
      minute: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(LIMITS.perMinute, '1 m'),
        prefix: 'pa-jonaki-minute',
      }),
      day: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(LIMITS.perDay, '1 d'),
        prefix: 'pa-jonaki-day',
      }),
    };
  } catch {
    limiters = null;
  }
  return limiters;
}

/** Key = SHA-256(IP + daily salt); the salt is the UTC date. */
export function clientKey(ip: string, now: Date = new Date()): string {
  const dailySalt = now.toISOString().slice(0, 10);
  return createHash('sha256').update(`${ip}${dailySalt}`).digest('hex');
}

export interface RateLimitResult {
  limited: boolean;
  /** False when Upstash is not configured (dev) or errored — the request is allowed. */
  configured: boolean;
}

export async function checkRateLimit(ip: string, now: Date = new Date()): Promise<RateLimitResult> {
  const l = getLimiters();
  if (!l) return { limited: false, configured: false };
  try {
    const key = clientKey(ip, now);
    const [minute, day] = await Promise.all([l.minute.limit(key), l.day.limit(key)]);
    return { limited: !(minute.success && day.success), configured: true };
  } catch {
    // A Redis outage must not take the question box down.
    return { limited: false, configured: true };
  }
}

/** Reset cached limiters (tests only). */
export function _resetRateLimiters(): void {
  limiters = undefined;
}
