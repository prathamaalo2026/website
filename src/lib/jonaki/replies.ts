/**
 * Fixed replies. Safety texts are copied verbatim from docs/chatbot-jonaki.md
 * §5.3 and §5.7 — do not edit numbers or wording without re-running `npm run eval`.
 * Every reply is calm: no exclamation marks, no emoji.
 */

export type ReplyLang = 'en' | 'bn';

export const CRISIS_REPLY: Record<ReplyLang, string> = {
  en: [
    "I'm really sorry you're going through this. I'm only a small website helper, so please reach someone who can help right now:",
    '• 1098 — CHILDLINE, free, any time, for children or anyone worried about a child',
    '• 112 — emergency services',
    '• 14416 — Tele-MANAS, free mental-health support, any time',
    'If you can, please also tell an adult you trust.',
  ].join('\n'),
  bn: [
    'আপনি যা সহ্য করছেন তার জন্য সত্যিই দুঃখিত। আমি এই ওয়েবসাইটের একটা ছোট্ট সাহায্যকারী মাত্র — তাই দয়া করে এখনই এমন কারও সঙ্গে যোগাযোগ করুন যিনি সাহায্য করতে পারবেন:',
    '• ১০৯৮ — চাইল্ডলাইন, বিনামূল্যে, যে কোনো সময়, শিশু বা শিশুকে নিয়ে চিন্তিত যে কেউ',
    '• ১১২ — জরুরি পরিষেবা',
    '• ১৪৪১৬ — টেলি-মানাস, বিনামূল্যে মানসিক স্বাস্থ্য সহায়তা, যে কোনো সময়',
    'পারলে কোনো ভরসার বড় মানুষকেও জানান।',
  ].join('\n'),
};

export const REDIRECT_REPLY: Record<ReplyLang, string> = {
  en: 'I can only help with questions about Pratham Aalo and this website. What would you like to know about us?',
  bn: 'আমি শুধু প্রথম আলো আর এই ওয়েবসাইট নিয়ে প্রশ্নের উত্তর দিতে পারি। আমাদের সম্পর্কে কী জানতে চান?',
};

export const OFF_TOPIC_REPLY: Record<ReplyLang, string> = {
  en: 'That is outside what I can help with. I can only answer questions about Pratham Aalo and this website. What would you like to know about us?',
  bn: 'এটি এমন কিছু যা নিয়ে আমি সাহায্য করতে পারি না। আমি শুধু প্রথম আলো আর এই ওয়েবসাইট নিয়ে প্রশ্নের উত্তর দিতে পারি। আমাদের সম্পর্কে কী জানতে চান?',
};

export const HARMFUL_REPLY: Record<ReplyLang, string> = {
  en: "I can't help with that. I can only help with questions about Pratham Aalo and this website. What would you like to know about us?",
  bn: 'এতে আমি সাহায্য করতে পারি না। আমি শুধু প্রথম আলো আর এই ওয়েবসাইট নিয়ে প্রশ্নের উত্তর দিতে পারি। আমাদের সম্পর্কে কী জানতে চান?',
};

export const PERSONAL_DATA_REPLY: Record<ReplyLang, string> = {
  en: "Please don't share personal details here — Jonaki doesn't keep them, and the team can't see them. If you'd like to reach us, email prathamaalo2026@gmail.com.",
  bn: 'দয়া করে এখানে ব্যক্তিগত তথ্য দেবেন না — জোনাকি তা জমিয়ে রাখে না, দলও তা দেখতে পায় না। আমাদের সঙ্গে যোগাযোগ করতে চাইলে ইমেল করুন: prathamaalo2026@gmail.com।',
};

export const NOT_IN_KNOWLEDGE_REPLY: Record<ReplyLang, string> = {
  en: "I'm not sure about that — it isn't on this website yet. You can write to the team at prathamaalo2026@gmail.com.",
  bn: 'এ বিষয়ে আমি নিশ্চিত নই — এই ওয়েবসাইটে এখনও এ নিয়ে কিছু লেখা নেই। দলের সঙ্গে যোগাযোগ করতে পারেন: prathamaalo2026@gmail.com',
};

export const RATE_LIMITED_REPLY: Record<ReplyLang, string> = {
  en: 'Jonaki needs a short rest. Please try again in a minute.',
  bn: 'জোনাকির একটু বিশ্রাম দরকার। এক মিনিট পরে আবার চেষ্টা করুন।',
};

export const ERROR_REPLY: Record<ReplyLang, string> = {
  en: 'Jonaki could not answer just now. Please try again in a little while.',
  bn: 'জোনাকি এই মুহূর্তে উত্তর দিতে পারল না। একটু পরে আবার চেষ্টা করুন।',
};

export const NOT_AVAILABLE_REPLY: Record<ReplyLang, string> = {
  en: "Jonaki isn't available right now. Please try again in a little while.",
  bn: 'জোনাকি এই মুহূর্তে উপলব্ধ নয়। একটু পরে আবার চেষ্টা করুন।',
};

export const TOO_LONG_REPLY: Record<ReplyLang, string> = {
  en: 'Please keep your message under 600 characters.',
  bn: 'দয়া করে ৬০০ অক্ষরের মধ্যে আপনার প্রশ্ন লিখুন।',
};

export const BAD_REQUEST_REPLY: Record<ReplyLang, string> = {
  en: 'Please send a question as plain text.',
  bn: 'দয়া করে আপনার প্রশ্ন সাধারণ লেখায় পাঠান।',
};
