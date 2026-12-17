/**
 * Server-side validation and forwarding for on-site forms (/join, /find-a-place).
 *
 * Submissions are validated with Zod, optionally rate-limited with Upstash,
 * and forwarded directly to the Google Apps Script webhook URL stored in
 * GOOGLE_SHEET_WEBHOOK_URL. No personal data is stored on the site or logged.
 */
import { z } from 'zod';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { getEnv } from '../jonaki/config';
import { clientKey } from '../jonaki/ratelimit';
import { normaliseInput } from '../jonaki/text';

export type FormKind = 'membership' | 'place';
export type FormLang = 'en' | 'bn';

const FIELD_LIMITS = {
  short: 160,
  medium: 200,
  long: 1200,
} as const;

const WEBHOOK_TIMEOUT_MS = 10_000;

function cleanText(max: number) {
  return z
    .string()
    .transform((v) => normaliseInput(v))
    .refine((v) => v.length > 0, { message: 'required' })
    .refine((v) => v.length <= max, { message: 'too_long' });
}

function optionalText(max: number) {
  return z
    .string()
    .optional()
    .default('')
    .transform((v) => normaliseInput(v))
    .refine((v) => v.length <= max, { message: 'too_long' });
}

const baseFields = {
  lang: z.enum(['en', 'bn']).default('en'),
  website: z.string().optional().default(''),
};

export const membershipSchema = z.object({
  ...baseFields,
  form: z.literal('membership'),
  name: cleanText(120),
  contact: cleanText(FIELD_LIMITS.short),
  city: cleanText(120),
  languages: cleanText(FIELD_LIMITS.medium),
  hours: cleanText(80),
  role: cleanText(FIELD_LIMITS.long),
});

export const placeSchema = z.object({
  ...baseFields,
  form: z.literal('place'),
  location: cleanText(FIELD_LIMITS.medium),
  placeType: cleanText(FIELD_LIMITS.medium),
  owner: cleanText(FIELD_LIMITS.short),
  relation: cleanText(FIELD_LIMITS.short),
  contact: cleanText(FIELD_LIMITS.short),
  notes: optionalText(FIELD_LIMITS.long),
});

export const submissionSchema = z.discriminatedUnion('form', [membershipSchema, placeSchema]);

export type SubmissionPayload = z.infer<typeof submissionSchema>;

export interface SubmitResponse {
  ok: boolean;
  status: 'saved' | 'invalid' | 'rate_limited' | 'unconfigured' | 'error';
  fieldErrors?: Record<string, string>;
}

export interface SubmitResult {
  httpStatus: number;
  body: SubmitResponse;
}

export type WebhookFetch = (url: string, init: RequestInit) => Promise<Response>;

export interface SubmitDeps {
  ip: string;
  now?: Date;
  fetchFn?: WebhookFetch;
  webhookUrl?: string | null;
  webhookSecret?: string | null;
  skipRateLimit?: boolean;
}

let formLimiters: { minute: Ratelimit; day: Ratelimit } | null | undefined;

function getFormLimiters(): { minute: Ratelimit; day: Ratelimit } | null {
  if (formLimiters !== undefined) return formLimiters;
  const url = getEnv('UPSTASH_REDIS_REST_URL');
  const token = getEnv('UPSTASH_REDIS_REST_TOKEN');
  if (!url || !token) {
    formLimiters = null;
    return null;
  }
  try {
    const redis = new Redis({ url, token });
    formLimiters = {
      minute: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(5, '1 m'),
        prefix: 'pa-form-minute',
      }),
      day: new Ratelimit({
        redis,
        limiter: Ratelimit.slidingWindow(25, '1 d'),
        prefix: 'pa-form-day',
      }),
    };
  } catch {
    formLimiters = null;
  }
  return formLimiters;
}

async function isRateLimited(ip: string, now: Date): Promise<boolean> {
  const limiters = getFormLimiters();
  if (!limiters) return false;
  try {
    const key = clientKey(ip, now);
    const [minute, day] = await Promise.all([limiters.minute.limit(key), limiters.day.limit(key)]);
    return !(minute.success && day.success);
  } catch {
    return false;
  }
}

export function _resetFormRateLimiters(): void {
  formLimiters = undefined;
}

export function hasSheetWebhook(): boolean {
  return Boolean(getEnv('GOOGLE_SHEET_WEBHOOK_URL'));
}

export async function handleSubmission(raw: unknown, deps: SubmitDeps): Promise<SubmitResult> {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};

  // Honeypot: silently succeed without touching the sheet if filled by a bot.
  if (typeof obj.website === 'string' && obj.website.trim().length > 0) {
    return { httpStatus: 200, body: { ok: true, status: 'saved' } };
  }

  const parsed = submissionSchema.safeParse(obj);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      httpStatus: 400,
      body: { ok: false, status: 'invalid', fieldErrors },
    };
  }

  if (!deps.skipRateLimit && (await isRateLimited(deps.ip, deps.now ?? new Date()))) {
    return {
      httpStatus: 429,
      body: { ok: false, status: 'rate_limited' },
    };
  }

  const webhookUrl =
    deps.webhookUrl !== undefined ? deps.webhookUrl : getEnv('GOOGLE_SHEET_WEBHOOK_URL') ?? null;
  if (!webhookUrl) {
    return {
      httpStatus: 503,
      body: { ok: false, status: 'unconfigured' },
    };
  }

  const webhookSecret =
    deps.webhookSecret !== undefined ? deps.webhookSecret : getEnv('GOOGLE_SHEET_WEBHOOK_SECRET') ?? null;

  const { website: _honeypot, ...fields } = parsed.data;
  const forwardPayload = webhookSecret ? { ...fields, secret: webhookSecret } : fields;

  const fetchImpl = deps.fetchFn ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetchImpl(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(forwardPayload),
      redirect: 'follow',
      signal: controller.signal,
    });
    if (!response.ok) {
      return { httpStatus: 502, body: { ok: false, status: 'error' } };
    }
    const text = await response.text();
    if (text) {
      try {
        const json = JSON.parse(text) as { ok?: boolean };
        if (json.ok === false) {
          return { httpStatus: 502, body: { ok: false, status: 'error' } };
        }
      } catch {
        // Apps Script redirects occasionally return HTML on auth errors.
        if (text.toLowerCase().includes('<html')) {
          return { httpStatus: 502, body: { ok: false, status: 'error' } };
        }
      }
    }
    return { httpStatus: 200, body: { ok: true, status: 'saved' } };
  } catch {
    return { httpStatus: 502, body: { ok: false, status: 'error' } };
  } finally {
    clearTimeout(timer);
  }
}
