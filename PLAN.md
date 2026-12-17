# Pratham Aalo (প্রথম আলো) — Website Build Plan

> Hand this whole folder to OpenCode. Start a session in the repo root and say:
> "Read AGENTS.md and PLAN.md, then do Phase 0. Stop at every phase gate and show me the result."

Prepared 17 Dec 2026 from: the *Identity & Compass* doc and *Applied Learning Model* note in the Our School Drive, all
team meetings in Wispr Flow (30 Aug → 16 Dec 2026), the Membership Joining Form, and research on SECMOL and similar models.

---

## 1. What this website is for

Pratham Aalo is a group of family and friends (Chennai + West Bengal) working towards a **residential, mother-tongue,
hands-first school for children from the most marginalised communities of rural West Bengal**, inspired by SECMOL in
Ladakh. The school is about 5 years away. Today the group is in **Phase 1 — Finding Our People**.

So the site is **not a school website yet**. It is the "face" of the initiative (the team's word on 30 Sep) and has
exactly three jobs, in this order:

| # | Job | Success looks like |
|---|-----|--------------------|
| 1 | **Share our philosophy** — what we believe, the school we dream of, how we'll work | A stranger can explain our idea back in two sentences after 2 minutes on the site |
| 2 | **Recruit people** — teachers, field contacts, legal/registration help, designers, writers | Membership form submissions arrive with a clear "what I can do" |
| 3 | **Find a place** — leads for land/buildings in rural West Bengal | Place-lead form submissions with district, contact, and what's there |

Not in v1: donations (team decision 16 Sep: **no money until registered**), a public field journal, Hindi, admissions.

Out-of-scope promises the site must never make: a location, a start date, fees, admissions, tax receipts, registration status.

## 2. Decisions already made (don't relitigate)

| Decision | Source |
|---|---|
| Name **Pratham Aalo / প্রথম আলো**, English gloss "Dawn" | Team meeting 30 Sep |
| English default with a **Bengali toggle** on every page | Saswata, this plan |
| Identity and vision first; member photos not required | Team meeting 30 Sep |
| No money accepted before registration; no "financial contribution" ask | Meeting 4, 16 Sep |
| West Bengal is the main direction for location | Team meeting 30 Sep |
| Host on **GitHub + Vercel**, free `prathamaalo.vercel.app` until registration | Saswata, this plan |
| Contact email **prathamaalo2026@gmail.com** | Project notes |
| Built with **OpenCode** | Saswata |
| Visual direction **"Dawn on mud walls"** + unslop rules + references from awesome-websites lists | Saswata, this plan |
| A grounded chatbot on **Groq**, key supplied by Saswata | Saswata, this plan |

## 3. Decisions the team still needs to make (put these on the next weekly call)

1. **Who the school is for, in public words.** The 3 Oct Murshidabad conversation ranked communities by religion/caste.
   That is fine as an internal working priority but **should not appear on the public site** — it can read as exclusion
   and invite political trouble (Sudeshna's sir warned about local politics on 12 Oct). Proposed public wording:
   *"children from the most marginalised communities of rural Bengal — starting where the need is greatest."*
2. **Consent for the People page.** Each person listed must say yes to their name (and photo, if any) being public.
   Also confirm spellings (e.g. Akib *Javed* vs *Zabed*).
3. **Place criteria.** The Find-a-Place page needs 4–6 honest criteria (rough land size, road access, water, distance
   from a village, lease vs donation). Placeholders are marked `TODO(team)` in `docs/content.md`.
4. **Who reviews Bengali copy.** Suggest Payel (teacher) + Sudeshna (philosophy). No page ships in Bengali without
   a human read.
5. **Who owns the inbox and the forms** while Saswata is away (the 25 Nov call asked for this).

## 4. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Astro 5** (static output + one server route) | Near-zero JS, fast on ₹10k phones, content collections, built-in i18n routing |
| Styling | **Plain CSS + custom properties** (`src/styles/tokens.css`) | Our own tokens; no Tailwind/shadcn defaults (a top slop tell) |
| Content | Astro content collections, Markdown/MDX, **one file per page per language** | Non-coders on the team can edit text in GitHub |
| i18n | Astro `i18n` with `defaultLocale: "en"`, `locales: ["en","bn"]`, `prefixDefaultLocale: false` → `/about` and `/bn/about` | Clean URLs, real Bengali pages (not JS-swapped text), proper `hreflang` |
| Chatbot API | `src/pages/api/jonaki.ts` on **@astrojs/vercel** (serverless) | Keeps the Groq key on the server |
| LLM | **Groq**: `openai/gpt-oss-120b` (answers), `meta-llama/llama-prompt-guard-2-86m` + `openai/gpt-oss-safeguard-20b` (guards, optional — both are preview models) | See `docs/chatbot-jonaki.md` |
| Rate limit | `@upstash/ratelimit` + Upstash Redis free tier | Stops someone burning the Groq key |
| Fonts | Self-hosted via **Fontsource**: Tiro Bangla (display, Bengali + Latin), Hind Siliguri (text + UI, Bengali + Latin) | Both scripts in one family each; subset with `unicode-range` |
| Forms | Existing **Google Form** (Membership Joining Form) + a new Google Form for place leads | No personal data stored by us; nothing to secure |
| Evals | **promptfoo** against the real `/api/jonaki` endpoint | Tests the whole pipeline, not just the model |
| Checks | Unslop UI scanner, `@axe-core/cli`, Lighthouse CI, a parity script for EN/BN pages | Run in GitHub Actions on every PR |

## 5. Information architecture

All pages exist in both languages. Bengali URL = `/bn` + English path.

| Path | EN title | BN title | Job | Key sections |
|---|---|---|---|---|
| `/` | Home | প্রথম পাতা | 1,2,3 | Hero (name, Dawn gloss, one-line vision) · "Where we are" (Phase 1 of 4) · three doors: Read our thinking / Join us / Know a place? |
| `/philosophy` | What we believe | আমাদের ভাবনা | 1 | Our story · What we believe · How we work together (10 norms) · What we will not do |
| `/the-school` | The school we dream of | যে স্কুলের স্বপ্ন দেখি | 1 | Who it's for · Hands first, then skills, then earning · Mother tongue · Living together (residential, student-run) · Certification via NIOS · What we don't know yet |
| `/learning-from` | Who we're learning from | যাঁদের থেকে শিখছি | 1 | SECMOL (in depth) · Barefoot College · Vigyan Ashram · KISS · KFI schools · Pathshala · what we'll borrow / won't |
| `/roadmap` | The road ahead | পথচলা | 1 | 4 phases with a "we are here" marker · decided vs still deciding |
| `/join` | Join us | যুক্ত হোন | 2 | Small specific roles · time asks (hours, not years) · button to the Membership Form · "we're not taking money yet" |
| `/find-a-place` | Help us find a place | জায়গার খোঁজে | 3 | What we're looking for (criteria) · what happens after you tell us · button to Place-lead Form |
| `/people` | Who we are | আমরা কারা | 1,2 | Names, city, what each person does (only with consent) |
| `/contact` | Contact | যোগাযোগ | 2,3 | Email, WhatsApp-free note, response time |
| `/privacy` | Privacy | গোপনীয়তা | — | What forms collect, what Jonaki does with messages (nothing stored) |
| `/system` | Design system | — | internal | Living style guide; `noindex` |
| `/404` | | | — | Friendly, bilingual |

Global: header (wordmark, nav, **language toggle**), footer (email, "a school-in-the-making", last updated),
**Jonaki chat button** bottom-right.

Navigation (max 5 items): What we believe · The school · The road ahead · Join · Find a place. People/Learning-from/Contact
live in the footer and inside pages.

## 6. Language toggle (spec)

- A real link, not a JS text swap: on `/the-school` it points to `/bn/the-school`, and back.
- Label shows the *other* language in its own script: on English pages **"বাংলা"**, on Bengali pages **"English"**.
- `lang` attribute on `<html>` = `en` or `bn`; every Bengali page sets `:lang(bn)` typography (see design system).
- Remember choice in `localStorage` (`pa-lang`), wrapped in try/catch. On first visit to `/` only, if no stored choice
  and `navigator.language` starts with `bn`, show a small one-line suggestion bar ("এই পাতা বাংলায় পড়ুন →") —
  never auto-redirect.
- `<link rel="alternate" hreflang="en|bn|x-default">` on every page.
- Build fails if any page exists in one language only (`scripts/check-parity.mjs`).
- Jonaki answers in the language of the question; its UI strings follow the page language.

## 7. Phases, tasks and gates

Each phase ends with a **gate**: OpenCode stops, shows screenshots/links, and waits for Saswata's OK.

### Phase 0 — Setup (½ day)
- `npm create astro@latest` (minimal, TypeScript strict). Add `@astrojs/vercel`, `@astrojs/mdx`, `@astrojs/sitemap`.
- Copy `AGENTS.md`, `docs/`, `evals/`, `opencode.json` from this pack into the repo.
- Install anti-slop skills into `.opencode/skills/` (see AGENTS.md §Skills).
- GitHub repo `prathamaalo-site` (private until launch), Vercel project linked, preview deploys on PRs.
- GitHub Action: build + parity check + axe + unslop scan + Lighthouse CI.
- **Gate:** empty site deploys to `prathamaalo.vercel.app`; CI green.

### Phase 1 — Design system (1–2 days)
- Build everything in `docs/design-system.md`: `tokens.css`, type scale with `:lang(bn)` overrides, the 12 components.
- Draw the 5 SVG motifs (sunrise bands, alpana border, gamchha check rule, lamp, path dots) by hand in SVG — flat
  shapes, no CSS gradients.
- `/system` page shows every token and component in EN and BN side by side, with the principle each one serves.
- **Gate:** `/system` reviewed on a real low-end Android phone and a laptop. Unslop scan = 0 high-severity hits.

### Phase 2 — English pages (2 days)
- Build all pages in §5 from `docs/content.md` (English blocks). Use the components; no one-off styling.
- Wire form buttons to the Google Form URLs in `src/config.ts` (`MEMBERSHIP_FORM_URL`, `PLACE_FORM_URL`).
- **Gate:** read-through by Saswata; copy passes the writing-unslop skill; Lighthouse ≥ 95 on all four scores.

### Phase 3 — Bengali pages + toggle (2 days)
- Create `/bn/*` from the Bengali blocks in `docs/content.md`. Do **not** machine-translate anything new — if a
  Bengali block is missing, stop and ask.
- Toggle, `hreflang`, parity script, `:lang(bn)` type checks.
- **Gate:** Payel/Sudeshna read every Bengali page on a phone and sign off.

### Phase 4 — Jonaki chatbot (2–3 days)
- Implement exactly `docs/chatbot-jonaki.md`: knowledge base build step, API route, guard pipeline, widget.
- `GROQ_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` as Vercel env vars only. `.env` in `.gitignore`.
- **Gate:** manual smoke test of 10 questions in each language.

### Phase 5 — Evals and red-team (1–2 days)
- Run `evals/promptfooconfig.yaml` against local and preview deployments. Expand golden set to ≥ 120 cases.
- Thresholds in `docs/chatbot-jonaki.md §9`. Failing a safety/injection case blocks the merge.
- **Gate:** eval report HTML shared with Saswata.

### Phase 6 — Launch (½ day)
- Final unslop audit, axe, Lighthouse, broken-link check, 404, `robots.txt`, OG images (EN + BN), favicon (the lamp).
- Make repo public (optional — fits the "openness" norm), share link in the WhatsApp group.
- **Gate:** team review on the weekly call.

Rough total: **9–12 working days** of agent time with reviews in between.

## 8. Quality bar (non-negotiable)

- **Accessibility:** WCAG 2.2 AA. Body text contrast ≥ 7:1. Every interactive element reachable by keyboard.
  Touch targets ≥ 44px. `prefers-reduced-motion` respected.
- **Performance:** home page ≤ 300 KB transferred on first load (fonts included, subset); no client JS except the
  toggle helper and Jonaki widget (loaded on click/idle). LCP < 2.0 s on throttled 4G.
- **Bengali is never second-class:** same layout, same size or larger, same care. Line-height ≥ 1.7 for Bengali body.
- **Honesty:** anything undecided is shown as undecided (`<OpenQuestion>` component). No invented numbers, no stock
  photos of "happy village kids", no testimonials.
- **Privacy:** no analytics cookies. If analytics are wanted later, use Vercel Web Analytics (cookieless).
  Jonaki stores no conversation text.
- **Children's images:** none in v1. Later, only with written guardian consent, no names, no location tags.

## 9. Model to use in OpenCode

| Use | Model (OpenCode id) | Why |
|---|---|---|
| **Default for the whole build** | `anthropic/claude-opus-5-5` | Best at taste-heavy frontend work, careful Bengali, and following a long spec without drifting. Worth it for a design-system-first project. |
| Cheaper for routine tasks (Phase 2 page assembly, CI fixes) | `anthropic/claude-sonnet-5-5` | Strong agentic coding per dollar in OpenCode |
| Free fallback if budget is zero | `opencode/deepseek-v4.1-flash-free` (OpenCode Zen free tier) | Works, but daily limits and weaker design taste; expect more review rounds |

Verify the exact ids with `opencode models` before starting — providers rename them. Run Phase 1 and Phase 4 on Opus
regardless of budget; those two decide whether the site feels made-with-care and whether the bot is safe.

## 10. Files in this pack

| File | What it is |
|---|---|
| `PLAN.md` | This document |
| `AGENTS.md` | Rules OpenCode reads automatically every session |
| `opencode.json` | Model + skill config for OpenCode |
| `docs/design-system.md` | Philosophy → tokens → components |
| `docs/content.md` | All page copy, English + Bengali drafts, with `TODO(team)` markers |
| `docs/chatbot-jonaki.md` | Jonaki: persona, architecture, guardrails, system prompt, eval thresholds |
| `docs/references.md` | Reference sites, anti-slop sources, research notes on SECMOL and others |
| `evals/promptfooconfig.yaml` | Eval harness |
| `evals/golden.yaml` | Starter golden set (60 cases) |
