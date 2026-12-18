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

- Google sign-in (Firebase Auth, Google provider, session persistence) in the **Card Clash project `card-clash-ccb27`** (Realtime Database), so MathBoard is untouched. Code: `src/lib/s1-extra-practice-store.ts`. Tests mock it with `window.__xpMock`.
- **Approved exception to the no-names rule** (teacher, December 17): for `@dps61.net` / `@dps61.org` accounts, name, email, sign-in sessions (start, last activity, end), per-type counts (tries, correct, helped, missed, hints, Desmos hints, run, best, passedAt, triesToPass), current type, seed, finish time and the two reflection ratings are stored under `extraPractice/s1-2026/`. No answers or scratch work are stored.
- Other Google accounts store nothing in Firebase; their progress is saved on the device with `local-progress` (7 days).
- Rules: `docs/apcalc-survey.rules.json` → `extraPractice` and `extraPracticeTeachers`. Students write only their own record and only with a verified dps61 email; `email` must equal the token email; counts are bounded integers; `passedAt` must be the server time (± 10 minutes) and needs `best ≥ 3`. Only uids listed in `extraPracticeTeachers` (set by hand in the console) can read or delete everything. Firebase encrypts data in transit and at rest; no extra in-page encryption (teacher agreed; a key in the page would add little).
- The teacher downloads the CSV to their school Google account, then deletes all records with the report page's Delete button.

## Setup the teacher must do (not doable from the cloud session)

1. Firebase console → card-clash-ccb27 → Authentication → Sign-in method: enable **Google**. Check that `www.macintodd.net` (and `macintodd.net`) are authorized domains.
2. Publish `docs/apcalc-survey.rules.json` (Realtime Database rules).
3. Open the teacher page, sign in, copy the uid it shows, and add `extraPracticeTeachers/<uid> = true` in Realtime Database → Data.
4. Test with a student account before assigning. If district accounts are blocked, the fallback (teacher plan) is device saving + progress photos with free navigation.

## Not in this widget

No MathBoard bridge (Google sign-in pop-ups are not expected to work inside the MathBoard app). No Spanish mode yet.

## Tests

`node --experimental-strip-types scripts/test-s1-extra-practice.mjs`: 19,200 generated problems (KaTeX, distinct choices, typed answers accepted, every plot/number line solvable on the grid), Desmos side detection, report rows/CSV.
