# 1st Semester Extra Practice (Algebra 2, 2026–27)

Route: `/apps/beta/s1-extra-practice` (student) and `/apps/beta/s1-extra-practice/teacher` (teacher report, noindex). Beta only.

**Purpose (teacher's wording):** Extra work that must be completed by the end of the 1st week in second semester to receive a passing grade for first semester. Students with 50–59% for semester 1 who finish it receive 60%.

## Rules (teacher decisions, December 17, 2026)

- 30 fundamental types in teaching order (`types` in `src/lib/s1-extra-practice.ts`): Unit 1A = 1–14, Unit 1B = 15–30.
- Each type needs **3 correct in a row with no help**. A regular hint **or** a Desmos hint means that problem does not count, and the run restarts at 0 (unlike the EOC review, where Desmos hints are free). No Streak Savers.
- Locked order: type n+1 opens only after type n is passed. Passed types stay open for more practice.
- The button for each type shows 3 keyholes (keys fill in as the run grows; a padlock means locked). A short popup after every answer says the next problem is the same type ("🔑 2 of 3. Same kind again!", "Keys reset. Same kind, new numbers.").
- Due **January 8, 2027** (end of day, Central). Nothing closes; the report shows types passed by the due date and now, and marks later passes as late.

## Process ("prove it") steps

Teacher request: make students do the work, so an answer alone (for example from AI) is not enough. Credit needs every part right.

| Types | Step |
|---|---|
| 1–3, 10–11 | Help fades across the 3 in a row (teacher request, Dec 18). Problem 1 (0 keys): solve, then graph each side as its own y equation, tap each crossing (or No intersection), read a "big idea" note and type the x-coordinate of each crossing. Problem 2 (1 key): prompt says "Solve by graphing and finding the point of intersection": graph and tap first, then answer. Problem 3 (2 keys, or a passed type): "Solve by graphing": graph both sides (Open Desmos button, no tap), then answer. When Desmos fails to load, problem 1 takes the x-values from scratch work and problems 2–3 skip the graph step. |
| 5, 6, 8, 9, 12, 13 | After choosing, graph the answer on a touch number line (dots open/closed, shading). |
| 17 | After typing the slope, plot both points. |
| 18, 21, 22, 23 | Plot 2 points on the line. |
| 19, 20, 27, 29 | The answer itself is plotted (lines: 2 points; absolute value/quadratic: vertex + a point each side). |
| 26 | After choosing the description, plot g(x): vertex + a point each side. |
| 30 | After typing the answer, plot the vertex. |

**Earlier problem:** every checked problem's question, answer, Desmos state and scratch strokes are kept on the device (local-progress key `<slug>.<uid>.earlier`, last 3 per type, never sent to Firebase). The "◀ Earlier problem" button shows them read-only so students can see how they graphed it.

When a curve's vertex is missed, an arrow points to the correct vertex. Intersection taps are checked by comparing a graph tap with the expected crossing in screen coordinates using the Desmos API. The teacher was told none of this makes AI use impossible.

## Sign-in, data and security

- **December 28, 2026: no sign-in at all.** The district allows no Google authentication (and will not sign a SOPPA agreement), so the Google/Firebase sign-in was removed. Students tap **Start practice**; progress is saved on the device only with `local-progress` (3 weeks from the first save, teacher Dec 28; key `<slug>.guest`, so earlier guest progress carries over). Nothing is sent to a server.
- Students prove completion with the completion record picture (CompletionFlow), which they show or turn in to the teacher.
- Teacher mode: "Teacher sign-in" on the start screen takes the same teacher code as the PreACT labs (`act-review/TeacherTools.tsx`, checked on the device against a SHA-256 hash). It unlocks all 30 types and "Reset this type".
- `/apps/beta/s1-extra-practice/teacher` is now an information page (no report). `src/lib/s1-extra-practice-store.ts` keeps the record types and the report/CSV helpers (still tested) for a future code-based sign-in.
- Old records in Firebase `card-clash-ccb27` → `extraPractice/s1-2026/` (teacher test rows only; students were blocked by the district) can be deleted by hand in the Firebase console. `docs/apcalc-survey.rules.json` still has the old rules; nothing writes there now.

## Not in this widget

No MathBoard bridge. No Spanish mode yet.

## Tests

`node --experimental-strip-types scripts/test-s1-extra-practice.mjs`: 19,200 generated problems (KaTeX, distinct choices, typed answers accepted, every plot/number line solvable on the grid), Desmos side detection, report rows/CSV.
