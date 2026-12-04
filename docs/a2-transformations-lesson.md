# A2 Transformations Lesson (four widgets)

Guided partner lessons that prepare students for the Algebra 2 Unit 1B transformations test (every skill except Q18, systems). After classroom use on December 2, 2026, the teacher split the one three-section lesson into four widgets, added a teacher go word before the speed round, and asked for saved progress on the student's device.

| # | Widget | Route | Variable | Control | Questions |
|---|---|---|---|---|---|
| 1 | Vertical Translations | `/apps/beta/a2-vertical-translations` | k | slider −6…6 | Q1 k > 0, Q2 k < 0 |
| 2 | Horizontal Translations | `/apps/beta/a2-horizontal-translations` | h | slider −6…6 | Q1 h > 0, Q2 h < 0 (sign emphasis f(x − (−2))) |
| 3 | Reflections | `/apps/beta/a2-reflections` | a | toggle a = 1 / a = −1 | Q1 own parent; Q2 the other parent, point (x, y) → (x, −y) |
| 4 | Vertical Stretches and Shrinks | `/apps/beta/a2-vertical-stretches` | a | to-scale slider −3…3: ticks at halves outside ±1, quarters inside (shaded shrink zone), and 0 | Q1 stretch 2 or 3 (whole numbers only, teacher request; 3/2 and 5/2 appear only on the slider); Q2 shrink 1/4, 1/2 or 3/4 |

`/apps/beta/a2-transformations-lesson` is now a hub (widgets, data sheets, teacher tools). The leaderboard stays at `/apps/beta/a2-transformations-lesson/board`. The teacher go word is `/apps/beta/a2-go-word`.

Code: `src/lib/a2-lesson.ts` (sections, math, questions, conclusions, checklists), `src/app/apps/beta/a2-transformations-lesson/` (`Lesson.tsx` takes `sec`, `SpeedRound.tsx`, `PlotGraph.tsx`, `GoWordPanel.tsx`, `board/`), `src/lib/a2-go-word.ts`, `src/lib/local-progress.ts`, `src/lib/a2-lesson-board.ts`, `src/lib/a2-lesson-spanish.ts`. Test: `node --experimental-strip-types scripts/test-a2-lesson.mjs`.

## Flow of every widget (teacher feedback, December 3, 2026)
1. Welcome: names, class hour, partner. If this device has a saved session for this widget: “Welcome back … Continue / Start over”.
2. Badge greeting: “Welcome, Ava!” with the random leaderboard badge (e.g. Blue Lightning) and “Record your badge at the top of side 1 of your data sheet.”
3. Get ready (no checklist).
4. Graph f by tapping at least 5 lattice points. A correct graph shows a large “✓ Correct! You graphed f(x) = x².”
5. Record it: Box 1 parent and Box 2 model (both lines appear above). The button is **Next** without an arrow because it opens a checklist.
6. Explore: the control appears with a large pulsing direction (“Move the k slider.”) and the message “Watch the “f” notation equation and the Equation above change as you move the k slider, and watch what it does to g(x).” Questions unlock after the control moves.
7. Question 1, then Question 2. A correct first try shows a large ✓ Correct!, the explanation, and the teacher's paper instruction (“Write your k value of 6 in Question 1 on your data sheet, answer the question, and graph the parent function f(x) and the translated function g(x).”). **Next** opens a checklist; every box must be ticked, then Next goes straight to the next slide. A miss can be retried for learning, but then the student gets a new Question N (only that question is replaced; “New questions needed” is on the record).
8. Speed round: two untimed warm-ups, then the go-word gate, then 60 seconds. The correct go word starts the round immediately; Play again skips warm-ups and the gate.
9. Conclusions: the same 7 numbered questions as side 2 of the data sheet, word for word (fixed numbers; choices shuffle). The last card has Done →, so the last explanation is seen.
10. Check your sheet: one direction plus optional Side 1 / Side 2 checklists, then Finish → (the long summary of steps was removed).
11. Completion record (shared CompletionFlow) with the headline “1. Vertical Translations”, badge and stats. Saving the image clears the saved progress and offers a link to the next widget. No access codes.

Labels: Parent, Model, **“f” notation equation** (formerly Your values), Equation. The f (blue) and g (brown-red) legend on the graph is unchanged. Student directions never mention colors.

Score per widget: 6 points for the guided steps + up to 4 from the speed round (1 per 4 speed points), out of 10.

## Go word
`goWord(date, hour, widget)` picks one of 60 words from the local date, class hour and widget number, so the teacher page and each student widget agree with no server. A student's word only works for the class hour they entered and only today. The teacher page (`GoWordPanel`) has Class hour, Widget and **Reveal go word** / Hide. It uses the shared MathBoard lesson bridge (`a2-go-word` is in `lessonBridgeBootstrap`): teacher choices are published only after a teacher tap, never on load; a `mathboardDisplay=1` view is read-only and applies the teacher's state. The leaderboard page has a fold-out Go word panel as a backup. Absent or at-home students need the word from the teacher.

## Saved progress (all four widgets)
`local-progress.ts` stores one localStorage entry per widget (`macintodd.progress.<slug>`): names, hour, partner, badge, step, points, questions, answers, speed result and conclusions. Nothing is sent anywhere; cookies are never used. The save expires 7 days after it starts and is deleted when the completion record is saved or the student chooses Start over. A reload during the 60-second round returns to the speed-round step (the go word is remembered). Private browsing or blocked storage shows a warning and the lesson continues.

## Stretch slider (December 4, 2026)
Ticks are placed to scale: −3, −5/2, −2, −3/2, −1, −3/4, −1/2, −1/4, 0, 1/4, 1/2, 3/4, 1, 3/2, 2, 5/2, 3, with integer labels and a shaded zone between −1 and 1. While dragging, a moves in tenths and the graph follows directly (the curve's ease-in lag is turned off during a drag); on release it snaps to the nearest tick. Arrow keys step tick to tick. A caption names the effect (|a| between 0 and 1: shrink; greater than 1: stretch; negative adds a reflection). a = 0 shows g(x) = 0 on the x-axis with a red note explaining why a cannot be 0. Fractions print as 1/4, 3/4, 3/2, 5/2; mid-drag values as decimals.

## Graph tools (December 4, 2026)
Above the lesson graph: **Points on/off** and zoom −/+ (all four widgets; points start on in Stretches, off in the others). Zoom changes only the y-window (±10, ±20, ±30, ±50; x stays −10…10) so tall stretched points such as (3, 27) come into view without squeezing the points together. Points mode labels parent inputs x = 0…4 on f and their matching points on g (f labels right of the dot, g labels left, nudged clear of other labels, dots and axis numbers, with a leader line when moved); a shared point (0, 0) is labeled once; tapping any other point still labels it as before. Speed round and the A2 Transformation Explorer keep the original graph (no tools).

## Badges (December 4, 2026)
12 colors × 28 hand-drawn icons (flowers, animals, space, ocean, weather, gems, trees, music; card suits retired but still drawn for old entries; Bolt shows as Lightning). Artwork and chip: `BadgeMark.tsx` (pale wash, wobbly double-drawn edge, inked icon retraced). After login the widget reserves a badge nobody in that class period has: create-only path `a2LessonBadges/{local date}/{hour}/{Color-Icon}` = {uid, at}. The rules refuse a key that already exists, so two students can never hold the same badge in one period; a student who already holds one today (same browser tab session) keeps it. If the reservation cannot be made within 8 seconds (offline, or rules not yet published) the random badge is used. Records lists show the badge with the ordinal hour (Sky Tulip 2nd) and switch between This school year (from August 1) and All time.

## Anonymous leaderboard (SOPPA)
Card Clash Firebase Realtime Database (`card-clash-ccb27`), path `a2LessonBoard/{id}`, anonymous sign-in. Each entry: random badge color and icon, class hour, widget (`section` k, h, r or s), points, best streak, live/done status and times. No names, answers or reflections.

**Teacher action needed:** republish `docs/apcalc-survey.rules.json` so `section` accepts `r` and `s` and badge reservations (`a2LessonBadges`) work. Until then, Reflections and Stretches entries are retried with the old combined label `a` (the board shows them under both widget filters as “3–4 · a”). The board has hour and widget filters. The badge icon “Bolt” is now “Lightning” (old entries still show the ϟ glyph).

## Data sheets
`scripts/create-a2-transformations-data-sheets.py` → `public/materials/algebra-2/a2-transformations-lesson/{1-vertical-translations,2-horizontal-translations,3-reflections,4-vertical-stretches-shrinks}-data-sheet.pdf`, two pages each (side 1: names, badge, Box 1, Box 2, Question 1; side 2: Question 2, speed round, Conclusions 1–7, checkpoint). Printed in black and white; no color references. The test checks that every conclusion in the app appears in the generator verbatim (with − written as -). Update `content-sources.json` hashes after regenerating (keep `ensure_ascii` escaping). The old seven-page Transformations Guide and its generator were removed.

## Language
`BilingualWidget spanishFirst`. Strings and numbered patterns: `src/lib/a2-lesson-spanish.ts`. Rows must not collide with other dictionaries (the lesson rows load late and would override them). The hub, go-word and board pages are English only (teacher and projector screens).

## Not done / ideas
- No MathBoard native bridge or snapshot for the four student widgets (the Go Word page has the bridge).
- Saved progress is not yet in other widgets; roll out in reviewed batches (AGENTS.md browser-saving rule).
- Not tested on a physical iPad (cloud session).

## December 4: direct speed-race access

All four lesson widgets offer **Jump to 60-second practice** after entering the name/hour, on the badge screen and during guided work. A direct entry reserves the usual anonymous badge, skips the guided lesson and speed warm-ups, and waits for the existing daily/hour/widget teacher go word. It does not start the timer automatically. The normal lesson path still includes its warm-ups. Timed-only results offer replay, a separate points-based reflected record and return to the lesson/start. No guided-step points are awarded and Conclusions/lesson-completion are not unlocked by a shortcut.

While in timed-only mode, existing seven-day guided work is not overwritten or deleted (including when exporting the timed-only record). Returning restores the exact pre-race lesson state, or the welcome screen for fresh speed-only entry. The touched lesson Resume control now uses the standing saved-name/hour confirmation and rechecks expiry. Existing ordinary lesson scores/finish behavior and anonymous leaderboard payloads stay unchanged. No native bridge is added to the four student widgets.
