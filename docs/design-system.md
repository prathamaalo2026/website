# Pratham Aalo Design System — "Primer & slate"

The site is a lesson sheet from a Bengali school primer (বর্ণপরিচয়) and an exercise book. The page is paper; the dark
bands are the classroom blackboard. Every decision traces back to something the group believes. If a token or component
can't name the principle it serves, it doesn't belong here.

Unslop UI build-mode decisions (stated, not defaulted):
- **Reference:** a Bengali primer crossed with an exercise book. Web references for page rhythm: Minimal Gallery, curated.design (ignore their motion).
- **Colour:** objects from a school bag and classroom (below). Not cream, not sage, not purple.
- **Type:** Noto Serif Bengali (display) + Anek Bangla (text). Both cover Bengali and Latin.
- **Layout intent:** structure follows the three jobs (philosophy, recruit, find a place), not a hero plus three cards.

## 1. Principles → design rules

| Principle (team's words) | Rule |
|---|---|
| Nobody should feel invisible | Body ≥ 18px EN / 19px BN · contrast ≥ 7:1 · ≤ 300 KB first load · works with JS off (except Jonaki) · Bengali has the same size and care |
| Rooted in the realities of Bengal | The first objects a Bengali child learns from: primer, exercise book, blackboard. The first letter of আলো (আ) is the main graphic |
| Learning by doing | Ruled lines, a red margin line, numbered lessons: pages that look worked, not templated |
| Progress over perfection | Phases are numbered lessons with a red "we are here" tick; `<OpenQuestion>` blocks; footer "last updated" |
| Openness and transparency | `<DecisionList>` (decided / still deciding); no hidden pricing, no vague "coming soon" |
| Curiosity over certainty | Jonaki; headings phrased as questions where natural |
| People before positions | `<PersonRow>`: name, city, what they do. No titles, alphabetical |
| Collaboration over competition | No counters, no logo walls |
| Space to fail and grow | Friendly 404 and error states; Jonaki says "I don't know" plainly |
| Calm | Nothing moves. Hover states are colour changes. |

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
| `--tick-green` | `#265C35` | teacher's tick | "decided" status | 7.9:1 |

Red is the only action colour. Focus ring: 3px `--chalk-yellow` outline + 2px `--graphite` inner ring. No dark mode in v1.
Old token names (`--ink`, `--red-oxide`, `--neel`, `--haldi`, `--mati`, …) remain as aliases in `tokens.css` for
components not yet rebuilt; remove them as each is rebuilt.

## 3. Typography

| Role | Font | Files |
|---|---|---|
| Display, numerals | **Noto Serif Bengali** 700 | `public/fonts/noto-serif-bengali-{bengali,latin}-700.woff2` |
| Text, UI | **Anek Bangla** 400 + 600 | `public/fonts/anek-bangla-{bengali,latin}-{400,600}.woff2` |

Built by `scripts/build-fonts.py` (Bengali files keep only the Indic shaping features; Latin and Bengali are separate
`unicode-range` files). Scale tokens `--step-5` … `--step--1` (+ `--step-6` reserved for the giant letter). Bengali:
body 19px+, line-height 1.75, measure 52ch, never italic, never letter-spaced.

## 4. Space, shape, texture

- Spacing `--space-1` … `--space-10`. Radius: `0` default, `2px` inputs and buttons, `50%` lamp and dots only. No pills.
- Rules: 1px `--rule` between lessons; 2px `--graphite` above the three ways in; dashed `--chalk-soft` between notes on the board.
- No shadows, no gradients (the `.ruled` utility uses hard-stop lines, marked `unslop-ignore`).
- `.sheet-line`: a 2px `--red-line` margin line inside a `.container`; lesson numerals sit in the margin at ≥ 56rem.

## 5. Motifs

1. **Brand mark** — ruled page, red margin line, yellow sun on the lower rule. Header, footer, favicon, touch icon.
2. **The primer letter (আ)** — huge, on a blue rule. Home hero only.
3. **Ruled paper** and **margin line** — textures.
4. **Blackboard band** — field notes and footer only.
5. **Lamp (প্রদীপ)** — Jonaki's avatar and the 404.

## 6. Components

Rebuilt for this direction (`src/components/primer/`): `PrimerHero`, `Lessons`, `HandsStairs`, `ThreeWays`, `BoardNotes`,
plus `SiteHeader`, `SiteFooter`, `BrandMark`, buttons (`.btn`). Still on the previous design and restyled only through
token aliases (rebuild at rollout): `SectionRenderer` and its children (`RoadPhases`, `DecisionList`, `OpenQuestion`,
`ModelCard`, `PersonRow`, `FormHandoff`, `PrincipleList`, `Door`), `JonakiInvite`, `Jonaki`.

`/system` shows each with principle, do/don't, EN and BN.

## 7. Voice and tone

Unchanged: plain, warm, first person plural, short sentences, say what we don't know, no charity gaze, Bengali in natural
চলিত ভাষা. No new copy is written for the redesign; all words come from `src/content/pages/` and `src/i18n/ui.ts`.

## 8. References

See `docs/references.md`.
