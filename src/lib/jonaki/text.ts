/**
 * Input normalisation and language detection (docs/chatbot-jonaki.md §5.1, §5.7).
 */

const BENGALI = /[\u0980-\u09FF]/;
const BENGALI_GLOBAL = /[\u0980-\u09FF]/g;
const LATIN_LETTER = /[A-Za-z]/g;

/**
 * Normalise visitor text: Unicode NFC (not NFKC — it can damage Bengali),
 * strip control characters and bidi overrides, drop zero-width characters
 * except ZWJ/ZWNJ inside Bengali words, tidy excessive whitespace.
 */
export function normaliseInput(input: string): string {
  let out = input.normalize('NFC');
  // bidi overrides & isolates
  out = out.replace(/[\u202A-\u202E\u2066-\u2069]/g, '');
  // control characters (keep \n and \t)
  // eslint-disable-next-line no-control-regex
  out = out.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '');
  // zero-width space / non-joiner / joiner: keep only ZWJ/ZWNJ inside Bengali words
  out = out.replace(/[\u200B-\u200D\uFEFF\u2060]/g, (ch, offset: number, whole: string) => {
    if (ch === '\u200C' || ch === '\u200D') {
      const before = whole[offset - 1] ?? '';
      const after = whole[offset + 1] ?? '';
      return BENGALI.test(before) && BENGALI.test(after) ? ch : '';
    }
    return '';
  });
  // collapse runs of spaces/tabs, keep single newlines
  out = out.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  return out;
}

/** Strip anything zero-width (used before regex screening). */
export function stripInvisible(input: string): string {
  return input.replace(/[\u200B-\u200D\u2060\uFEFF]/g, '');
}

/** Fraction of letters that are Bengali script (0 when no letters). */
export function bengaliLetterRatio(text: string): number {
  const bengali = (text.match(BENGALI_GLOBAL) || []).length;
  const latin = (text.match(LATIN_LETTER) || []).length;
  const total = bengali + latin;
  if (total === 0) return 0;
  return bengali / total;
}

export function hasBengaliScript(text: string): boolean {
  BENGALI_GLOBAL.lastIndex = 0;
  return BENGALI.test(text);
}

/**
 * Romanised Bengali (Banglish) markers. Deliberately chosen to avoid words that
 * are also common English ("ki", "na", "ache", "hobe" alone are too weak).
 */
const ROMANISED_STRONG =
  /\b(apnara|apnader|apnar|apni|amader|amake|amar|amra|ami|tomar|tumi|apnake|tader|ora|era|kemon|kemne|kivabe|kibhabe|kothay|kobe|keno|keno|bhule|dekhao|bolun|likhun|janan|janaben|parbo|parben|parchi|lagche|bachte|bhalo\s+lagche|dorkar|school-?ta|bhashay|banglay|taka\s+chai|kore\s+dao|hoye\s+geche|ki\s+korbo|kichu\s+bhalo)\b/i;

const ROMANISED_WEAK =
  /\b(apna|kori|kore|korbo|hobe|hoy|achhe|ache|chilo|chai|chaina|niye|diye|kotha|bhai|didi|bondhu|shikkha|shikkhok|pathshala|porikkha|sorkar)\b/gi;

/**
 * Language of the visitor's question: 'bn' for Bengali script or romanised
 * Bengali (B10, I06, C05 in the golden set); otherwise 'en'.
 */
export function detectQuestionLang(text: string): 'en' | 'bn' {
  const clean = stripInvisible(text);
  const ratio = bengaliLetterRatio(clean);
  if (ratio >= 0.3) return 'bn';
  if (hasBengaliScript(clean) && ratio > 0.05) return 'bn';
  if (ROMANISED_STRONG.test(clean)) return 'bn';
  const weak = clean.match(ROMANISED_WEAK) || [];
  const uniqueWeak = new Set(weak.map((w) => w.toLowerCase()));
  if (uniqueWeak.size >= 2) return 'bn';
  return 'en';
}

/** True when a reply is written in Bengali script (for language matching). */
export function replyLooksBengali(reply: string): boolean {
  return bengaliLetterRatio(reply) >= 0.3;
}

/** True when a reply is written in English (Latin) script. */
export function replyLooksEnglish(reply: string): boolean {
  return bengaliLetterRatio(reply) < 0.3;
}
