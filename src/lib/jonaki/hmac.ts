/**
 * Reply signing (docs/chatbot-jonaki.md §5.1).
 * Only assistant turns the server itself produced are accepted back as history.
 * Each reply is signed with HMAC-SHA256 using JONAKI_HMAC_SECRET; verification
 * is constant-time. If the secret is missing in a dev process we fall back to an
 * ephemeral per-process secret (signatures still can't be forged from outside).
 */
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { getEnv } from './config';

let ephemeralSecret: string | null = null;

function secret(): string {
  const configured = getEnv('JONAKI_HMAC_SECRET');
  if (configured) return configured;
  if (!ephemeralSecret) ephemeralSecret = randomBytes(32).toString('hex');
  return ephemeralSecret;
}

export function signReply(reply: string): string {
  return createHmac('sha256', secret()).update(reply, 'utf8').digest('hex');
}

export function verifyReply(reply: string, signature: string | undefined | null): boolean {
  if (!signature || typeof signature !== 'string') return false;
  const expected = signReply(reply);
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(signature, 'utf8');
  if (a.length !== b.length) return false;
  try {
    return timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export function hasConfiguredHmacSecret(): boolean {
  return Boolean(getEnv('JONAKI_HMAC_SECRET'));
}
