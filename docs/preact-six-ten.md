# PreACT Practice Lab · Skills 6–10 (Beta)

Route `/apps/beta/preact-six-ten`, ACT category metadata (Algebra 2 and Precalculus), Beta/All visibility only. Companion to `/apps/beta/preact-five` for PreACT questions 6–10. Every question is an original parallel: the supplied PreACT PDF, its wording and its diagrams are not in the repository or the site.

6. Midpoints and endpoints: find a start point from a midpoint and stop (vertical path, as on the test, and general), find a midpoint, or find a stop point. Robot, drone, hiker and boat contexts. Distractors are common slips (subtracting instead of doubling, sign errors, halving), never fractions.
7. Quadrants: where two lines x = a and y = b meet (with a labeled I–IV quadrant figure), where a point lies, which pair of lines meets in a named quadrant, and which quadrant matches given coordinate signs.
8. Angles formed by three diameters: sectors repeat as a, b, c, a, b, c with a + b + c = 180. Modes: x across from the gap between two given angles (test style), three angles forming a straight line, and vertical angles.
9. Graphs of linear inequalities: choose the graph for y ≥ px + n with sign conditions on p and n (distractors flip the slope, the intercept or the shading), match an inequality to its graph, read an inequality from a graph, and pick a point that satisfies an inequality. Dashed lines for < and > about one time in four.
10. Scatterplots and correlation: which plot has r = −1, which has r = 1, which shows no correlation (cloud, not the curve), and estimate r for one plot from −1, ≈ −0.9, ≈ 0, ≈ 0.9, 1.

Question generation: `src/lib/preact-six-ten.ts`, deterministic topic/version/session seed, 19 modes, four distinct choices. Graph choices keep each picture paired with its inequality or r description when answers are shuffled. Figures: `src/app/apps/beta/preact-six-ten/Figure.tsx` (equal-unit −6..6 grid, shading clipped to the window, 0–10 scatter axes, diameter circle with labels at sector midpoints).

Look (December 17, 2026): Round 2 of the PreACT March Madness widgets, same look as Skills 1–5 (`src/app/apps/beta/act-review/`): scoreboard strip, tap-to-jump skill buttons 6–10 whose three blue stars become a big gold star, answers (or four graph cards) under the question, folder tabs Desmos / Scratch paper / Hoop Shot / Save (60 s of shooting at each gold star, bonus to 70 s; teacher tools; MathBoard bridge, same as Skills 1–5), CORRECT stamp, banners and bursts. Listed in the ACT category.

Scoring, saving and completion are the same as PreACT Skills 1–5: per-skill streaks (blue stars, gold at 3 is permanent), unlimited replacements, local-only 7-day save with Stop & resume later, CompletionFlow with two reflections and a named local image. No MathBoard reporting (not requested).

Spanish: `src/lib/preact-six-ten-spanish.ts`, loaded by `src/lib/beta-spanish.ts`. The page translates one text node at a time, so sentences with `$…$` math are translated piece by piece; the test checks every prose piece between math has a Spanish row.

Tests: `node --experimental-strip-types scripts/test-preact-six-ten.mjs` independently checks 12,800 questions (midpoint arithmetic, quadrant signs, angle sums, which graph/point satisfies the inequality, correlation values, all 19 modes, no KaTeX run-ons such as `\gepx`, Spanish pieces).
