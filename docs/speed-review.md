# Speed Review (beta) · December 11, 2026

Teacher request: a second 60-second speed round like the A2 Transformation Sprint, reviewing every Unit 1B test question type
**except systems of equations**: parent functions, transformations with b = 1 (never shown) and writing a transformation of a given
function. Every question is multiple choice. Route `/apps/beta/a2-speed-review`, listed in the A2 Transformation Sequence after the Sprint.

## Questions (`src/lib/speed-review.ts`)

Rounds cycle shuffled blocks of 12, so every type appears every 12 questions:

| Kind | Source | Test items |
|---|---|---|
| Family from an equation | `reviewQuestion('equationFamily')` | 6, 13 |
| Family from a graph | `reviewQuestion('graphFamily')` | |
| Parent functions (pick the graph / evaluate) | `parentsQuestion` | 2a, 7a, 9a parents |
| Transformations from a graph (×2) | `a2SingleQuestion` 70 %, `a2DoubleQuestion` 30 % | “here is a graph, describe the translation” |
| Stretch, shrink or reflection | `stretchQuestion` | 2b, 7b, 9b |
| Graph of a stretch or shrink | new `stretchPickQuestion`: four small graphs of g = a·f (solid) with the dashed parent; a, 1/a, −a, another | 2a, 7a, 9a |
| Transformations from an equation | `movesQuestion` with 1–2 moves | |
| Constant and linear translations | new `simpleShiftQuestion` | 1, 14 |
| Write g(x) (×3) | new `writeGQuestion` | 3, 4, 5, 8, 11, 12 |

- **Constant parent is f(x) = 1**, so g(x) = −3 is 4 units down (the trap answer “3 down” is offered). For a line y = x + c the answer is the
  vertical move and the *equivalent* horizontal move is never offered as a wrong answer (x − 5 is also 5 right). Note: Unit 1B test item 1
  offers “Horizontal translation 5 units right” as choice D, which is also a correct description of g(x) = x − 5.
- **Write g:** f is linear (shown simplified, mx + b), a|x − h| + k or a(x − h)² + k. Moves use the test's wording: translation n units
  left/right/up/down, reflection in the x- or y-axis, vertical stretch by 2–5 or shrink by 1/2, 1/3, 1/4. Answers are simplified/distributed
  (shrink of |x − 4| + 1 by 1/3 → (1/3)|x − 4| + 1/3). Distractors: opposite direction, the other axis, forgetting to multiply/negate k,
  the reciprocal factor. Choices are checked by evaluation: none equals f or the answer. Fractions up to twelfths print as \tfrac.
- Graph-move questions are trimmed to 4 choices (answer kept).

## Pause rule

Pause stops the clock and keeps the current question (and its revealed answer and “Why”) on screen for discussion; answers are locked
until Resume. Students may pause and resume any number of times. **Any pause makes a go-word round unranked:** it keeps posting as a live
row while it is played (refreshed every 45 s while paused so it doesn't go stale), and when the round ends its row is **removed** from
`a2LessonBoard`. If deletion is refused, the row is overwritten with 0 points and a finish time already past the 20-minute display window.
The done screen, completion record and “Best leaderboard round” exclude paused rounds. Practice rounds can also be paused.

## Go word and leaderboard

- Go word **widget 6. Speed Review** on `/apps/beta/a2-go-word` (and the board's Go word panel); the MathBoard snapshot accepts widget 6.
- Leaderboard section **`v`** (label “Speed Review”), Widget filter **6. Speed Review**, same anonymous badge reservation.
- **Deployed December 11, 2026** from the teacher's Mac with the Firebase CLI (`npx firebase-tools`, logged in; plain `firebase` is not on PATH). Live rules were checked against main first and matched. Formerly: the teacher must republish `docs/apcalc-survey.rules.json` in the Firebase console (card-clash-ccb27 Realtime Database → Rules). It now
  accepts section `v` and lets a student delete only their own board row. Until then Speed Review posts fail quietly (the widget says the
  leaderboard is offline; the score still counts locally) and paused rows cannot be deleted.

## Other

SkillWelcome entry, information **i**, CompletionFlow with both reflections, English / Español with tap-to-English
(`src/lib/speed-review-spanish.ts`). Names never leave the device; nothing is saved between visits. No MathBoard bridge.
Shared change: `.a2r-choices button>span:not(.math-inline)` (a2-rigid.css) so the choice-letter style no longer hits typeset math.
Tests: `scripts/test-speed-review.mjs`.
