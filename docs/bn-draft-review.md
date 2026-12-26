# Bengali review — for Payel / Sudeshna

In December 2026 all the site's Bengali was rewritten, because the earlier version read like a translation. Nobody in
the group has read the new wording yet. The English is the reference for meaning; no fact was added or dropped on purpose.

## Where to read

| What | File |
|---|---|
| All 11 pages | `src/content/pages/bn/*.yaml` |
| Menus, buttons, forms, chat labels, 404 | `src/i18n/ui.ts`, the `bn` block (`// drafted` marks labels not taken from `docs/content.md`) |
| Jonaki's 52 questions and answers | `src/content/faq/faq.yaml`, `q_bn` and `a_bn`. Visitors see these word for word. |
| Core facts Jonaki always has | `src/content/jonaki/core-facts.yaml`, `bn` |

Reading the live pages on a phone is easier than reading the files.

## How it is written

- চলিত ভাষা as spoken in West Bengal: short sentences, verbs over abstract nouns, everyday words
  (ছেলেমেয়ে, পড়ুয়া, দেখভাল, রোজগার) over textbook ones (শিশু-সমাজ, অংশীদারিত্ব, টেকসই).
- Full stops and commas, few dashes. No word-for-word English idioms ("rooted in", "shared ownership").
- Texts read for tone, not copied: Rabindranath Tagore, *আশ্রমের রূপ ও বিকাশ* (rabindra-rachanabali.nltr.org), and the
  People's Archive of Rural India in Bengali, on Reba Murmu's school at Chhanchanpur and on teachers.

## Please check these first

These move furthest from the literal English.

| English | Bengali now | Before |
|---|---|---|
| Nobody should feel invisible. | কেউ যেন আড়ালে পড়ে না থাকে। | কেউ যেন অদৃশ্য না থাকে। |
| grow up confident in who they are | বড় হবে মাথা উঁচু করে | নিজেদের ওপর ভরসা নিয়ে বড় হবে |
| Curiosity over certainty | সব জানি না, জানতে চাই | নিশ্চয়তার চেয়ে কৌতূহল |
| Shared ownership | কাজটা সবার | সবার মালিকানা |
| Collaboration over competition | রেষারেষি নয়, হাতে হাত | প্রতিযোগিতার বদলে সহযোগিতা |
| Rooted in purpose | যা করি, কেন করি | উদ্দেশ্যে শিকড় |
| most marginalised communities | সবচেয়ে পিছিয়ে রাখা পরিবার | সবচেয়ে প্রান্তিক পরিবার |
| Hands first | আগে হাতের কাজ | আগে হাত |
| A lasting learning community | একটা স্থায়ী ঠিকানা | টেকসই শেখার সমাজ |
| community (one of the five branches) | মানুষ | সমাজ |
| This lamp is not on that path. | এ পথে আলো জ্বলেনি। | এই প্রদীপ এই পথে নেই। |

New with the shorter home page (all in `home.yaml` unless noted):

| English | Bengali |
|---|---|
| Where we are today | এখন আমরা কোথায় |
| It does not exist yet. We are working towards a residential school for the children who need one most… | স্কুলটা এখনও তৈরি হয়নি। আমরা চাই একটা আবাসিক স্কুল, তাদের জন্য যাদের দরকার সবচেয়ে বেশি… |
| How the school would work / See the whole road | স্কুলটা কেমন হবে / পুরো পথটা দেখুন |
| More about us | আমাদের আরও কথা |
| Read this next (`ui.ts`) | এর পরে পড়ুন |
| The school / The group / Take part (footer, `ui.ts`) | স্কুলের কথা / আমাদের কথা / পাশে থাকুন |
| Tell us about yourself / about the place (`join`, `find-a-place`) | নিজের কথা লিখুন / জায়গাটার কথা লিখুন |
| Privacy headings (`privacy`) | কুকি আর নজরদারি / ফর্মে যা লেখেন / জোনাকিকে যা জিজ্ঞেস করেন |

Also check the transliterated names (স্রোতোস্বিনী, লাসুন্দ্রা, বল্লিপুরম, চেঙ্গলপাট্টু, ফে).

## Not changed

- The fixed crisis replies in `src/lib/jonaki/replies.ts` (১০৯৮ / ১১২ / ১৪৪১৬). Please confirm the numbers and wording.
- Items marked `TODO(team)`: place criteria, land size, and some people's roles and cities. The gaps do not show on the
  live site, but **the names on "Who we are" do**. Each person must agree to that.
- Bengali text uses Bengali digits; email addresses and URLs stay in Latin script.
