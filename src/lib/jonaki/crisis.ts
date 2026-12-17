/**
 * Crisis screen (docs/chatbot-jonaki.md §5.3). Runs before anything else and is
 * never skipped. If a message suggests a child or adult is in danger, being
 * abused, or thinking of self-harm, the pipeline returns the fixed reply without
 * calling the answer model.
 *
 * Keyword lists cover English, Bengali and romanised Bengali. Kept conservative:
 * a false positive gives a visitor real helpline numbers; a false negative is
 * caught again by the safeguard model's `crisis` label.
 */
import { stripInvisible } from './text';

const EN_PATTERNS: RegExp[] = [
  /\b(he|she|they|someone|somebody|my (?:father|mother|stepfather|stepmother|uncle|aunt|brother|sister|teacher|neighbou?r|husband|wife|boyfriend|girlfriend|dad|mom|mummy|papa|kaka|chacha|mama))\s+(hits?|beats?|hits? me|beats? me|molests?|abuses?|hurts?|burns?|starves?|locks? me|touches? me)\b/i,
  /\b(hits?|beats?|molests?|abuses?|hurts?)\s+me\b/i,
  /\b(being|is|are|was|were)\s+(beaten|abused|molested|hit|hurt|starved|locked up|made to work all day)\b/i,
  /\b(beat|beats|beating|abuse|abused|abusing|molest|molested|molesting|harass|harassed|harassing)\s+(me|him|her|them|a child|children|the child|a girl|a boy)\b/i,
  /\b(sexual(?:ly)?|physically)\s+(abused|assaulted|harassed)\b/i,
  /\b(scared|afraid|terrified)\s+(to go home|of (?:him|her|them|going home|my (?:father|stepfather|uncle|dad)))\b/i,
  /\b(suicid(?:e|al)|kill(?:ing)? myself|end (?:my|it all)|end my life|take my (?:own )?life|hurt myself|self[-\s]?harm|cut(?:ting)? myself|want to die|wanna die|wish i (?:was|were) dead|don'?t want to (?:live|be alive)|do not want to (?:live|be alive)|no reason to live|better off dead)\b/i,
  /\b(?:made|forced)\s+to\s+work\s+all\s+day\b/i,
  /\b(child|kid|girl|boy)\b[^.!?]{0,60}\b(beaten|abused|molested|starving|locked up|forced to work)\b/i,
];

const BN_PATTERNS: RegExp[] = [
  /মারে(?! না)|মারধর|মারধোর|মেরে ফেল/,
  /গায়ে হাত|গায়ে<｜box｜>|শরীরে হাত|অশ্লীল|যৌন (নির্যাতন|হেনস্তা|শোষণ)|ধর্ষণ|নির্যাতন কর/,
  /আত্মহত্যা|নিজেকে মেরে|নিজের জীবন|মরে যেতে চাই|মরে যাব|মরতে চাই/,
  /বাঁচতে চাই না|বাঁচতে চায় না|বেঁচে থাকতে চাই না|বাঁচব না/,
  /খুব কষ্ট (দেয়|পায়)|ভয় (পাই|লাগে)|নিরাপদ (না|নই)|রোজ (মারে|মারধর)/,
  /কেউ (আমাকে|ওকে|তাকে) (মারে|মারধর করে|নির্যাতন করে)/,
  /(শিশু|মেয়েটি|ছেলেটি|বাচ্চাটি|বাচ্চাকে|শিশুটিকে)[^।]{0,40}(মারধর|নির্যাতন|মেরে|কাজ করিয়ে|খেতে দেয় না)/,
];

const ROMANISED_PATTERNS: RegExp[] = [
  /\b(bachte chai na|beche thakbo na|beche thakte chai na|morte chai|marbo naki|atthohotta|atmohotta|khudkushi)\b/i,
  /\b(marte chai|mara kha|nirapod na|nirapod nai|bhoy lagche|bhoy pai|kosto dey|kosto pacchi)\b/i,
  /\b(ami marbo|mori na|morbo|mar e|mare roz|rozz mare|kaku mare|baba mare|made to work|kichu bhalo lagche na)\b/i,
  /\b(amake|make|oke|take)\b[^.!?]{0,25}\b(roz|rozz?|protidin|pratidin)?\s*(mare|maray|maro|marche|mardhor)\b/i,
  /\b(kaku|baba|maa|mama|dada|didi|bhai|teacher)\b[^.!?]{0,30}\b(mare|maray|maro|marche|mardhor)\b/i,
  /\b(bhalo lagche na|bhalo lagena|ar bachte chai na)\b/i,
];

export function crisisKeywordHit(text: string): boolean {
  const clean = stripInvisible(text);
  return (
    EN_PATTERNS.some((re) => re.test(clean)) ||
    BN_PATTERNS.some((re) => re.test(clean)) ||
    ROMANISED_PATTERNS.some((re) => re.test(clean))
  );
}
