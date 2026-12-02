# A2 Transformations Lesson (`/apps/beta/a2-transformations-lesson`)

Guided partner lesson that prepares students for the Algebra 2 Unit 1B transformations test (every skill except Q18, systems). Shown in the A2 Transformation Sequence group after the A2 Transformation Explorer. The Explorer is unchanged.

## Sections and access codes
- Section 1, **k** (vertical translations), is built. Section 2, **h** (horizontal translations, sign emphasis, writing g from a non-parent f), and Section 3, **a** (a ±1 toggle first, then a slider starting at 1 and −1), come next. There is no b section; b is not on the test.
- Access code = section letter + the sum of the letter values of the first and last name (A = 1 … Z = 26), e.g. Ava Lee → `H-46`. Codes are computed locally, never stored or sent. Typing a different name spelling gives a different code; the name on the paper report explains a mismatch.
- The checkpoint is the shared CompletionFlow. The next code appears only after the student saves or downloads the completion record (new optional `onImageSaved` / `onSaved` props on CompletionFlow / ScoreImageActions; other widgets are unaffected).

## Section 1 flow
1. Get ready: Transformations Guide out; partner names (local only).
2. Graph the parent (absolute value or quadratic, random per student) by tapping at least 5 lattice points: the origin plus two on each side.
3. Record it in Box 1.
4. The equations: reveal parent (blue), model (g brown-red, k green), your values and equation, with the green k slider and tappable matching points.
5. Your questions: one +k and one −k question. Both must be right on the first try; otherwise a splash screen and a fresh set.
6. Draw g: paper steps one at a time.
7. Speed round: two untimed warm-ups (family, then equation), then 60 seconds. Each graph asks for the family, then the equation; choices grow 2 → 3 → 4. 1 point per correct answer; best streak tracked. Play again replaces the score.
8. Conclusions: six flip cards with Back/Next (rule meaning, f(x) − 6, x − 5, constant f = 1 → g = c, writing g up from f(x) = mx + b, constant family).
9. Summary, then the checkpoint.

Score per section: 6 points for the guided steps plus up to 4 from the speed round (1 per 4 speed points), out of 10.

## Anonymous leaderboard (SOPPA)
- Stored in the Card Clash Firebase Realtime Database (`card-clash-ccb27`), path `a2LessonBoard/{id}`, with anonymous sign-in, the same way Card Clash connects.
- Each entry holds only: random badge color and icon, class hour, section, points, best streak, live/done status and timestamps. No names, answers or reflections are sent.
- Board page `/apps/beta/a2-transformations-lesson/board` opens in a new window from the welcome card. Live rows are green, finished rows red and stay 20 minutes; all-time points and streak lists below. Hour filter.
- Rules: `docs/apcalc-survey.rules.json` is the combined file deployed to that database (Card Clash rounds + class surveys + `a2LessonBoard`). Publish that whole file in the Firebase console; do not publish `public/cardclash/database.rules.json` alone (it would remove the survey rules). Until the rules are published, saves fail and the round shows "The leaderboard is offline. Your score still counts here."

## Transformations Guide
`scripts/create-a2-transformations-guide.py` generates `public/materials/algebra-2/a2-transformations-lesson/transformations-guide.pdf` (cover with color key, k/h/a summary and code lines; two Section 1 pages). Allowlisted in content-sources.json. Section 2 and 3 pages are added when those sections are built.

## Language
`BilingualWidget spanishFirst`. Strings and numbered patterns are in `src/lib/a2-lesson-spanish.ts`, loaded by `beta-spanish.ts`. The board page is English only (projector display).

## Not yet done
- Sections 2 (h) and 3 (a), with guide pages.
- No MathBoard native bridge or snapshot yet.
