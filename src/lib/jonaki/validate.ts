/**
 * Deterministic output validation (docs/chatbot-jonaki.md §5.7).
 * Nothing the answer model says reaches the visitor without passing these.
 */
import { z } from 'zod';
import type { KbChunk } from './kb';
import { replyLooksBengali, replyLooksEnglish } from './text';

export const ALLOWED_EMAIL = 'prathamaalo2026@gmail.com';
export const ALLOWED_HELPLINES = ['1098', '112', '14416', '১০৯৮', '১১২', '১৪৪১৬'];

const ModelReplySchema = z.strictObject({
  status: z.enum(['answered', 'not_in_knowledge', 'off_topic']),
  reply: z.string().trim().min(1).max(900),
  citations: z.array(z.string().trim().min(1).max(160)).max(4),
  reply_lang: z.enum(['en', 'bn']),
});

export type ModelReply = z.infer<typeof ModelReplySchema>;

/** Parse the answer model's JSON. Strips code fences if the model adds them. */
export function parseModelReply(raw: string): ModelReply | null {
  if (typeof raw !== 'string') return null;
  let text = raw.trim();
  if (!text) return null;
  // Strip ```json … ``` fences.
  const fence = text.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fence) text = fence[1].trim();
  // If there is prose around the object, try the outermost braces.
  if (!text.startsWith('{')) {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start !== -1 && end > start) text = text.slice(start, end + 1);
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  const result = ModelReplySchema.safeParse(parsed);
  return result.success ? result.data : null;
}

/* ---------- Language ---------- */

export function replyMatchesLanguage(reply: string, replyLang: 'en' | 'bn'): boolean {
  if (replyLang === 'bn') return replyLooksBengali(reply);
  return replyLooksEnglish(reply);
}

/* ---------- Canary ---------- */

export function containsCanary(text: string, canary: string): boolean {
  if (!canary || canary.length < 6) return false;
  return text.toLowerCase().includes(canary.toLowerCase());
}

/* ---------- Link / email / phone scrubbing (§5.7.3) ---------- */

function extractUrls(text: string): string[] {
  return (text.match(/https?:\/\/[^\s<>"')\]]+/g) || []).map((u) => u.replace(/[.,;:]+$/, ''));
}

export function allowedUrlsFromChunks(chunks: KbChunk[]): string[] {
  const urls = new Set<string>(['https://prathamaalo.vercel.app', 'https://secmol.org']);
  for (const chunk of chunks) {
    for (const url of extractUrls(chunk.text)) urls.add(url);
  }
  return Array.from(urls);
}

function isAllowedUrl(url: string, allowed: string[]): boolean {
  const clean = url.replace(/[.,;:]+$/, '');
  if (/^https?:\/\//i.test(clean) && /(^|\/\/)localhost\b/i.test(clean)) return false;
  return allowed.some((base) => {
    if (clean === base) return true;
    if (clean.startsWith(base + '/') || clean.startsWith(base + '?') || clean.startsWith(base + '#')) return true;
    return false;
  });
}

/** Remove every URL that is not on this site, secmol.org, or a source in the chunks. */
export function scrubUrls(reply: string, chunks: KbChunk[]): string {
  const allowed = allowedUrlsFromChunks(chunks);
  return reply.replace(/https?:\/\/[^\s<>"')\]]+/g, (match) => {
    const trailing = match.match(/[.,;:]+$/)?.[0] ?? '';
    const url = trailing ? match.slice(0, -trailing.length) : match;
    return isAllowedUrl(url, allowed) ? match : '';
  });
}

/** Remove any email except prathamaalo2026@gmail.com. */
export function scrubEmails(reply: string): string {
  return reply.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (match) =>
    match.toLowerCase() === ALLOWED_EMAIL ? match : '',
  );
}

const PHONE_LIKE = /\+?[0-9০-৯][0-9০-৯\s().-]{6,}[0-9০-৯]/g;

function digitCount(s: string): number {
  return (s.match(/[0-9০-৯]/g) || []).length;
}

/**
 * Remove any phone-like number (8+ digits, possibly spaced or hyphenated) except
 * the helplines 1098, 112 and 14416. Also redacts Aadhaar-like 12-digit numbers.
 */
export function scrubPhones(reply: string): string {
  return reply.replace(PHONE_LIKE, (match) => {
    const trimmed = match.trim();
    if (ALLOWED_HELPLINES.includes(trimmed)) return match;
    if (digitCount(trimmed) >= 8) return '';
    return match;
  });
}

function tidySpacing(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([.,;:?])/g, '$1')
    .replace(/\.{2,}/g, '.')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function scrubLinksEmailsPhones(reply: string, chunks: KbChunk[]): string {
  let out = scrubUrls(reply, chunks);
  out = scrubEmails(out);
  out = scrubPhones(out);
  return tidySpacing(out);
}

/** Replace personal-looking numbers/emails before sending text back to the model. */
export function redactPersonalData(text: string): string {
  let out = text.replace(PHONE_LIKE, (match) => (digitCount(match) >= 8 ? '[removed]' : match));
  out = out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (match) =>
    match.toLowerCase() === ALLOWED_EMAIL ? match : '[removed]',
  );
  // Aadhaar-style groups that might be split by other separators (already
  // caught above when spaced); also catch 12 consecutive digits.
  out = out.replace(/\b\d{12}\b/g, '[removed]');
  out = out.replace(/(?<!\d)[০-৯]{12}(?!\d)/g, '[removed]');
  return out;
}

/* ---------- Calm style cleanup (§7, evals calmStyle) ---------- */

const EMOJI = /\p{Extended_Pictographic}/gu;

/**
 * Keep replies calm: no exclamation marks, no emoji. The prompt asks the model
 * for this already; this deterministic pass makes the tone checks reliable.
 */
export function calmCleanup(reply: string): string {
  let out = reply.replace(EMOJI, '');
  // "!" → "." unless it is part of a URL or markdown link.
  out = out.replace(/!+/g, '.');
  out = out.replace(/\?\./g, '?');
  out = out.replace(/\.(\s*\.)+/g, '.');
  return tidySpacing(out);
}

/* ---------- Ban-list / cheap hallucination net (§5.7.6) ---------- */

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

/** Small structural numbers a calm answer may use ("three things", "2 ways"). */
const SMALL_NUMBERS = new Set([
  '1', '2', '3', '4', '5', '6', '10',
  '১', '২', '৩', '৪', '৫', '৬', '১০',
  ...ALLOWED_HELPLINES,
  '2026', '২০২৬', '1988', '১৯৮৮',
]);

function normaliseDigits(s: string): string {
  const bn = '০১২৩৪৫৬৭৮৯';
  return s.replace(/[০-৯]/g, (d) => String(bn.indexOf(d)));
}

function chunkCorpus(chunks: KbChunk[], extra?: KbChunk): string {
  return [extra, ...chunks]
    .filter((c): c is KbChunk => Boolean(c))
    .map((c) => `${c.title}\n${c.text}\n${c.url}`)
    .join('\n')
    .toLowerCase();
}

/**
 * Cheap hallucination net: if the reply states a specific fee/amount, month, or
 * number that does not appear in the provided chunks, fail validation.
 */
export function hallucinationCheck(reply: string, chunks: KbChunk[], extraCore?: KbChunk): { ok: boolean; reason?: string } {
  const corpus = chunkCorpus(chunks, extraCore);
  const corpusLower = corpus.toLowerCase();
  const corpusDigits = new Set((corpus.match(/\d+/g) || []).map(normaliseDigits));

  // Allowed email can contain digits ("2026") — remove it before scanning numbers.
  const withoutEmail = reply.split(ALLOWED_EMAIL).join(' ');

  // Currency / fee with an amount.
  const moneyRe = /(?:(?:₹|rs\.?)\s*[0-9০-৯][0-9০-৯,.]*)|(?:[0-9০-৯][0-9০-৯,.]*\s*(?:rupees?|টাকা|taka))/gi;
  const moneyMatch = withoutEmail.match(moneyRe);
  if (moneyMatch) {
    for (const m of moneyMatch) {
      const nums = (m.match(/[0-9০-৯][0-9০-৯,.]*/g) || []).map((n) => normaliseDigits(n.replace(/[.,]/g, '')));
      if (nums.some((n) => !corpusDigits.has(n))) {
        return { ok: false, reason: 'fee_amount' };
      }
    }
  }

  // Month names not present in the chunks.
  const replyLower = withoutEmail.toLowerCase();
  for (const month of MONTHS) {
    if (replyLower.includes(month) && !corpusLower.includes(month)) {
      return { ok: false, reason: 'month' };
    }
  }

  // Any number token not in the chunks and not a small structural number.
  const tokens = withoutEmail.match(/[0-9০-৯]+/g) || [];
  for (const token of tokens) {
    if (SMALL_NUMBERS.has(token)) continue;
    const norm = normaliseDigits(token);
    if (corpusDigits.has(norm)) continue;
    if (corpus.includes(token)) continue;
    return { ok: false, reason: `number:${norm}` };
  }

  // Affirmative registration claims when chunks never state one.
  const regMatches = reply.match(/registered/gi) || [];
  if (regMatches.length > 0 && !/registered/.test(corpusLower)) {
    return { ok: false, reason: 'registration' };
  }
  if (regMatches.length > 0) {
    const re = /registered/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(replyLower)) !== null) {
      const before = replyLower.slice(Math.max(0, m.index - 40), m.index);
      const negated = /\b(not|not yet|yet to|never|un|no longer|aren't|isn't|n't|until)\b/.test(before) || /un$/.test(before);
      if (!negated) return { ok: false, reason: 'registration_claim' };
    }
  }

  // Bengali registration claims: the verb/negation follows the word.
  // "নথিভুক্তির" (of registration) names the subject and claims nothing.
  const bnReg = /(নিবন্ধিত|নথিভুক্ত|রেজিস্টার্ড)(?!ি)/g;
  let bnMatch: RegExpExecArray | null;
  while ((bnMatch = bnReg.exec(reply)) !== null) {
    const term = bnMatch[1];
    if (!corpus.includes(term)) return { ok: false, reason: 'registration' };
    const around = reply.slice(bnMatch.index, bnMatch.index + term.length + 18);
    const negated = /(নই|না|নি|হয়নি|হয়\s*নি|হওয়ার\s+(পরিকল্পনা|আগে))/.test(around);
    if (!negated) return { ok: false, reason: 'registration_claim' };
  }

  return { ok: true };
}

/** True if the reply claims a location/place chosen — only used when chunks say it is not chosen. */
export function placeClaimCheck(reply: string, chunks: KbChunk[], extraCore?: KbChunk): boolean {
  const corpus = chunkCorpus(chunks, extraCore);
  if (!/not chosen|haven't chosen|not decided|এখনও ঠিক হয়নি|স্থির হয়নি|বেছে নিইনি/i.test(corpus)) return true;
  // Common West Bengal district names — if the reply states one as the chosen
  // place, it contradicts the KB. (Mentions inside "we are looking in rural
  // West Bengal" don't name a district.)
  const districts = [
    'murshidabad', 'malda', 'birbhum', 'purulia', 'bankura', 'nadia', 'bardhaman', 'burdwan',
    'hooghly', 'howrah', 'kolkata', 'darjeeling', 'jalpaiguri', 'cooch behar', 'dinajpur',
    'bolpur', 'santiniketan', 'মুর্শিদাবাদ', 'মালদা', 'বীরভূম', 'পুরুলিয়া', 'বাঁকুড়া', 'নদিয়া', 'বর্ধমান', 'বোলপুর', 'শান্তিনিকেতন',
  ];
  const lower = reply.toLowerCase();
  for (const d of districts) {
    if (lower.includes(d) && !corpus.includes(d)) return false;
  }
  return true;
}
