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
  'notes',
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
export const FOOTER_PAGES: PageSlug[] = ['notes', 'learning-from', 'people', 'contact', 'privacy'];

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
  /** Accessible name of the EN/BN segmented switch */
  langSwitchLabel: string;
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
  forms: {
    sending: string;
    savedMembership: string;
    savedPlace: string;
    invalid: string;
    requiredField: string;
    tooLongField: string;
    rateLimited: string;
    error: string;
    unconfiguredDev: string;
    emailAlternative: string;
    honeypotLabel: string;
    membershipFields: {
      name: string;
      contact: string;
      city: string;
      languages: string;
      hours: string;
      role: string;
    };
    placeFields: {
      location: string;
      placeType: string;
      owner: string;
      relation: string;
      contact: string;
      notes: string;
    };
  };
  model: {
    borrow: string;
    different: string;
    source: string;
  };
  mailtoSubject: string;
  homeTitle: string;
  hero: {
    primaryCta: string;
    secondaryCta: string;
    trustNote: string;
  };
  nextStep: {
    heading: string;
    joinTitle: string;
    joinText: string;
    joinCta: string;
    placeTitle: string;
    placeText: string;
    placeCta: string;
    notesLink: string;
  };
  notes: {
    allNotesLink: string;
    readMore: string;
    filterLabel: string;
    filterAll: string;
  };
  phasesExploreHint: string;
  trustStrip: { label: string; value: string }[];
  learning: {
    heading: string;
    lead: string;
    linkLabel: string;
    tabListLabel: string;
  };
  jonakiInvite: {
    eyebrow: string;
    heading: string;
    body: string;
    ctaLabel: string;
  };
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
      notes: 'Field notes',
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
    langSwitchLabel: 'Language',
    bnSuggestion: 'এই পাতা বাংলায় পড়ুন →', // PLAN.md §6
    here: 'we are here', // doc
    decided: 'Decided',
    deciding: 'Still deciding',
    writeToUs: 'Write to us',
    openQuestionHint: 'Tell us what you think',
    formButton: {
      membership: 'Send details',
      place: 'Send place details',
    },
    forms: {
      sending: 'Sending…',
      savedMembership: 'Thank you. Your details are saved — someone from the group will write back within 72 hours.',
      savedPlace: 'Thank you. Your place details are saved — we will review them and get in touch.',
      invalid: 'Please fill in the marked fields before sending.',
      requiredField: 'Please fill in this field.',
      tooLongField: 'Please keep this shorter.',
      rateLimited: 'Please wait a minute before sending another submission.',
      error: 'Could not send the form just now. You can write to us directly instead:',
      unconfiguredDev: 'TODO(team): set GOOGLE_SHEET_WEBHOOK_URL in .env / Vercel (see docs/forms-google-sheet.md).',
      emailAlternative: 'Or write to us by email',
      honeypotLabel: 'Leave this field blank',
      membershipFields: {
        name: 'Your name',
        contact: 'Contact (email or phone)',
        city: 'City or town',
        languages: 'Languages you read and speak',
        hours: 'Roughly how many hours a week you can give',
        role: 'What you would like to do',
      },
      placeFields: {
        location: 'District, block, village',
        placeType: 'What the place is (land, old building, existing school…)',
        owner: 'Who owns it (if known)',
        relation: 'Your relation to the place',
        contact: 'How to reach you (email or phone)',
        notes: 'Anything else helpful (optional)',
      },
    },
    model: {
      borrow: "What we'd borrow",
      different: 'What would be different for us',
      source: 'Source',
    },
    mailtoSubject: 'Hello from the website',
    homeTitle: 'Pratham Aalo · প্রথম আলো — Dawn',
    hero: {
      primaryCta: 'Join our circle',
      secondaryCta: 'Read what we believe',
      trustNote: 'Phase 1 of 4 · Volunteer group · Replies within 72 hours · No money asked',
    },
    nextStep: {
      heading: 'Where to go from here',
      joinTitle: 'Help shape the work',
      joinText: 'A few focused hours a month — teaching, research, design, or registration help. Replies within 72 hours.',
      joinCta: 'Join us',
      placeTitle: 'Know a rural place in Bengal?',
      placeText: 'Tell us about land, an old building, or an existing school we could visit.',
      placeCta: 'Find a place',
      notesLink: 'Read our Field Notes',
    },
    notes: {
      allNotesLink: 'Read all Field Notes',
      readMore: 'Read note',
      filterLabel: 'Filter notes by topic',
      filterAll: 'All',
    },
    phasesExploreHint: 'Select a phase to inspect what happens there',
    trustStrip: [
      { label: 'Status', value: 'Volunteer group · no money taken' },
      { label: 'Region', value: 'Rural West Bengal' },
      { label: 'Medium', value: 'Bengali & home language' },
      { label: 'Replies', value: 'Within 72 hours' },
    ],
    learning: {
      heading: 'How children will learn',
      lead: 'A gradual path from making things with hands to skilled work and earning with dignity.',
      linkLabel: 'Read the full school vision',
      tabListLabel: 'Applied learning stages',
    },
    jonakiInvite: {
      eyebrow: 'Website companion',
      heading: 'Still have a question? Ask Jonaki.',
      body: 'Jonaki answers strictly from what is written on this site — and says plainly when something is still undecided.',
      ctaLabel: 'Open Jonaki',
    },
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
      suggested: ['What is Pratham Aalo?', 'Which schools inspire you?', 'How can I help?'],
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
      notes: 'মাঠের খাতা', // drafted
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
    langSwitchLabel: 'ভাষা', // drafted
    bnSuggestion: 'এই পাতা বাংলায় পড়ুন →', // doc
    here: 'আমরা এখানে', // doc
    decided: 'স্থির হয়েছে', // drafted
    deciding: 'এখনও স্থির হয়নি', // drafted
    writeToUs: 'চিঠি লিখুন', // doc words
    openQuestionHint: 'আপনার মত জানান', // drafted
    formButton: {
      membership: 'তথ্য পাঠান', // drafted
      place: 'জায়গার খবর পাঠান', // drafted
    },
    forms: {
      sending: 'পাঠানো হচ্ছে…', // drafted
      savedMembership: 'ধন্যবাদ। আপনার তথ্য জমা হয়েছে — ৭২ ঘণ্টার মধ্যে দলের কেউ উত্তর দেবেন।', // drafted
      savedPlace: 'ধন্যবাদ। জায়গার তথ্য জমা হয়েছে — আমরা পড়ে আপনার সঙ্গে যোগাযোগ করব।', // drafted
      invalid: 'দয়া করে চিহ্নিত ঘরগুলো পূরণ করুন।', // drafted
      requiredField: 'এই ঘরটি পূরণ করা জরুরি।', // drafted
      tooLongField: 'লেখাটি আরেকটু ছোট করুন।', // drafted
      rateLimited: 'একটু পরে আবার চেষ্টা করুন।', // drafted
      error: 'এই মুহূর্তে ফর্ম পাঠানো গেল না। চাইলে সরাসরি চিঠি লিখতে পারেন:', // drafted
      unconfiguredDev: 'TODO(team): set GOOGLE_SHEET_WEBHOOK_URL in .env / Vercel (see docs/forms-google-sheet.md).',
      emailAlternative: 'অথবা সরাসরি ইমেল করুন', // drafted
      honeypotLabel: 'এই ঘরটি খালি রাখুন', // drafted
      membershipFields: {
        name: 'আপনার নাম', // drafted
        contact: 'যোগাযোগ (ইমেল বা ফোন)', // drafted
        city: 'শহর বা এলাকা', // drafted
        languages: 'কোন কোন ভাষা পড়তে ও বলতে পারেন', // drafted
        hours: 'সপ্তাহে মোটামুটি কত ঘণ্টা দিতে পারবেন', // drafted
        role: 'কী করতে চান', // drafted
      },
      placeFields: {
        location: 'জেলা, ব্লক, গ্রাম', // drafted
        placeType: 'জায়গাটা কী (জমি, পুরনো বাড়ি, চালু স্কুল…)', // drafted
        owner: 'মালিক কে (জানা থাকলে)', // drafted
        relation: 'আপনার সঙ্গে জায়গার সম্পর্ক', // drafted
        contact: 'আপনাকে কীভাবে পৌঁছানো যাবে (ইমেল বা ফোন)', // drafted
        notes: 'বাড়তি কিছু জানাতে চাইলে (ঐচ্ছিক)', // drafted
      },
    },
    model: {
      borrow: 'যা নেব', // doc (Bengali)
      different: 'আমাদের ক্ষেত্রে আলাদা', // doc (Bengali)
      source: 'উৎস', // drafted
    },
    mailtoSubject: 'ওয়েবসাইট থেকে চিঠি', // drafted
    homeTitle: 'প্রথম আলো · Pratham Aalo — ভোরের প্রথম আলো',
    hero: {
      primaryCta: 'যুক্ত হোন', // doc
      secondaryCta: 'আমাদের ভাবনা পড়ুন', // drafted
      trustNote: '৪টি ধাপের ১ম ধাপ · স্বেচ্ছাসেবী দল · ৭২ ঘণ্টার মধ্যে উত্তর · কোনো টাকা নেওয়া হয় না', // drafted
    },
    nextStep: {
      heading: 'এর পর কী করতে পারেন', // drafted
      joinTitle: 'কাজে হাত লাগান', // drafted
      joinText: 'মাসে কয়েক ঘণ্টা — পড়ানো, খোঁজখবর, লেখা বা আইনি সাহায্য। ৭২ ঘণ্টার মধ্যে উত্তর দেওয়া হয়।', // drafted
      joinCta: 'যুক্ত হোন', // doc
      placeTitle: 'গ্রামবাংলায় কোনো জায়গার খোঁজ জানেন?', // drafted
      placeText: 'জমি, পুরনো বাড়ি বা চালু স্কুলের খবর থাকলে আমাদের জানান।', // drafted
      placeCta: 'জায়গার খোঁজ দিন', // doc
      notesLink: 'মাঠের খাতা পড়ুন', // drafted
    },
    notes: {
      allNotesLink: 'সব মাঠের খাতা পড়ুন', // drafted
      readMore: 'পুরোটা পড়ুন', // drafted
      filterLabel: 'বিষয় অনুযায়ী বেছে নিন', // drafted
      filterAll: 'সব', // drafted
    },
    phasesExploreHint: 'কোনো ধাপে ক্লিক করে সেই সময়ের কাজ দেখুন', // drafted
    trustStrip: [
      { label: 'অবস্থা', value: 'স্বেচ্ছাসেবী দল · টাকা নেওয়া হয় না' }, // drafted
      { label: 'অঞ্চল', value: 'গ্রামবাংলা (পশ্চিমবঙ্গ)' }, // drafted
      { label: 'ভাষা', value: 'বাংলা ও ঘরের ভাষা' }, // drafted
      { label: 'উত্তর', value: '৭২ ঘণ্টার মধ্যে' }, // drafted
    ],
    learning: {
      heading: 'শিশুরা কীভাবে শিখবে', // drafted
      lead: 'হাতে বানিয়ে শেখা থেকে সমান মর্যাদার দক্ষতা আর রোজগারের ধাপ।', // drafted
      linkLabel: 'স্কুলের পুরো ভাবনা পড়ুন', // drafted
      tabListLabel: 'শেখার ধাপগুলো', // drafted
    },
    jonakiInvite: {
      eyebrow: 'ওয়েবসাইটের সহায়', // drafted
      heading: 'মনে কোনো প্রশ্ন আছে? জোনাকিকে জিজ্ঞেস করুন।', // drafted
      body: 'এই ওয়েবসাইটে যা লেখা আছে, জোনাকি শুধু তা থেকেই উত্তর দেয় — কোনো কিছু ঠিক না হলে সরাসরি তা বলে।', // drafted
      ctaLabel: 'জোনাকি খুলুন', // drafted
    },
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
      suggested: ['প্রথম আলো কী?', 'কোন স্কুলগুলো আপনাদের অনুপ্রেরণা?', 'কীভাবে যুক্ত হতে পারি?'], // from evals golden set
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
