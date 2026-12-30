# ACT Pro Lab

Teacher request (December 29, 2026): a "Pro version" of ACT practice, one module per ACT reporting category plus a mixed review, all on one shared engine. Start page `/apps/beta/act-pro`; Module 1 (Number & Quantity) `/apps/beta/act-pro-number`, Module 2 (Algebra) `/apps/beta/act-pro-algebra`, Module 3 (Functions) `/apps/beta/act-pro-functions`, Module 4 (Geometry) `/apps/beta/act-pro-geometry`, Module 5 (Statistics & Probability) `/apps/beta/act-pro-stats`, Module 6 (Mixed Review) `/apps/beta/act-pro-mixed`. Beta only, not in the ACT list.

## Blueprint (checked against act.org, December 29, 2026)

45 questions (41 scored), 50 minutes, 4 choices. Number & Quantity 10–12%, Algebra 17–20%, Functions 17–20%, Geometry 17–20%, Statistics & Probability 12–15%, Integrating Essential Skills 20%. Modeling is counted inside the other categories. Pace: 50 min ÷ 45 = about 67 s per question. Always four choices, never five.

## Engine

`act-review/RoundLab.tsx` (the PreACT 6–36 engine). New optional pieces; the PreACT labs do not set them and behave as before:

- `q.traps` (same order as `choices`, `''` for the answer): the named mistake behind each wrong choice. After a miss the Explain tab shows "What happened with B".
- `q.formula`: "Formula to know", shown only after the answer is checked (the ACT gives no formula sheet).
- `q.hints` (two): offered in the Explain tab before checking. A correct answer with a hint counts as correct and keeps the run, but adds no blue star and no shot seconds. A miss resets the run as usual.
- `cfg.boardId` (`pro1`, `pro2`, `pro3`, `pro4`, `pro5`), `cfg.champion`, `cfg.back`, `cfg.practiceNext` (report button that opens the weakest missed skill).

Codes, scoreboard, Teacher Hub scores (`reportWidgets`), Hoop Shot, teacher tools, resume, Spanish and the MathBoard bridge are the shared ones. No Firebase rule change is needed.

## Practice screen (teacher, December 29, 2026)

ACT Pro practice looks like the real ACT test screen from Training Day 1; the PreACT labs keep their own look. `cfg.actScreen` turns it on and `act-review/ActScreen.tsx` draws it; RoundLab still owns every rule.

- One floating window (`act-training/ToolWindow.tsx`, shared with the Training Days) holds Desmos, Scratch paper, Explain and Hoop Shot. It drags, resizes and closes; it always floats on top and never moves or resizes the question (teacher, December 29).
- Check answer and Need a hint? open Explain; if the window opened by itself, Next question closes it.
- No Save tab: work saves on the device by itself. Grade report and Stop & resume later are in the person menu.
- Shooting is optional: "Not now" on the Now shooting card puts the shot back (`skipShot`). Shot seconds count as soon as they are earned. The PreACT labs have the same button, and the Training Day rounds have "Skip shooting".
- Review your skills shows, for each skill, a basketball with the seconds while a shot is waiting, or the score once it has been taken.
- The clock counts up for each question (the module is untimed) and hides when tapped.

## Module 1 · `src/lib/act-pro-number.ts`

| Skill | Question kinds |
|---|---|
| Rational exponents | value, negative exponent, radical to power, coefficient and variable |
| Complex numbers | product, difference, conjugates, power of i times a binomial |
| Matrices | scalar with add/subtract, 2×2 product, product dimensions |
| Scientific notation | multiply, divide, mass in kilograms, time in milliseconds |
| Vectors | combination, magnitude, magnitude of a sum, from two points |

`scripts/test-act-pro-number.mjs` recomputes 18,000 answers from the printed question, and checks one correct choice, a trap on every wrong choice, true worked steps, Spanish and KaTeX.

## Module 2 · `src/lib/act-pro-algebra.ts`

| Skill | Question kinds |
|---|---|
| Equations and inequalities | distribute and solve, inequality that flips, absolute value, solve for y |
| Word problems | choose the equation, when two plans cost the same, consecutive integers, greatest number on a budget |
| Systems of equations | elimination, x + y at once, k for no solution, two kinds of tickets |
| Quadratic equations | factor, leading coefficient not 1, quadratic formula, k for one solution |
| Radicals and exponents | radical equation, extraneous solution, same base, percent growth or decay |

`scripts/test-act-pro-algebra.mjs` recomputes 15,000 answers from the printed question (a small TeX calculator, not the generator's own numbers) with the same other checks as Module 1.

## Module 3 · `src/lib/act-pro-functions.ts`

| Skill | Question kinds |
|---|---|
| Function notation | evaluate, f(g(3)), f(g(x)) as an expression, find the input |
| Domain and range | square root, fraction, range from vertex form, domain from a graph |
| Moving graphs | words to equation, equation to words, where a point lands, equation of a graph |
| Features of functions | piecewise, average rate of change, where a graph is above or below the axis, time of greatest height |
| Logarithms and sequences | log equation, log rules, arithmetic sequence, geometric sequence |

Graphs are drawn by `act-pro-functions/Figure.tsx`. `scripts/test-act-pro-functions.mjs` works like the Algebra test.

## Module 4 · `src/lib/act-pro-geometry.ts`

| Skill | Question kinds |
|---|---|
| Triangles and similarity | exterior angle, isosceles triangle, missing side in similar triangles, areas of similar triangles |
| Right triangles and trig | sin/cos/tan from two legs, which expression gives x, 45-45-90 and 30-60-90, ladder or diagonal |
| Circles | arc length, sector area, inscribed angle, length of a chord |
| Area and volume | L-shaped floor, cylinder from its diameter, cone, surface area of a box |
| Coordinate geometry | distance, equation of a circle on a grid, major axis of an ellipse, center by completing the square |

Drawings are built to scale in `src/lib/act-pro-draw.ts` (solids are sketches) and drawn by `act-pro-geometry/Figure.tsx`. `scripts/test-act-pro-geometry.mjs` recomputes answers from the printed numbers, compares them with the labels in the drawing, and checks that labels do not touch.

## Module 5 · `src/lib/act-pro-stats.ts`

| Skill | Question kinds |
|---|---|
| Averages and spread | score needed for a mean, mean of two classes, median of a list, largest or smallest standard deviation |
| Reading data | two-way table, median of a dot plot, interquartile range of a box plot, fraction from a histogram |
| Trends and samples | points above a line of best fit, meaning of its slope, correlation from a scatterplot, estimate from a sample or best sampling plan |
| Counting outcomes | counting principle, permutations, combinations, a team from two groups |
| Probability | A or B with overlap, two dice, two picks without replacement, at least one, expected value |

Tables and graphs are drawn from the question's numbers with the Module 4 drawing pieces; scatterplots have exactly the stated correlation. `scripts/test-act-pro-stats.mjs` reads the numbers back from the drawing and counts outcomes one by one instead of using formulas.

Shared pieces for every module (wrong-choice builder, fraction helpers, Pro screen Spanish) are in `src/lib/act-pro-kit.ts`; the tests share `scripts/tex-calc.mjs`.

## Module 6, Mixed Review · `src/lib/act-pro-mixed.ts`, `act-pro-mixed/MixedLab.tsx`

A timed test, so it has its own screen instead of RoundLab. It reuses the ACT look, Explain, Hoop Shot, codes, teacher tools and record sheet.

- Two sizes at the ACT's pace: 45 questions in 50 minutes and 25 in 28 minutes (fits a class period). Counts per category: 5/9/8/8/6/9 and 3/5/5/4/3/5 (Number, Algebra, Functions, Geometry, Statistics, Essential Skills). Neighbors come from different categories.
- During the test: no category name, no hints, nothing about right or wrong. Desmos, scratch paper, bookmarks and the eliminator work. The clock pauses for Stop & resume later, a closed page or a sleeping iPad (a gap over 15 s). At 0:00 the test ends by itself.
- Results: score, time, category bars (gold star at 80%), "Practice this next" (lowest share correct; a tie goes to the category with more questions), a grid of every question, "Try one like this" (same kind of question, new numbers), one optional Hoop Shot round (1 s per correct answer, at least 10 s), record sheet.
- Scoreboard ids `pro6` (45) and `pro6c` (25), sent only after the test. `gold` is categories at 80% or more out of 6, because the Firebase rule allows at most 10. The Teacher Hub CSV shows the best test's correct answers for these two (`test:true` in `reportWidgets`).
- `scripts/test-act-pro-mixed.mjs` checks the shares, order, scoring, similar questions and that the six modules' Spanish still matches when loaded together.

### Integrating Essential Skills · `src/lib/act-pro-essentials.ts`

| Skill | Question kinds |
|---|---|
| Percents | discount then tax, price before an increase, percent change |
| Rates | average speed, parts per hour, gas for a round trip |
| Ratios and proportions | difference from a ratio, map scale, recipe |
| Area and volume in steps | carpet in square yards, path around a pool, filling a tank |
| Averages and fractions | drop the lowest score, gas tank fractions, money left |

`scripts/test-act-pro-essentials.mjs` recomputes 15,000 answers by acting out each story forward.
