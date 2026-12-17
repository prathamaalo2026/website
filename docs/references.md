# References and research notes

## 1. Where to look for visual references (from the awesome-websites / awesome-inspiration lists)

Galleries to browse during Phase 1. Search terms that work: *nonprofit*, *education*, *editorial*, *museum*,
*archive*, *craft*, *handmade*, *bilingual*. Save 5–8 screenshots into `docs/refs/` with one line each on what to take.

| Gallery | Good for |
|---|---|
| Minimal Gallery (minimal.gallery) | Calm, typographic layouts with lots of air |
| Godly (godly.website) | Distinctive type and layout ideas — ignore the flashy motion |
| Land-book (land-book.com) | Filter by "nonprofit" for organisation homepages |
| curated.design | Editorial, print-like sites |
| Awwwards (filter: Cultural / Education / Nonprofit) | Hand-made, illustrated sites |
| Lists themselves: github.com/rafaelmfonseca/awesome-websites, github.com/shsfwork/awesome-inspiration | Starting points; follow their gallery links |

What to borrow from references: page rhythm, how they handle long reading, how illustration and type sit together,
how they show "work in progress" honestly.
What to ignore: scroll-jacking, WebGL heroes, huge video backgrounds, dark-mode-only neon — all wrong for ₹10k phones
and for our calm tone.

Content-model references (how real initiatives explain themselves):
- **SECMOL** (secmol.org) — plain menu: About · Campus Life · Get Involved · Contact. A featured post for the
  Foundation Year. Text-led, photo of the campus. No donate button on the home page. Our IA follows the same honesty.
- **Barefoot College** (barefootcollege.org) — shows the people who do the work rather than the founders.

## 2. Anti-slop sources

- **Unslop UI** — github.com/JCarterJohnson/vibecoded-design-tells. Built from a large Reddit analysis of what people
  call AI-looking design. Build mode forces four decisions before CSS (reference, colour, type, layout intent); audit
  mode scans `.astro/.css/.html` and supports `unslop-ignore` on deliberate choices. Its 2026 tells include the
  "tasteful default" of cream background + serif display + forest-green primary — which is why our page is white,
  our green is only a status colour, and the mud-wall tint is a band, not the page.
- **Writing unslop** — github.com/theclaymethod/unslop (cleanup mode only flags, changes nothing) or
  github.com/hardikpandya/stop-slop.
- Anthropic's own frontend-design guidance also names terracotta near `#D97757` as a tell — we use red-oxide
  `#7A2E22` instead, sampled from real floors.

> If you meant a different "unslop" repo, swap the URL in AGENTS.md — the rules in our design system stand either way.

## 3. SECMOL notes (for the Learning-from page and Jonaki)

- Founded 1988 by Sonam Wangchuk with young Ladakhis; aim: reform Ladakh's school system. (Wikipedia; secmol.org)
- In 1998, ~95% of Ladakhi students failed the Class 10 state exam; SECMOL's Operation New Hope (1994), with the
  government and villages, moved teaching to activity-based, joyful methods, made Ladakh-specific textbooks, and set up
  village education committees. Pass rates rose (about 50% in 2003–06). SECMOL left government reform in 2007.
  (secmol.org/about/education-reforms)
- Campus at Phey, 18 km from Leh, built with low-cost traditional techniques, solar-heated. (Wikipedia)
- Around 70 students a year; students run the campus with rotating responsibilities. (The Wire; Pulitzer Center)
- Foundation Year: a year-long residential course; applications at the Leh office. (secmol.org)

## 4. Our own sources (Drive and meetings)

- *Identity & Compass* (Drive) — story, beliefs, 10 norms, 4-phase roadmap, targets, challenges.
- *Applied Learning Model* (Drive) — hands first → skills with equal dignity → earn while learning; NIOS as the
  credential.
- Meetings (Wispr Flow): 30 Aug (structure grows organically; content ideas), 2 Sep (name shortlist; practical-skill
  learning), 16 Sep (no money before registration; onboarding form), 30 Sep (name "Pratham Aalo", "Dawn", website
  as the face; EN/BN), 3 Oct (Murshidabad teacher: vernacular residential school, river erosion, tribal areas),
  12 Oct (volunteers need short specific tasks; local politics; start with NGOs), 4 Nov (small pilots: local youth
  running evening tuition; trust vs society), 25 Nov (KFI visit; residential rationale; registration in a relative's
  name), 16 Dec (progress feels slow; list possible places from people, AI and other sources).

## 5. Safety numbers (re-verify yearly)

- CHILDLINE **1098** — national 24-hour, free emergency line for children (Ministry of Women and Child Development).
- **112** — national emergency number (ERSS).
- Tele-MANAS **14416** — national 24×7 mental-health helpline, launched Oct 2022.
