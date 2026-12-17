# Pratham Aalo Design System — "Dawn on mud walls"

A design system where **every decision traces back to something the group believes**. If a token or component can't
name the principle it serves, it doesn't belong here.

## 1. Principles → design rules

The principles are the team's own, from *Identity & Compass → Culture & Norms* and *What we believe*.

| Principle (team's words) | What it means for the design | Concrete rules |
|---|---|---|
| **"Nobody should feel invisible."** | The site must work for the people we hope to reach and the people who will help — on cheap phones, slow data, in Bengali. | Body text ≥ 18px EN / 19px BN · contrast ≥ 7:1 for body · ≤ 300 KB first load · works with JS off (except Jonaki) · Bengali has the same size, weight and care as English |
| **Rooted in the realities of Bengal** | Colours, textures and shapes come from real Bengal materials, not from a UI kit. | Palette sampled from red-oxide floors, indigo, turmeric, alpana, soot · motifs: alpana border, gamchha check, oil lamp · type reminiscent of old letterpress primers |
| **Learning by doing** | It should feel hand-made — drawn, printed, assembled — not generated. | Hand-drawn SVG motifs with slightly uneven lines · flat colour, no gradients · visible "stitches" (dashed rules) between sections |
| **Progress over perfection** | Show where we really are, including gaps. | `<RoadPhases>` always shows "we are here" · `<OpenQuestion>` blocks for undecided things · footer "last updated" date |
| **Openness and transparency** | Decisions and doubts are visible. | `<DecisionList>` (decided / still deciding) on the roadmap · no hidden pricing, no vague "coming soon" |
| **Curiosity over certainty** | Invite questions. | Jonaki, the question-answering lamp · headings phrased as questions where natural ("Who is it for?") |
| **People before positions** | People are named by what they do, not by title or rank. | `<PersonRow>`: name, city, what they do. No "Founder/CEO" labels, no hierarchy order (alphabetical) |
| **Collaboration over competition** | No vanity metrics. | No counters, no "10,000+ lives touched", no logos wall |
| **Space to fail and grow** | Calm, forgiving interface. | Friendly 404 and error states · Jonaki says "I don't know" plainly |
| **Calm** (Saswata's brief for Jonaki and the site) | One quiet moment of motion, nothing else moves. | The sunrise on the home hero (once, 1.2 s). Everything else is still. `prefers-reduced-motion` → no motion at all |

## 2. Colour

Sampled from objects, not from a framework. The page itself is **white** — the rice-paste white of alpana — so text
stays sharp and anything printed uses no background ink.

| Token | Hex | Sampled from | Use | Contrast on white |
|---|---|---|---|---|
| `--ink` | `#1F1A17` | lamp soot / kajal | body text, headings | 17.2:1 |
| `--ink-soft` | `#4A413B` | old ink on newsprint | secondary text, captions | 9.9:1 |
| `--alpana` | `#FFFFFF` | rice-paste alpana | page background | — |
| `--red-oxide` | `#7A2E22` | polished red-oxide (লাল মেঝে) floors | primary buttons, key links, the toggle | 9.4:1 |
| `--neel` | `#24346A` | Bengal indigo (নীল) | headings accents, pre-dawn sky, footer background | 11.8:1 |
| `--haldi` | `#E3A224` | turmeric (হলুদ) | sun disc, highlights, focus ring fill — **never as text on white** | 2.2:1 ✗ text |
| `--haldi-deep` | `#8A5A00` | dried turmeric root | small labels needing warmth | 5.9:1 (large/UI only) |
| `--mati` | `#F3E9DD` | sun-dried mud wall | section bands only (never the page bg) — `/* unslop-ignore: mud-wall band, sampled, not a default cream */` | — |
| `--moss` | `#3F5F2E` | pond-side kolmi leaves | "decided" status, success | 7.3:1 |
| `--dawn-1` | `#F7D9A8` | first light | sunrise illustration only | — |
| `--dawn-2` | `#F0A65E` | sun at the horizon | sunrise illustration only | — |
| `--line` | `#D9CFC4` | chalk on slate (inverted) | hairlines, dashed "stitch" rules | decorative |

Pairings that pass AA for text: white on `--red-oxide` (9.4:1), white on `--neel` (11.8:1), `--ink` on `--haldi`
(7.8:1), `--ink` on `--dawn-1` (12.7:1).

Focus ring: 3px `--haldi` outline + 2px `--ink` inner outline (visible on every background).

No dark mode in v1 (keeps scope small; the footer is already indigo).

## 3. Typography

| Role | Font | Why |
|---|---|---|
| Display / headings | **Tiro Bangla** (Bengali + Latin, regular + italic) | A classic printed-Bengali model — the feel of the primers many of us learned to read from. One family carries both scripts, so EN and BN headings match. |
| Text / UI | **Hind Siliguri** (Bengali + Latin, 5 weights) | Open, even Bengali letters built for screens; named after a town in West Bengal. Also covers Latin, so both languages share one text face. |

Self-host via Fontsource. Load only weights 400 + 600 of Hind Siliguri and 400 of Tiro Bangla. Use `unicode-range`
so English pages don't download Bengali glyphs and vice versa. `font-display: swap`.

Scale (fluid, `clamp()`), base 18px EN / 19px BN:

| Token | EN | BN | Use |
|---|---|---|---|
| `--step-5` | clamp(2.6rem, 6vw, 4.2rem) | +6% | Home hero name only |
| `--step-4` | clamp(2rem, 4vw, 3rem) | +6% | Page titles |
| `--step-3` | 1.75rem | 1.85rem | Section heads |
| `--step-2` | 1.35rem | 1.45rem | Sub heads, lead paragraph |
| `--step-1` | 1.125rem | 1.2rem | Body (18 / 19px) |
| `--step-0` | 1rem | 1.05rem | UI, captions |

Line-height: headings 1.2 EN / 1.35 BN; body 1.6 EN / 1.75 BN. Measure: 62ch EN, 52ch BN.

```css
:lang(bn) { --leading-body: 1.75; --measure: 52ch; font-feature-settings: normal; }
:lang(bn) em, :lang(bn) i { font-style: normal; font-weight: 600; } /* never italicise Bengali */
```

The wordmark: **প্রথম আলো** set in Tiro Bangla, with "Pratham Aalo · Dawn" beneath in Hind Siliguri 600, tracked
+2% (Latin only). Both scripts appear in the wordmark on every page, in both languages.

## 4. Space, shape, texture

- Spacing scale (rem): 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8. Tokens `--space-1` … `--space-10`.
- Radius: `--radius-0: 0` (default — printed paper has square corners), `--radius-1: 4px` (inputs, buttons),
  `--radius-round: 50%` (only the sun and lamp). No pills.
- Borders: 1.5px solid `--ink` on buttons (letterpress feel); 1px dashed `--line` "stitch" rules between sections.
- Shadow: none. Depth comes from colour bands and borders.
- Layout: 12-column grid, content usually sits in columns 2–8 (left-weighted, like a primer page), with marginalia
  (small notes, Bengali glosses) in columns 9–11. On mobile it is one column, marginalia move under the paragraph.

## 5. Motifs (hand-drawn SVG, in `src/assets/motifs/`)

1. **Sunrise bands** — flat horizontal bands `--neel` → `--dawn-1` → `--dawn-2` with a `--haldi` half-disc. Home hero
   only. The disc rises 24px over 1.2s on first load. No CSS gradient — separate shapes.
2. **Alpana border** — a single-line rice-paste pattern (lotus petals + dots) used as a top border on the home page
   and the 404. Drawn as one stroked path, `--ink` at 20% or `--alpana` on indigo.
3. **Gamchha check rule** — a thin red-oxide/white check strip used as the divider above the footer.
4. **Lamp (প্রদীপ)** — a small clay lamp with a flame. Favicon, Jonaki's avatar, the 404 illustration.
5. **Path dots** — a dotted footpath line that connects the four phases on `/roadmap`.

Draw them with slightly uneven strokes (vary width 1.5–2.2px along the path). Keep each under 4 KB.

No photos in v1. When photos arrive (school visits, landscapes — no children's faces without written consent),
show them with a 1.5px `--ink` border, square corners, and a caption with place and month.

## 6. Components (Astro, in `src/components/`)

| Component | Purpose | Notes |
|---|---|---|
| `SiteHeader` | wordmark, nav (≤5), `LangToggle` | sticky only on desktop; on mobile a simple menu button + full-screen list |
| `LangToggle` | link to the same page in the other language | shows "বাংলা" or "English"; `hreflang` + `lang` on the link |
| `SiteFooter` | indigo band: email, nav, "last updated", gamchha rule above | |
| `Hero` | home only: sunrise motif, wordmark, one-line vision, `RoadPhases` mini | not centred: text left, sun right |
| `Door` | one of three big entry links on home (Philosophy / Join / Find a place) | different shapes per door (a page, a hand, a house outline) — they must not look like three identical cards |
| `Prose` | long-form text wrapper with measure and marginalia support | |
| `Marginalia` | small side note, e.g. a Bengali gloss or a source | moves below paragraph on mobile |
| `PrincipleList` | numbered list for the 10 norms, Bengali numerals on BN pages | |
| `RoadPhases` | the 4 phases, path-dots between them, "we are here" lamp on Phase 1 | `full` and `mini` variants |
| `DecisionList` | two columns: Decided ✓ (moss) / Still deciding (haldi-deep) | text labels, not colour alone |
| `OpenQuestion` | honest "we don't know yet" block with the question and who to talk to | |
| `ModelCard` | one inspiration (SECMOL etc.): what they do, what we'd borrow, what we wouldn't, source link | no logos |
| `PersonRow` | name, city, what they do | alphabetical, no titles, no photos required |
| `ActionLink` | primary/secondary buttons | red-oxide fill or ink outline, 44px min height, radius 4px |
| `FormHandoff` | explains what the Google Form asks and what happens next, then the button | sets expectations before leaving the site |
| `JonakiLauncher` / `JonakiPanel` | chat widget | see chatbot spec |

Each component's entry on `/system` shows: EN + BN rendering, the principle it serves, do/don't notes.

## 7. Voice and tone (copy rules)

- Plain, warm, first person plural ("we"), short sentences. Write like a letter to a friend who teaches.
- Say what we don't know. "We haven't chosen a place yet" beats "Location: TBA".
- Concrete over abstract: "children who learn in Bengali at home but face English exams" beats "underserved learners".
- No charity gaze. Never "the poor", "helpless", "uplift", "give them a voice". Children and families are people
  with their own knowledge.
- Bengali copy is written in natural চলিত ভাষা (standard colloquial), not a literal translation of the English.
  It can say things differently if it says them better.

## 8. References

See `docs/references.md` — galleries to browse (from the awesome-websites / awesome-inspiration lists), with
what to look at and what to ignore.
