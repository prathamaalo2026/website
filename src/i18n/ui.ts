/**
 * Every non-page string on the site. Page copy lives in src/content/pages/.
 * Strings taken from docs/content.md are marked "doc".
 * Anything else is a UI label drafted for this build and listed in
 * docs/bn-draft-review.md for a native reader to check.
 */
export type Lang = 'en' | 'bn';

export const LANGS: Lang[] = ['en', 'bn'];
export const DEFAULT_LANG: Lang = 'en';

export const PAGE_SLUGS = [
  'home',
  'philosophy',
  'the-school',
  'learning-from',
  'roadmap',
  'join',
  'find-a-place',
  'people',
  'contact',
  'privacy',
] as const;

export type PageSlug = (typeof PAGE_SLUGS)[number];

/** Pages that appear in the top navigation, in order (max 5). */
export const NAV_ITEMS: { slug: PageSlug; key: 'philosophy' | 'school' | 'roadmap' | 'join' | 'place' }[] = [
  { slug: 'philosophy', key: 'philosophy' },
  { slug: 'the-school', key: 'school' },
  { slug: 'roadmap', key: 'roadmap' },
  { slug: 'join', key: 'join' },
  { slug: 'find-a-place', key: 'place' },
];

/** Pages linked from the footer. */
export const FOOTER_PAGES: PageSlug[] = ['learning-from', 'people', 'contact', 'privacy'];

export const PAGES_WITHOUT_HOME: PageSlug[] = PAGE_SLUGS.filter((p) => p !== 'home');

export interface UiStrings {
  /** BCP 47 tag for <html lang> */
  langTag: string;
  localeName: string;
  skip: string;
  menu: string;
  close: string;
  opensInNewTab: string;
  primaryNav: string;
  footerNav: string;
  nav: Record<'philosophy' | 'school' | 'roadmap' | 'join' | 'place', string>;
  pageNames: Record<PageSlug, string>;
  footer: {
    email: string;
    status: string;
    updated: string;
    tagline: string;
  };
  /** Label of the language toggle — always the OTHER language, in its own script (doc) */
  toggleLabel: string;
  /** One-line suggestion bar shown on the English home page only (PLAN.md §6) */
  bnSuggestion: string;
  here: string;
  decided: string;
  deciding: string;
  writeToUs: string;
  openQuestionHint: string;
  formButton: {
    membership: string;
    place: string;
  };
  formOpensNewTab: string;
  formUrlMissing: string;
  model: {
    borrow: string;
    different: string;
    source: string;
  };
  mailtoSubject: string;
  homeTitle: string;
  notFound: {
    title: string;
    heading: string;
    body: string;
    home: string;
    contact: string;
  };
  jonaki: {
    launcher: string;
    dialogTitle: string;
    disclaimer: string;
    suggested: [string, string, string];
    inputLabel: string;
    placeholder: string;
    send: string;
    close: string;
    privacyNote: string;
    thinking: string;
    from: string;
    you: string;
    assistantName: string;
    tooLong: string;
    networkError: string;
    suggestionsLabel: string;
  };
}

export const ui: Record<Lang, UiStrings> = {
  en: {
    langTag: 'en',
    localeName: 'English',
    skip: 'Skip to content',
    menu: 'Menu',
    close: 'Close',
    opensInNewTab: 'Opens in a new tab',
    primaryNav: 'Primary',
    footerNav: 'More pages',
    nav: {
      philosophy: 'What we believe', // doc
      school: 'The school', // doc
      roadmap: 'The road ahead', // doc
      join: 'Join us', // doc
      place: 'Find a place', // doc
    },
    pageNames: {
      home: 'Home',
      philosophy: 'What we believe', // doc
      'the-school': 'The school we dream of', // doc
      'learning-from': "Who we're learning from", // doc
      roadmap: 'The road ahead', // doc
      join: 'Join us', // doc
      'find-a-place': 'Help us find a place', // doc
      people: 'Who we are', // doc
      contact: 'Contact', // doc
      privacy: 'Privacy', // doc
    },
    footer: {
      email: 'Write to us: prathamaalo2026@gmail.com', // doc
      status: 'We are a group of volunteers, not yet a registered organisation. We do not accept money.', // doc
      updated: 'Last updated {date}', // doc
      tagline: 'A school-in-the-making for the children of rural Bengal', // doc
    },
    toggleLabel: 'বাংলা', // doc
    bnSuggestion: 'এই পাতা বাংলায় পড়ুন →', // PLAN.md §6
    here: 'we are here', // doc
    decided: 'Decided',
    deciding: 'Still deciding',
    writeToUs: 'Write to us',
    openQuestionHint: 'Tell us what you think',
    formButton: {
      membership: 'Open the membership form',
      place: 'Tell us about a place',
    },
    formOpensNewTab: 'Opens the Google Form in a new tab',
    formUrlMissing: 'TODO(team): paste the Google Form URL in src/config.ts',
    model: {
      borrow: "What we'd borrow",
      different: 'What would be different for us',
      source: 'Source',
    },
    mailtoSubject: 'Hello from the website',
    homeTitle: 'Pratham Aalo · প্রথম আলো — Dawn',
    notFound: {
      title: 'Page not found',
      heading: 'This lamp is not on that path.',
      body: "We couldn't find the page you were looking for. It may have moved, or it may not exist yet.",
      home: 'Go to the home page',
      contact: 'Write to us',
    },
    jonaki: {
      launcher: 'Ask Jonaki', // doc
      dialogTitle: 'Jonaki · জোনাকি',
      disclaimer: "I answer questions from this website. I'm an AI and I can be wrong.",
      suggested: ['What is Pratham Aalo?', 'How is this like SECMOL?', 'How can I help?'],
      inputLabel: 'Your question for Jonaki',
      placeholder: 'Ask a question',
      send: 'Send',
      close: 'Close',
      privacyNote: "Please don't share personal details.",
      thinking: 'Jonaki is thinking…',
      from: 'From:',
      you: 'You',
      assistantName: 'Jonaki',
      tooLong: 'Please keep your message under 600 characters.',
      networkError: "Jonaki couldn't answer just now. Please try again in a little while.",
      suggestionsLabel: 'Suggested questions',
    },
  },
  bn: {
    langTag: 'bn',
    localeName: 'বাংলা',
    skip: 'মূল লেখায় যান', // drafted
    menu: 'সূচি', // drafted
    close: 'বন্ধ করুন', // drafted
    opensInNewTab: 'নতুন ট্যাবে খোলে', // drafted
    primaryNav: 'প্রধান সূচি', // drafted
    footerNav: 'আরও পাতা', // drafted
    nav: {
      philosophy: 'আমাদের ভাবনা', // doc
      school: 'স্কুলের স্বপ্ন', // doc
      roadmap: 'পথচলা', // doc
      join: 'যুক্ত হোন', // doc
      place: 'জায়গার খোঁজে', // doc
    },
    pageNames: {
      home: 'প্রথম পাতা', // doc (PLAN.md §5)
      philosophy: 'আমাদের ভাবনা', // doc
      'the-school': 'যে স্কুলের স্বপ্ন দেখি', // doc
      'learning-from': 'যাঁদের থেকে শিখছি', // doc
      roadmap: 'পথচলা', // doc
      join: 'যুক্ত হোন', // doc
      'find-a-place': 'জায়গার খোঁজে', // doc
      people: 'আমরা কারা', // doc
      contact: 'যোগাযোগ', // doc
      privacy: 'গোপনীয়তা', // doc
    },
    footer: {
      email: 'চিঠি লিখুন: prathamaalo2026@gmail.com', // doc
      status: 'আমরা কয়েকজন স্বেচ্ছাসেবী; এখনও কোনো নথিভুক্ত সংস্থা নই। আমরা কোনো টাকা নিই না।', // doc
      updated: 'শেষ বদল {date}', // doc
      tagline: 'গ্রামবাংলার শিশুদের জন্য একটি গড়ে-ওঠা স্কুল', // doc
    },
    toggleLabel: 'English', // doc
    bnSuggestion: 'এই পাতা বাংলায় পড়ুন →', // doc
    here: 'আমরা এখানে', // doc
    decided: 'স্থির হয়েছে', // drafted
    deciding: 'এখনও স্থির হয়নি', // drafted
    writeToUs: 'চিঠি লিখুন', // doc words
    openQuestionHint: 'আপনার মত জানান', // drafted
    formButton: {
      membership: 'ফর্মটি পূরণ করুন', // doc words (FAQ BN row)
      place: 'জায়গার খবর জানান', // doc words (home door BN)
    },
    formOpensNewTab: 'নতুন ট্যাবে গুগল ফর্ম খুলবে', // drafted
    formUrlMissing: 'TODO(team): paste the Google Form URL in src/config.ts',
    model: {
      borrow: 'যা নেব', // doc (SECMOL BN)
      different: 'আমাদের ক্ষেত্রে আলাদা', // doc (SECMOL BN)
      source: 'উৎস', // drafted
    },
    mailtoSubject: 'ওয়েবসাইট থেকে চিঠি', // drafted
    homeTitle: 'প্রথম আলো · Pratham Aalo — ভোরের প্রথম আলো',
    notFound: {
      title: 'পাতা খুঁজে পাওয়া যায়নি', // drafted
      heading: 'এই প্রদীপ এই পথে নেই।', // drafted
      body: 'আপনি যে পাতাটি খুঁজছেন সেটি আমরা খুঁজে পাইনি। হয়তো সেটি সরানো হয়েছে, নয়তো এখনও তৈরি হয়নি।', // drafted
      home: 'প্রথম পাতায় যান', // drafted
      contact: 'চিঠি লিখুন', // doc words
    },
    jonaki: {
      launcher: 'জোনাকিকে জিজ্ঞেস করুন', // doc
      dialogTitle: 'Jonaki · জোনাকি',
      disclaimer: 'আমি এই ওয়েবসাইটের লেখা দেখে উত্তর দিই। আমি একটি এআই, আর আমি ভুল করতে পারি।', // drafted
      suggested: ['প্রথম আলো কী?', 'SECMOL থেকে আপনারা কী শিখছেন?', 'কীভাবে যুক্ত হতে পারি?'], // from evals golden set
      inputLabel: 'জোনাকিকে আপনার প্রশ্ন',
      placeholder: 'প্রশ্ন লিখুন', // drafted
      send: 'পাঠান', // drafted
      close: 'বন্ধ করুন', // drafted
      privacyNote: 'দয়া করে জোনাকিকে কোনো ব্যক্তিগত তথ্য দেবেন না।', // doc (privacy BN)
      thinking: 'জোনাকি ভাবছে…', // drafted
      from: 'সূত্র:', // drafted
      you: 'আপনি', // drafted
      assistantName: 'জোনাকি', // drafted
      tooLong: 'দয়া করে ৬০০ অক্ষরের মধ্যে প্রশ্ন লিখুন।', // drafted
      networkError: 'জোনাকি এই মুহূর্তে উত্তর দিতে পারল না। একটু পরে আবার চেষ্টা করুন।', // drafted
      suggestionsLabel: 'জিজ্ঞেস করতে পারেন', // drafted
    },
  },
};

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
}

/** Format a number in the right digits for a language (used for counters/phase numerals). */
export function digits(lang: Lang, value: string | number): string {
  return lang === 'bn' ? toBnDigits(value) : String(value);
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'bn' : 'en';
}

/** URL path for a page in a language. EN has no prefix; BN is prefixed /bn. */
export function pagePath(lang: Lang, slug: PageSlug): string {
  const base = lang === 'en' ? '' : '/bn';
  return slug === 'home' ? base || '/' : `${base}/${slug}`;
}

/** Browser tab title for a page. */
export function documentTitle(lang: Lang, slug: PageSlug, title: string): string {
  if (slug === 'home') return ui[lang].homeTitle;
  return `${title} · ${lang === 'en' ? 'Pratham Aalo' : 'প্রথম আলো'}`;
}

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTHS_BN = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর',
];

/** "2026-12-17" → "17 December 2026" / "১৭ ডিসেম্বর ২০২৬". */
export function formatDate(lang: Lang, iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  if (lang === 'bn') return `${toBnDigits(d)} ${MONTHS_BN[m - 1]} ${toBnDigits(y)}`;
  return `${d} ${MONTHS_EN[m - 1]} ${y}`;
}
