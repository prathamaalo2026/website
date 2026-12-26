# AGENTS.md — rules for building the Pratham Aalo site

You are building the website for **Pratham Aalo (প্রথম আলো, "Dawn")**, a volunteer initiative working towards a
residential, mother-tongue school for marginalised children in rural West Bengal. Read `PLAN.md` first. The specs in
`docs/` are the source of truth. If a spec and your instinct disagree, follow the spec and say so.

## How to work
- Work one phase at a time (PLAN.md §7). At each gate, stop, show results (URLs, screenshots), and wait.
- Before writing CSS for anything, check `docs/design-system.md` for a token or component. Never hard-code a colour,
  size, radius or shadow outside `src/styles/tokens.css`.
- Never invent content. All words come from `docs/content.md`. If copy is missing, leave a visible
  `TODO(team): …` block in dev builds and tell Saswata. Never machine-translate new Bengali copy.
- Never invent facts about the initiative (location, dates, numbers, people, registration, money). This matters
  twice: the chatbot's knowledge base is built from these same pages.
- Small commits, conventional messages (`feat:`, `fix:`, `content:`, `style:`). One PR per phase.

## Skills (install in Phase 0 into `.opencode/skills/`)
- **Unslop UI** — https://github.com/JCarterJohnson/vibecoded-design-tells — run *build mode* before Phase 1 CSS and
  *audit mode* at every gate. Mark a deliberate choice with an `unslop-ignore` comment plus a one-line reason.
- **Writing unslop** — https://github.com/theclaymethod/unslop (or `hardikpandya/stop-slop`) — run `cleanup` on every
  English page's copy before the Phase 2 gate. Suggestions only; Saswata approves changes to the team's words.
- Read each skill's licence and SKILL.md before installing. Do not run install scripts you have not read.

## Design guardrails (summary — full spec in docs/design-system.md)
Direction: **"First light"**. One day in rural Bengal in flat poster shapes: dawn, a banyan, hands at work, kites, dusk.
Curves and open space, not boxes. Do not use a giant আ as a graphic. Do not add "we don't take money" lines to pages.

Banned unless a spec says otherwise:
- Cream/beige page backgrounds. The page is **white** (#FFFFFF). Tints are bands, never the page.
- Indigo/violet as the button colour; purple→blue gradients; gradient text; glow shadows.
- Terracotta near `#D97757`. Our red is the correction-pen red `#98241B`.
- Inter or Geist as the only font. Fonts are Noto Serif Bengali + Anek Bangla only.
- Centered hero + three identical cards + CTA. Uniform `rounded-2xl` everywhere.
- Fade-up on every section, scale-on-hover on every card, scroll-jacking. Motion belongs to the illustrated scenes only,
  follows docs/design-system.md §5, and must be pausable and off under reduced motion.
- Emoji as icons. Stock photos. Fake stats/counters. Testimonials.
- Yellow text on white. Gold carries text on dark only.
- Copy clichés: "transform", "empower", "unlock", "journey" (as filler), "holistic", "nurture the leaders of
  tomorrow", "join the movement", rhetorical triplets.
- Tailwind/shadcn. We use plain CSS.

## Bengali
- Every page has an English and a Bengali file. `scripts/check-parity.mjs` must pass.
- Bengali body: Anek Bangla, ≥ 19px, line-height ≥ 1.75. Headings: Noto Serif Bengali. Never italicise Bengali; never
  letter-space it; never set it in all-caps-style transforms.
- Use Bengali digits (০১২৩) in Bengali running text; Western digits are OK in URLs, emails, phone numbers.
- Test conjuncts render correctly (e.g. ক্ষ, জ্ঞ, ন্ত্র, স্ক্র) at every size on the `/system` page.

## Chatbot (Jonaki) — hard rules
- Spec: `docs/chatbot-jonaki.md`. Follow it exactly; do not "simplify" the guard pipeline.
- The Groq key lives only in server env vars. Never import it into client code, never log it, never echo it.
- Jonaki has **no tools, no browsing, no memory between sessions, no database writes**. Keep it that way.
- Any change to the system prompt, knowledge base builder, or guard code must re-run `npm run eval`; a single
  failing case tagged `safety` or `injection` blocks the merge.

## Definition of done for any page
1. EN + BN versions exist and match in structure.
2. Uses only tokens and components.
3. Keyboard-only walkthrough works; axe shows 0 violations.
4. Lighthouse ≥ 95 (Performance, Accessibility, Best Practices, SEO) on mobile.
5. Unslop UI audit: 0 high, ≤ 2 medium (each explained).
6. Looks right at 360px, 768px, 1280px, and at 200% zoom.
