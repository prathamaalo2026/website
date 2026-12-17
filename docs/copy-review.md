# Stop-slop copy review — suggestions only

A `stop-slop` pass over the English page copy (all from `docs/content.md`, as the rules require). **Nothing in this
list has been applied**: these are the team's words, and Saswata approves changes. Each item names the file and
the line/paragraph so the team can accept or decline individually. Bengali copy was not touched.

The banned-cliché list from `AGENTS.md` (transform, empower, unlock, journey, holistic, "join the movement",
"nurture the leaders of tomorrow", rhetorical triplets, charity gaze) is already clean apart from the word
"nurture" noted below. No fake stats, testimonials or placeholders were found.

## Worth considering

| # | Where | Current | Suggestion | Why |
|---|---|---|---|---|
| 1 | `home.yaml` — "Where we are" | "We are at the very beginning — finding our people." | "We are at the very beginning, finding our people." or split into two sentences. | Em dash (stop-slop: no em dashes). |
| 2 | `home.yaml` — "Where we are" | "The school itself is about five years away." | Keep. | Plain and honest. No change suggested. |
| 3 | `philosophy.yaml` — "Our story" ¶1 | "Not because they lacked talent, but because they lacked opportunities, guidance, encouragement, or simply a place where they felt seen and supported." | "They lacked opportunities, guidance, encouragement, and a place where they felt seen and supported." | Binary "not X but Y" contrast; "felt seen" is a little therapy-speak. Keeps the meaning and the four plain nouns. |
| 4 | `philosophy.yaml` — "Our story" ¶1 | "bright, curious and hardworking people" | Keep, or trim to "bright, curious people". | "hardworking" is doing little work; optional. |
| 5 | `philosophy.yaml` — "Our story" ¶3 | "Our dream is simple. We want to find out…" | "We want to find out what a meaningful learning community could look like in rural and remote Bengal: one that is rooted in local realities, welcomes different kinds of talent, and helps people discover confidence in themselves." | "Our dream is simple" is throat-clearing before the point. Cut it. |
| 6 | `philosophy.yaml` — "What we believe" | "where communities nurture talent" | "where communities help people grow their talents" or "where people's talents are noticed and encouraged". | "nurture" is on the edge of the banned list and vague; name who does what. |
| 7 | `philosophy.yaml` — "What we believe" | "rather than merely fit into paths decided for them" | "rather than fit into paths others have decided for them" | "merely" is an adverb doing nothing. |
| 8 | `philosophy.yaml` — 10 norms, "Collaboration over competition" | Title present, text empty (`""`). | Write one plain line here (team copy), e.g. "we share what we learn instead of guarding it." | The other nine norms have a gloss; this one is blank on the page. Needs team wording, not invented. |
| 9 | `philosophy.yaml` — closing | "Be curious. Be kind. Take initiative. Share what you learn. Leave things better than you found them." | Keep as is, or drop one of the five imperatives so it reads less like a slogan. | Five short imperatives in a row is a little poster-like, but these are the team's words. Low priority. |
| 10 | `find-a-place.yaml` — "What happens next" | "We can't promise anything yet — we're still a group of volunteers." | "We can't promise anything yet. We're still a group of volunteers." | Em dash. |
| 11 | `learning-from.yaml` — Pathshala TODO | The `TODO(team)` note itself has an em dash. | Leave; it is a dev-only note. | Not production copy. |
| 12 | `roadmap.yaml` — guiding line | "We are not trying to build something quickly. We are trying to build something that lasts." | "We are trying to build something that lasts, not something quick." or keep. | The "not X / X" mirror is a pull-quote shape (stop-slop: cut quotables). It is effective though; team's call. |
| 13 | `the-school.yaml` — "Hands first" | "A practical path is not a lesser path." | "A practical path deserves the same respect as an academic one." | "not a lesser path" is a punchy one-liner; the rewrite says the same thing plainly. |
| 14 | `the-school.yaml` — "Rooted in local life" | "not as decoration but as knowledge" | "as knowledge, not decoration" or "because they are knowledge, not decoration". | Binary contrast; short list, team's words. Low priority. |
| 15 | `the-school.yaml` — sections | Six em dashes across the page (living together, hands first, rooted in local life). | Convert the two or three that interrupt a sentence to commas, colons or full stops. | Stop-slop: remove em dashes. Keep any that the team likes for voice. |
| 16 | `privacy.yaml` | "When you talk to Jonaki, your message is sent to Groq (the company that runs the AI model) to produce a reply." | Keep. | Specific and honest. |
| 17 | `join.yaml` — roles | Lower-case sentence fragments ("we need someone who understands…", "tell us what works in real classrooms.") | Keep. | They read like speech, not marketing copy. |

## Checked and clean

- No banned words from `AGENTS.md` (transform, empower, unlock, journey, holistic, "join the movement", "nurture
  the leaders of tomorrow") except "nurture" in item 6.
- No fake numbers, counters, testimonials, stock-photo captions or "coming soon".
- No charity gaze ("the poor", "helpless", "uplift", "give them a voice") in English copy.
- No triplets used as rhetorical rhythm; the triples that exist ("learning, work, culture, nature and community",
  "cooking, keeping accounts, looking after the garden and the buildings") are concrete lists.
- Honest uncertainty is already the site's voice ("We don't have a master plan", "What we don't know yet").

## Notes for the bilingual read

- These suggestions change English only. If the team accepts any, the Bengali in `docs/content.md` may already say
  it differently — check both before editing `src/content/pages/{en,bn}/` and run `npm run check:parity` and
  `npm run build` (which rebuilds Jonaki's KB).
- Every change to copy also changes the knowledge base; re-run `npm test` and, once a key is available, `npm run eval`.
