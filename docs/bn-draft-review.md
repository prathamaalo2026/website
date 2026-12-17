# Bengali draft review — for Payel / Sudeshna

`docs/content.md` supplies all page copy in English and Bengali and is used as written. A small number of **UI
labels** (menus, footer helpers, 404, Jonaki widget) are not in `docs/content.md`, so Bengali wording was drafted
for this build. They are marked `// drafted` in `src/i18n/ui.ts` and listed below. Nothing here is machine-translated
page copy; please read each line on a phone and mark it OK or write a better version. The English reference is only
for meaning.

Also note: Bengali text is set in Hind Siliguri ≥ 19px with line-height ≥ 1.75, headings in Tiro Bangla, and
Bengali numerals (০১২৩) are used in running text and counters. If a wording change needs different length, test it
at 360px.

## A. UI labels in `src/i18n/ui.ts` (BN, marked `// drafted`)

| Key | Drafted Bengali | English reference | Where it appears |
|---|---|---|---|
| `skip` | মূল লেখায় যান | Skip to content | First keyboard focus link on every page |
| `menu` | সূচি | Menu | Mobile menu button |
| `close` | বন্ধ করুন | Close | Mobile menu / dialog close |
| `opensInNewTab` | নতুন ট্যাবে খোলে | Opens in a new tab | Visually hidden text on external links |
| `primaryNav` | প্রধান সূচি | Primary | `nav` landmark label (header) |
| `footerNav` | আরও পাতা | More pages | `nav` landmark label (footer) |
| `decided` | স্থির হয়েছে | Decided | `<DecisionList>` — decided column |
| `deciding` | এখনও স্থির হয়নি | Still deciding | `<DecisionList>` — open column |
| `openQuestionHint` | আপনার মত জানান | Tell us what you think | `<OpenQuestion>` contact hint |
| `formOpensNewTab` | নতুন ট্যাবে গুগল ফর্ম খুলবে | Opens the Google Form in a new tab | `<FormHandoff>` note |
| `model.source` | উৎস | Source | `<ModelCard>` source link label |
| `mailtoSubject` | ওয়েবসাইট থেকে চিঠি | Hello from the website | Email link subject |
| `notFound.title` | পাতা খুঁজে পাওয়া যায়নি | Page not found | 404 tab title (`NotFound.astro` also has this string) |
| `notFound.heading` | এই প্রদীপ এই পথে নেই। | This lamp is not on that path. | 404 heading |
| `notFound.body` | আপনি যে পাতাটি খুঁজছেন সেটি আমরা খুঁজে পাইনি। হয়তো সেটি সরানো হয়েছে, নয়তো এখনও তৈরি হয়নি। | We couldn't find the page you were looking for. It may have moved, or it may not exist yet. | 404 paragraph |
| `notFound.home` | প্রথম পাতায় যান | Go to the home page | 404 button |
| `jonaki.disclaimer` | আমি এই ওয়েবসাইটের লেখা দেখে উত্তর দিই। আমি একটি এআই, আর আমি ভুল করতে পারি। | I answer questions from this website. I'm an AI and I can be wrong. | Widget header, under "Jonaki · জোনাকি" |
| `jonaki.placeholder` | প্রশ্ন লিখুন | Ask a question | Chat input placeholder |
| `jonaki.send` | পাঠান | Send | Chat send button |
| `jonaki.close` | বন্ধ করুন | Close | Chat close button |
| `jonaki.thinking` | জোনাকি ভাবছে… | Jonaki is thinking… | Waiting state in chat |
| `jonaki.from` | সূত্র: | From: | Before each cited source link |
| `jonaki.you` | আপনি | You | Screen-reader label for visitor's message |
| `jonaki.assistantName` | জোনাকি | Jonaki | Screen-reader label for Jonaki's reply |
| `jonaki.tooLong` | দয়া করে ৬০০ অক্ষরের মধ্যে প্রশ্ন লিখুন। | Please keep your message under 600 characters. | Input over 600 characters |
| `jonaki.networkError` | জোনাকি এই মুহূর্তে উত্তর দিতে পারল না। একটু পরে আবার চেষ্টা করুন। | Jonaki couldn't answer just now. Please try again in a little while. | Network / server error |
| `jonaki.suggestionsLabel` | জিজ্ঞেস করতে পারেন | Suggested questions | Label for the three starter questions |

### Not marked drafted (from docs / existing sources)

- `jonaki.suggested`: `প্রথম আলো কী?`, `SECMOL থেকে আপনারা কী শিখছেন?`, `কীভাবে যুক্ত হতে পারি?` — taken from
  the Bengali questions in `evals/golden.yaml`.
- `jonaki.privacyNote`: from the Bengali Privacy page.
- `here` ("আমরা এখানে") is from the roadmap content. `writeToUs`, `formButton.*`, `model.borrow`,
  `model.different`, `footer.*`, page names and nav names are from `docs/content.md` / `PLAN.md` §5.
- `BaseLayout.astro` has `aria-label="ভাষা"` on the Bengali suggestion bar (a single word). OK or suggest better.
- `docs/chatbot-jonaki.md` supplies the fixed crisis reply in Bengali (used verbatim, numbers ১০৯৮ / ১১২ / ১৪৪১৬)
  and the redirect line. Please confirm all three helpline numbers and wording once more before launch.
- `src/content/jonaki/core-facts.yaml` Bengali lines were adapted from the English core facts: check
  "নথিভুক্ত সংস্থা নয়", "এখন ৪টি ধাপের মধ্যে ১ম ধাপে আছি", "প্রথম আলো পত্রিকা, SECMOL বা সোনম ওয়াংচুকের সঙ্গে এর
  কোনো সম্পর্ক নেই।"

## B. Bengali content from `docs/content.md` — please read for meaning and typos

All 10 Bengali page files are in `src/content/pages/bn/`. Things to look at first:

1. **FAQ table** (`src/content/faq/faq.yaml`): 9 Bengali answers (`a_bn`). The table is **skipped from Jonaki's
   knowledge base** until the team removes the top-level `TODO(team)` line after reading every row. The "secular"
   and "no connection to SECMOL" rows come from meeting discussions rather than a formal decision.
2. **TBD wording** still shown in dev only, not in production or KB: who the school is for (`the-school`), the 10
   norms list (`philosophy`), Pathshala (`learning-from`), NIOS plan (`the-school`, `roadmap`), place criteria
   (`find-a-place`), who replies and when (`join`), People names/roles/cities (`people`).
3. **People page**: each person must agree to their name (and spelling) being public before launch.
4. **Bengali crisis reply** and **fixed widget replies** in `src/lib/jonaki/replies.ts` — see A above.

## C. What is intentionally not translated

- The contact email address and form field names remain in Latin script.
- Bengali numerals are used in Bengali running text; the URL, email and phone numbers stay Western where needed.
- The wordmark shows both scripts (`প্রথম আলো` with "Pratham Aalo · Dawn" beneath) on every page in both
  languages, per the design system.
