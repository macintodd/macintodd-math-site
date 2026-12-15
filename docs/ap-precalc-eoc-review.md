# AP Precalculus EOC Semester 1 Review 2026 (beta)

Route: `/apps/beta/ap-precalc-eoc-review` (Beta and All in Practice Apps; Precalculus category).

## Source and content rules

- Built from the teacher's revised AP Precalculus 1st-semester final (20 multiple-choice items: Part A no calculator, 1–17; Part B calculator, 18–20). The exam PDF is **not** in the repository and must never be published.
- Every question type is an original, randomized parallel: same concept and AP wording, never the exam's functions, numbers, tables or contexts. Each generator excludes the exam's exact instance.
- Little overlap with the regular precalc final review (`/apps/beta/precalc-final-review`, Larson 1.1–1.9). This widget covers AP Unit 1 work: polynomial/rational inequalities by sign analysis, end behavior, holes vs. vertical asymptotes, limits at a hole, horizontal asymptotes, rates of change and concavity, IVT from a table, average rate of change in context, conjugate zeros, transformations of a graph, and three calculator problems.
- Library: `src/lib/ap-precalc-eoc-review.ts` (20 generators, rules sheet ids, info card). Report metadata: `src/lib/ap-precalc-eoc-report.ts`.

## Behavior (same as the Algebra 2 EOC review)

- Three blue stars in a row (no hint) on a question's button earns a permanent gold star; score = gold stars / 20. Every checked problem is replaced.
- Streak Savers: start with 1, +¼ per blue star, spend 1 after a miss that breaks 2 in a row.
- Right-half tabs: Desmos, Scratch, Keypad, Rules, Save. **Desmos is locked (🔒) on questions 1–17** and opens only on 18–20, matching the exam's calculator section. Desmos hints exist only on 18–20.
- Device save with `local-progress`, standing resume UX, native MathBoard lesson bridge (`lessonBridgeBootstrap` includes `ap-precalc-eoc-review`).

## MathBoard browser reporting

- Optional Macintodd ID via `src/lib/mathboard/browser-report.ts`. Widget slug / assignment code: **`ap-precalc-eoc-review`** (the teacher opens this in MathBoard).
- Sends only the ID hash, cloud progress (currentScore = gold stars, questionsAnswered, possible 20) and one submission per finished attempt with string metadata (score display, counts, hints, savers, times, both reflections, q01–q20 JSON). **Never the name or class hour.**
- Login failure shows "Start without MathBoard". The completion record always appears and states Sent / Not sent / No Macintodd ID entered.

## Tests

- `node --experimental-strip-types scripts/test-ap-precalc-eoc-review.mjs` — 10,000 generated questions: KaTeX renders, four distinct choices, independent numeric checks of answers, graph points inside windows, Desmos hints only on 18–20, metadata has no name/hour.
