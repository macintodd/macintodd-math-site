# A2 Transformations Lesson (`/apps/beta/a2-transformations-lesson`)

Guided partner lesson that prepares students for the Algebra 2 Unit 1B transformations test (every skill except Q18, systems). It is listed in the A2 Transformation Sequence group after the A2 Transformation Explorer, which is unchanged.

Code: `src/lib/a2-lesson.ts` (all math, questions, paper steps), `src/app/apps/beta/a2-transformations-lesson/` (`Lesson.tsx`, `SpeedRound.tsx`, `PlotGraph.tsx`, `board/`), `src/lib/a2-lesson-board.ts` (leaderboard), `src/lib/a2-lesson-spanish.ts` (Spanish). Test: `node --experimental-strip-types scripts/test-a2-lesson.mjs`.

## Sections and access codes
| Section | Variable | Model | Control |
|---|---|---|---|
| 1. Vertical Translations | k (green) | g(x) = f(x) + k | slider −6…6 |
| 2. Horizontal Translations | h (purple) | g(x) = f(x − h) | slider −6…6 |
| 3. Reflections, Stretches and Shrinks | a (gold) | g(x) = a · f(x) | a = 1 / a = −1 toggle, then slider −4, −3, −2, −1, −1/2, 1/2, 1, 2, 3, 4 |

- No b section (not on the test). Section 3 covers only reflection in the x-axis and vertical stretch/shrink.
- Access code = section letter + letter sum of first and last name (A = 1 … Z = 26), e.g. Ava Lee → `H-46`, `A-46`. Computed locally, never stored or sent. A different name spelling gives a different code; the name on the paper record explains a mismatch.
- Checkpoint = shared CompletionFlow. The record image shows a large green headline `N. Section name` and `Section N+1 access code: X-##` under the skill (opt-in `headline` prop), plus the code in the stats. After the student saves or downloads the record, the screen shows the code and a **Start Section N+1** button. Section 3 has no next code.

## Flow of every section
1. Get ready (guide open to the section; names at the top).
2. Graph the parent (absolute value or quadratic, random each section) by tapping at least 5 lattice points.
3. Record it in Box 1 (equation on its own line so it never wraps).
4. The equations: reveal Parent, Model, Your values + Equation. Colors: f and the parent rule blue, g brown-red, the variable in its color, = and operation signs black. The h section shows sign emphasis: h = −2 appears as f(x − (−2)), then (x + 2).
5. Your questions: a pair, both right on the first try or a splash screen and a fresh set. k/h: one positive, one negative. a: Question 1 is a = −1 with the toggle; Question 2 is 2, 3 or 1/2 with the slider.
6. Draw g: six paper steps, one at a time. The graph shows Question 1's value for steps 1–3 and Question 2's for 4–6.
7. Speed round: two untimed warm-ups (family, then equation), then 60 seconds. Choices grow 2 → 3 → 4. Sections 2 and 3 mix in earlier variables (about one graph in three) as review. 1 point per correct answer; best streak tracked; Play again replaces the score.
8. Conclusions: six cards with Back/Next, test-style but with different numbers from the test. After finishing they can only be reviewed (no new set).
9. Summary, then the checkpoint.

Every **Next** that follows a paper task opens a centered checklist of what should be on the guide at that point (Next / Cancel; ticking is optional). Paper tasks are shown in a bold "On your guide" banner.

Score per section: 6 points for the guided steps + up to 4 from the speed round (1 per 4 speed points), out of 10.

## Graph and slider behavior
- `ExplorerGraph` has an opt-in `lag` prop (used only here): tapped points move first and the drawn curve eases to the new values about 0.14 s later. The Explorer widget does not pass `lag`, so it is unchanged.
- The sliders are a custom pointer-captured control (`LessonSlider`), not `<input type=range>`: drag anywhere on the track, arrow keys/Home/End step, `touch-action: none`. This replaced the native range input, which stopped dragging on an iPad at the first question (teacher report). Label `k = 2` is centered at the top of the control, with the letter and number in the variable's color and = in black. Handles are darker and larger.

## Anonymous leaderboard (SOPPA)
- Card Clash Firebase Realtime Database (`card-clash-ccb27`), path `a2LessonBoard/{id}`, anonymous sign-in. Each entry: random badge color and icon, class hour, section (k/h/a), points, best streak, live/done status and times. No names, answers or reflections.
- Board page `/apps/beta/a2-transformations-lesson/board` (linked from the welcome card, opens a new window): live rows green, finished rows red for 20 minutes, all-time points and streak lists, hour filter. Rows show the section.
- Rules live in `docs/apcalc-survey.rules.json`, the combined file deployed to that database. The teacher published them and confirmed scores reach the board (December 2, 2026).

## Transformations Guide
`scripts/create-a2-transformations-guide.py` → `public/materials/algebra-2/a2-transformations-lesson/transformations-guide.pdf` (7 pages: cover with summary boxes and code lines, then two pages per section). It is printed in black and white: letters may be colored, but the guide never refers to color. Notation-practice numbers deliberately differ from the test's. Allowlisted in content-sources.json (update `publishedSha256`/`publishedPages` after regenerating; keep `ensure_ascii` escaping when editing the JSON with Python).

## Language
`BilingualWidget spanishFirst`. Strings and numbered patterns: `src/lib/a2-lesson-spanish.ts`. A browser crawl of all three sections found no untranslated text (only names and the bilingual bar). Pop-ups put `role="dialog" aria-modal` on the card, not the overlay, so the shared language buttons render inside the card. The board page is English only (projector display).

## Not done / ideas
- No MathBoard native bridge or snapshot.
- Not tested on a physical iPad (cloud session); drag was tested with emulated mouse and touch events.
