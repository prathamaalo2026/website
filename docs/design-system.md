# Pratham Aalo Design System — "First light"

The home page is one short day in rural Bengal: dawn over a river, a banyan, children running their school, the road,
then dusk. It says each thing once, briefly, and links to the page that says it in full. Inner pages open on the same
dawn (the sun stands higher from page to page) and end at the same dusk.
Replaces "Primer & slate" (Dec 2026).

- **Reference:** flat screen-print posters: concentric dawn rings, hard edges, few inks. No gradients, no glows.
- **Type:** Noto Serif Bengali (display) + Anek Bangla (text). Both cover Bengali and Latin.
- **Shape:** curves and open space, not boxes. Sections meet at a hill line. Text is never put in a bordered card.

## 1. Principles → design rules

| Principle (team's words) | Rule |
|---|---|
| Nobody should feel invisible | Body 19px EN / 20px BN · contrast ≥ 7:1 · ≤ 300 KB first load · works with JS off (except Jonaki) · Bengali has the same size and care |
| Rooted in the realities of Bengal | River, paddy, palms, banyan, kantha stitch, loom, kites, fireflies |
| Learning by doing | The wheel turns, the loom weaves, the stitch sews itself as you scroll |
| Progress over perfection | The road shows "we are here"; `<OpenQuestion>` blocks; footer "last updated" |
| Openness and transparency | `<RoadNow>` lists decided beside still deciding; no hidden pricing, no vague "coming soon" |
| Curiosity over certainty | Jonaki; headings phrased as questions where natural |
| People before positions | `<PersonRow>`: name, city, what they do. No titles, alphabetical |
| Collaboration over competition | No counters, no logo walls |
| Space to fail and grow | Friendly 404 and error states; Jonaki says "I don't know" plainly |
| Calm | Motion lives only in the illustrated scenes (see §5), can be paused, and is off under reduced motion |

## 2. Colour

| Token | Hex | Source | Use | Contrast |
|---|---|---|---|---|
| `--paper` | `#FFFFFF` | exercise-book paper | the page | — |
| `--graphite` | `#202226` | pencil | body, headings | 15.9:1 on white |
| `--graphite-soft` | `#4A4F58` | worn pencil | captions | 8.2:1 |
| `--red` | `#98241B` | teacher's correction pen | buttons, links, lesson numerals | 8.1:1 |
| `--red-deep` | `#7F1D17` | pressed pen | hover | 10.1:1 |
| `--red-line` | `#C8372D` | the red margin line | decoration only, never text | — |
| `--rule` / `--rule-soft` | `#7FA2D4` / `#D6E1F2` | printed blue ruling | lines and hairlines only, never text | — |
| `--tint` | `#F2F6FC` | ruled-paper blue tint | bands only, never the page | — |
| `--board` | `#1D2326` | blackboard | dark bands, footer | 14.1:1 with `--chalk` |
| `--chalk` / `--chalk-soft` | `#F3F1EA` / `#B9C0C4` | chalk | text on the board | 14.1:1 / 8.6:1 |
| `--chalk-yellow` | `#F2D45C` | yellow chalk | highlight on the board, focus ring fill. **Never on white** | 10.9:1 on board |
| `--night` / `--night-2` / `--night-3` | `#10262e` / `#183943` / `#27525c` | sky before dawn | hero, page heads, dusk | text in `--on-night` |
| `--dawn-clay` / `--dawn-apricot` / `--dawn-gold` / `--sun` | `#cf7a5a` / `#eca45c` / `#f6c650` / `#d8351f` | sunrise rings | illustration; gold may carry text on dark | — |
| `--earth` / `--trees` / `--paddy` / `--paddy-light` / `--clay` | `#0c1d1c` / `#1f463d` / `#3f7a4a` / `#8fb555` / `#b4552f` | ground, leaves, pots | illustration; `--earth` is the footer | — |
| `--morning` | `#dcebee` | open sky | kite band only | — |
| `--on-night` / `--on-night-soft` / `--unlit` | `#f4efe2` / `#b7c9cb` / `#7f9896` | light on dark | text on night and earth; `--unlit` is words not yet lit | ≥ 4.5:1 |
| `--tick-green` | `#265C35` | teacher's tick | "decided" status | 7.9:1 |

Red is the only action colour. Focus ring: 3px `--chalk-yellow` outline + 2px `--graphite` inner ring. No dark mode in v1.
Every colour has one name. The old aliases (`--ink`, `--neel`, `--haldi`, …) are gone; do not bring them back.

## 3. Typography

| Role | Font | Files |
|---|---|---|
| Display, numerals | **Noto Serif Bengali** 700 | `public/fonts/noto-serif-bengali-{bengali,latin}-700.woff2` |
| Text, UI | **Anek Bangla** 400 + 600 | `public/fonts/anek-bangla-{bengali,latin}-{400,600}.woff2` |

Built by `scripts/build-fonts.py` (Bengali files keep only the Indic shaping features; Latin and Bengali are separate
`unicode-range` files). Bengali: line-height 1.75, measure 52ch, never italic, never letter-spaced.

One job per step. Components use these and nothing else (tree labels are the one exception, sized to the drawing).

| Step | Job | EN size |
|---|---|---|
| `--step-7` | wordmark over the dawn, home only | 62–152px |
| `--step-6` | display: page titles, home headlines | 38–64px |
| `--step-5` | statement: scene headings, closing invitations | 30–42px |
| `--step-4` | section headings | 26–34px |
| `--step-3` | item headings: a role, a person, a school | 22–26px |
| `--step-2` | lead paragraphs | 21–23px |
| `--step-1` | body | 19px (BN 20px) |
| `--step-0` | interface: navigation, buttons, forms, side notes | 17px |
| `--step--1` | labels; the smallest size on the site | 15px (BN 16px) |

## 4. Layout, space and shape

- **One layout.** `<Split>`: heading in columns 1–4, words in 5–12, on every page. Below 64rem it stacks. Exceptions: a
  form sits beside its words half and half; illustrated scenes use the full width.
- **One rhythm.** `--section-gap` above and below every section; two plain sections in a row share one gap.
- **Lists are ruled, not boxed.** `.ruled` puts a hairline between items. No cards.
- **Three grounds.** White, `--tint` (`.band`, at most one per page), and the scenes. Scenes meet the page at a hill line
  (`--hill-h`), never a straight border.
- **Radius.** `--radius-1` on fields, `--radius-panel` on the form panel and chat window, pills on buttons and chips.
- **Breakpoints.** 40rem (two columns of short items), 64rem (the Split). Scenes also adjust at 56rem and 30rem.

## 5. Motion

- CSS only. Load (sun rises), ambient loops (river, palms, wheel, loom, kites, fireflies) and scroll-driven
  (`animation-timeline: view()`, inside `@supports`). `src/scripts/pa-motion.ts` only pauses and rests scenes.
- Movement must mean something: light reaching words, a tree growing, a stitch being sewn. No fade-up on ordinary
  content, no parallax for its own sake, no scroll-jacking.
- Every scene is complete with motion off, without scroll-timeline support, and without JavaScript.
- Every illustrated section carries `data-scene`; a pause button sits in the hero and the footer (WCAG 2.2.2).

## 6. Components

**Ways on.** `ActionLink` is the only call to action: `primary` (one per view), `secondary`, `text` (underlined, arrow).
Every page ends in `Dusk` with at most two ways on, chosen in `src/lib/ways.ts`: the page to read next, and how to help.
Pages with a form end at the footer. The footer lists every page once in three groups (`FOOTER_GROUPS`).

**Content.** `Split`, `Prose`, `Marginalia`, `PrincipleList`, `OpenQuestion`, `ModelCard`, `PersonRow`, `FormHandoff`,
drawn from the YAML by `SectionRenderer`.

**Scenes** in `src/components/dawn/`: `DawnHero`, `DreamTree` (home, What we believe), `Courtyard` (home, The school),
`LearningPath` and `Kites` (The school), `RoadNow` (short on home, full on The road ahead), `Dusk`, `PageSky`, `Fireflies`,
`MotionToggle`, `scene.ts` (seeded drawing helpers).

Brand mark: dawn rings in a circle. Lamp (প্রদীপ): Jonaki and the 404. `/system` shows the content components.

## 7. Voice and tone

Unchanged: plain, warm, first person plural, short sentences, say what we don't know, no charity gaze, Bengali in natural
চলিত ভাষা. No new facts or claims are written for the redesign; all words come from `src/content/pages/` and `src/i18n/ui.ts`.

## 8. References

See `docs/references.md`.
