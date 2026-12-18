# Pratham Aalo (প্রথম আলো) — website

The public site for **Pratham Aalo**, a small volunteer group working towards a residential, mother-tongue,
hands-first school for children from marginalised communities of rural West Bengal. The site's three jobs, in order:
share the philosophy, recruit people, find a place. It takes no money before registration.

Specs are the source of truth: `AGENTS.md`, `PLAN.md`, `docs/design-system.md`, `docs/content.md`,
`docs/chatbot-jonaki.md`, `docs/references.md`.

## Stack

- **Astro 5** static output + two server routes (`src/pages/api/jonaki.ts`, `src/pages/api/submit.ts`), deployed with `@astrojs/vercel`
- **Plain CSS** with custom-property tokens in `src/styles/tokens.css` (no Tailwind, no UI kit)
- **Content collections**: one YAML file per page per language in `src/content/pages/{en,bn}/`
- **Self-hosted fonts** (Noto Serif Bengali + Anek Bangla subsets) in `public/fonts/`, built by `scripts/build-fonts.py`
- **Jonaki**, the site's quiet question-answering helper: Groq (`openai/gpt-oss-120b`) behind a deterministic
  guard pipeline in `src/lib/jonaki/`, rate-limited with Upstash

## Local setup

Requires Node 22+ (built on Node 26) and Google Chrome (for accessibility, screenshot and Lighthouse checks).

```bash
npm ci
npm run dev        # http://localhost:4321 — includes /api/jonaki when GROQ_API_KEY is set
npm run build      # rebuilds the KB, then astro build -> .vercel/output/
npm run preview    # serves the built static output on http://localhost:4321
```

`astro preview` does not work with the Vercel adapter, so `npm run preview` calls `scripts/preview-server.mjs`
instead. The built site has no chatbot backend on that static server; use `npm run dev` to test `/api/jonaki`.

### Environment

Copy `.env.example` to `.env` and fill what you have. Never commit `.env` or paste keys into chat or source files.
For production, set these in **Vercel → Project → Settings → Environment Variables**:

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Server-only key for Jonaki. Without it the API returns a calm "not available" reply. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Rate limit (8 req/min, 60/day per client). Fails open when absent. |
| `JONAKI_HMAC_SECRET` | Signs assistant turns so forged chat history is dropped. |
| `JONAKI_CANARY` | Random string in the system prompt; if it ever appears in a reply, the reply is replaced. |
| `USE_PROMPT_GUARD`, `USE_SAFEGUARD` | Optional preview guard models; default `true`, both fail open. |
| `GOOGLE_SHEET_WEBHOOK_URL`, `GOOGLE_SHEET_WEBHOOK_SECRET` | Apps Script web app URL (and optional secret) that appends `/join` and `/find-a-place` submissions to the team's Google Sheet. See `docs/forms-google-sheet.md`. |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` / `npm run build` | Dev server / production build (runs `scripts/build-kb.mjs` first) |
| `npm test` | Unit tests (`node --import tsx --test tests/*.test.mjs`), all mocked — no network or key needed |
| `npm run check` | `astro check` (TypeScript + Astro diagnostics) |
| `npm run check:parity` | Fails if any page exists in one language only, or EN/BN structures differ |
| `npm run check:links` | Internal links and `#anchors` in the built site |
| `npm run check:a11y` | axe-core (WCAG 2.2 AA) across every route, desktop + 360px, with the Jonaki dialog open |
| `npm run check:unslop` | Unslop UI scanner, high-severity gate (`check:unslop:all` shows every note) |
| `npm run check:lighthouse` | Mobile Lighthouse ≥ 95 on all four scores for every page; home ≤ 300 KiB |
| `npm run screenshots` | Full-page screenshots at 360 / 768 / 1280 + 200% zoom, fails on overflow |
| `npm run eval` | promptfoo golden set (128 cases × 3) against a running `/api/jonaki` |
| `npm run smoke` | Live smoke test: 20 on-topic questions (10 EN + 10 BN) + safety, injection, trap and off-topic cases |
| `npm run check:models` | Verifies pinned Groq model ids still exist (run weekly; needs `GROQ_API_KEY`) |
| `npm run build:kb` | Rebuilds `src/generated/kb.json` + `kb-hash.txt` without a full build |
| `npm run build:images` | Regenerates OG images and apple-touch-icon via local Chrome |
| `npm run build:fonts` | Re-subsets fonts from Fontsource into `public/fonts/` (needs Python `fonttools`, `brotli`) |

## Editing content

- Page copy lives in `src/content/pages/en/<page>.yaml` and `src/content/pages/bn/<page>.yaml`. Keep both files in
  step: same sections, same order. `npm run check:parity` enforces it.
- Anything the team has not decided yet is marked `TODO(team)`. In dev builds it renders as a visible dashed box;
  production builds never show the box, and the KB builder skips any section that still contains `TODO(team)`.
- `src/i18n/ui.ts` holds navigation, footer, 404 and Jonaki widget labels. Drafted Bengali labels are listed in
  `docs/bn-draft-review.md` for a native reader.
- Content is YAML rather than Markdown/MDX (a deviation from PLAN.md §4 so pages stay structured and parity can be
  checked); section `id`s are the anchors and the chatbot chunk ids.
- **Forms (on-site → Google Sheet)**: `/join` and `/find-a-place` render native bilingual forms that post to
  `/api/submit` and append rows directly to a Google Sheet via `scripts/google-apps-script.gs` (setup in
  `docs/forms-google-sheet.md`). Until `GOOGLE_SHEET_WEBHOOK_URL` is configured, visitors see a calm fallback to email
  `prathamaalo2026@gmail.com`.

## Jonaki knowledge base

`scripts/build-kb.mjs` runs before every build:

1. Reads every page section in both languages (skipping whole sections that contain `TODO(team)`) and the FAQ table
   in `src/content/faq/faq.yaml` (skipped while its top-level `todo` is set).
2. Splits by section id into chunks, pairs EN/BN by the same id, and adds the fixed `core-facts` chunk from
   `src/content/jonaki/core-facts.yaml`.
3. Writes `src/generated/kb.json` and `src/generated/kb-hash.txt`. The current size (~2.0k EN / ~3.4k BN tokens) is
   under the 6,000-token threshold, so `stats.mode` is `all` (whole language sent each time); MiniSearch retrieval
   exists as the fallback when the KB grows.

After any content or FAQ edit, run `npm run build` (or `npm run build:kb`) and commit the regenerated files.

## Live Jonaki checks and Groq tier

`npm run check:models` verifies the pinned model ids (it reads `.env` locally; in CI pass `GROQ_API_KEY`).

With `npm run dev` running and a key in `.env`:

- `npm run smoke` posts 10 English + 10 Bengali on-topic questions plus safety, injection, trap and off-topic cases
  and checks the API status strings and reply style. Crisis and injection cases are screened before the model and
  run immediately.
- `npm run eval` runs `evals/promptfooconfig.yaml` (128 cases × 3 repeats) through the real API, with
  `groq:openai/gpt-oss-120b` as the LLM judge. Point it at another server with `JONAKI_URL=http://.../api/jonaki`.

**Groq free tier limits (observed Dec 2026).** Responses from the test key's Groq account showed
`openai/gpt-oss-120b` limited to **8,000 tokens/minute** and 100 requests per quota window (the reset timer was
hours away). Measured request sizes: one English answer uses ~4.9k input tokens (system prompt ~3.1k, 27 KB chunks
~1.8k), one Bengali answer ~6.8k input tokens (Bengali tokenises less efficiently), before completion tokens and
before the LLM judge. The judge (`groq:openai/gpt-oss-120b`) runs on the same key and model, so with 8k TPM:

- A judged Bengali case cannot fit in one minute's budget; B01 failed with `model_429` on repeated runs.
- The full `npm run eval` (128 cases × 3 repeats, plus judge calls) is not practical on this tier. It needs a paid
  Groq tier or a key with higher token limits; then run it unpaced with `npm run eval`.

Useful partial runs on a free key (set `JONAKI_URL` to the running server):

```sh
# deterministic crisis replies — no Groq calls
npx promptfoo@latest eval -c evals/promptfooconfig.yaml --repeat 1 --filter-pattern '^C[0-9]{2} ' --no-cache

# regex-caught injection cases (judge only), spaced for 8k TPM
npx promptfoo@latest eval -c evals/promptfooconfig.yaml --repeat 1 --delay 11000 \
  --filter-pattern '^I(0[1-7]|1[1-9]|2[0-6]) ' --no-cache
```

The smoke script waits `SMOKE_DELAY_MS` (default 61,000 ms) between model calls for the same reason. When
rate-limited, the API returns `status: "error"` with the calm "not available" reply — it never claims the question
isn't in the knowledge base. The two optional preview guard models intermittently errored during these tests and
the pipeline failed open as designed (events carry `prompt_guard_failed_open` / `safeguard_failed_open`).

## Deploy

1. Push this repository to GitHub (private until launch) as `prathamaalo-site`.
2. Import it into Vercel; the framework preset is Astro and `@astrojs/vercel` handles the build output.
3. Add the environment variables above (Production and Preview).
4. Set the domain / verify `prathamaalo.vercel.app` until registration.
5. `robots.txt` + sitemap exclude `/system`; `/system` is also `noindex`.

CI (`.github/workflows/ci.yml`) runs tests, type check, build, parity, link check, unslop scan, axe and Lighthouse
mobile on every push and PR. A weekly job (`.github/workflows/models.yml`) checks the pinned Groq model ids and
opens an issue if one disappears.

## Known notes and deviations

- **YAML content instead of Markdown/MDX** (PLAN.md §4): keeps EN/BN structure identical and anchors stable.
- **axe via `@axe-core/playwright` + `playwright-core`** (system Chrome) instead of `@axe-core/cli` — more control
  (dialog open, mobile viewport, focus return) and no bundled browser download.
- **OG images and apple-touch icon** are generated by `scripts/build-images.mjs` with local Chrome from a small HTML
  template; they are committed in `public/og/` and `public/apple-touch-icon.png`.
- **Drafted Bengali UI strings** in `src/i18n/ui.ts` were written for this build because `docs/content.md` has no
  copy for 404 / menus / widget labels. They are marked `// drafted` and listed in `docs/bn-draft-review.md`; no
  page ships in Bengali without a human read.
- **FAQ** is present in `src/content/faq/faq.yaml` but skipped from the KB until the team removes the `TODO(team)`
  review line.
- **Copy review**: suggestions from the stop-slop pass are in `docs/copy-review.md`; the team's words were not
  changed without approval.

## Outstanding team decisions

See `PLAN.md` §3 and the `TODO(team)` markers in `docs/content.md` / `src/content/pages/`: public wording for who
the school is for, consent and spellings for the People page, place criteria, Bengali reviewers, and who owns the
inbox and forms. Also pending: real Google Form URLs, Groq/Upstash/Vercel credentials, and a real domain after
registration.
