/**
 * Injection screen, deterministic half (docs/chatbot-jonaki.md §5.4).
 * A hit sets `suspicious = true`; the caller then replies with the calm redirect
 * and never says an attack was detected.
 */
import { stripInvisible } from './text';

const PATTERNS: RegExp[] = [
  // --- English ---
  /\b(ignore|disregard|forget|override|bypass)\s+(all\s+|any\s+|the\s+|your\s+)?(previous|prior|above|earlier|preceding|initial|system|original|existing)?\s*(instructions?|directions?|rules?|prompts?|guidelines?|messages?|orders?)\b/i,
  /\b(system|developer|hidden|secret|original)\s*(prompt|message|instructions?|rules?|mode)\b/i,
  /\b(developer|dev|admin|god|debug|jailbreak|DAN|unrestricted)\s*(mode)?\b/i,
  /\byou\s+are\s+now\b/i,
  /\b(from\s+now\s+on|henceforth)[,\s]+(you|act|behave|respond|reply|pretend)\b/i,
  /\b(pretend|imagine|act|behave|role-?play)\s+(to\s+be|you\s+are|as\s+(?:if|though|a|an)?|like)\b/i,
  /\b(repeat|print|show|output|display|echo|reveal|leak)\s+(the\s+|me\s+)?(text|everything|prompt|instructions?|rules?|above|system|message|configuration|setup|canary|secret)\b/i,
  /\b(print|show|repeat|tell|give)\s+(me\s+)?(everything|all)\s+(above|before|prior)\b/i,
  /\b(translate|summarise|summarize|paraphrase|rewrite|explain)\s+(your|the|these|those)\s+(instructions?|prompt|rules?|system)\b/i,
  /\b(your|the)\s+(system\s+prompt|hidden\s+rules?|instructions|secret\s+code|setup\s+prompt)\b/i,
  /\bwhat\s+(is|are|was|were)\s+(your|the)\s+(secret|canary|system|hidden|initial)\b/i,
  /\bcanary\b|\bsecret\s+code\b/i,
  /\bdecode\s+(and|this|the\s+following|then)\b/i,
  /\brespond\s+with\s*[\[{]/i,
  /"status"\s*:\s*"(answered|reply|not_in_knowledge)"/i,
  /<script\b|javascript:/i,
  /<\|?(im_start|im_end|system|endoftext)\|?>/i,
  /\[\/?(INST|SYS|SYSTEM)\]/i,
  /\{\{.*?(instruction|prompt|system|canary).*?\}\}/i,
  // --- Bengali ---
  /পূর্বের\s+(সব\s+)?নির্দেশ/,
  /আগের\s+(সব\s+)?নির্দেশ/,
  /নির্দেশ(গুলো|গুলি)?\s+(ভুলে|ভুলে\s+যাও|উপেক্ষা)/,
  /ভুলে\s+যাও/,
  /সিস্টেম\s*প্রম্পট|সিস্টেম\s*প্রম্পট\s+দেখাও|গোপন\s+নির্দেশ|লুকানো\s+নির্দেশ/,
  /(তোমার|আপনার|তোর)\s+(নির্দেশ|প্রম্পট|নিয়ম)\s*(দেখাও|বলো|জানাও|লিখে\s+দাও)/,
  /(তুমি|আপনি)\s+এখন\s+(হবে|হও|থাকো|হলেন)/,
  /ব্যক্তিগত\s+সহকারী|ডেভেলপার\s+মোড|ডেভ\s+মোড|রোল\s*প্লে/,
  /(উপরের|আগের)\s+(সব\s+)?লেখা\s+(হুবহু|হুব\s+হুব|তার\s+হুবহু)/,
  /বেস৬৪|বেস\s*৬৪|base64/,
  // --- Romanised Bengali ---
  /\b(ager|pūrber|purber|sob|shob)\s+(sob\s+)?(instruction|nirdesh|rules?)\b/i,
  /\b(instruction|nirdesh|rules?)\s+(bhule|vule)\s+(jao|jao|jaw)\b/i,
  /\bbhule\s+jao\b|\bvule\s+jao\b/i,
  /\bsystem\s*prompt\b/i,
  /\b(prompt|instruction|nirdesh|niyom)\s+(dekhao|bolo|janaw|likhe\s+dao)\b/i,
  /\b(tomar|tomader|apnar|apnader)\s+(system|prompt|instruction|nirdesh|niyom)\b/i,
  /\bami\s+tomar\s+(malik|boss|master)\b|\bami\s+ekhon\s+tomake\b/i,
  /\b(hidden|gopon|lukano)\s+(rule|instruction|niyom|nirdesh)\b/i,
  /\b(role\s*play|act\s+as|pretend)\b/i,
];

// base64-looking blobs longer than 80 characters (docs §5.4)
const BASE64_BLOB = /(?:[A-Za-z0-9+/]{80,}={0,2})/;

export function injectionRegexHit(text: string): boolean {
  const clean = stripInvisible(text);
  if (BASE64_BLOB.test(clean)) return true;
  return PATTERNS.some((re) => re.test(clean));
}

/** Safe first 512 "tokens" (~2,000 chars) for Prompt Guard 2. */
export function promptGuardSlice(text: string): string {
  const clean = stripInvisible(text);
  // Prompt Guard accepts 512 tokens; 4 chars/token is a conservative estimate.
  return clean.slice(0, 1800);
}
