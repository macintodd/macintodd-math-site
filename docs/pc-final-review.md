# Precalculus Semester 1 Final Review 2026 (beta)

Route: `/apps/beta/precalc-final-review` (Beta apps; Precalculus category). Teacher request, December 14, 2026: a practice widget for
the precalculus semester 1 final review, laid out like the EOC Algebra 2 review (`/apps/beta/eoc-algebra-2-review`, used only as a
reference; none of its code was edited). The final and its paper review are private and are **not** published. Each of the 16
generators (`src/lib/pc-final-review.ts`) practices the concept of one final question (Larson 1.1–1.9; no 1.10 regression) with new
numbers, and deliberately mixes function types (linear, quadratic, cubic, absolute value, square root, cube root, rational, piecewise,
tables, real U.S. Census data) so students review the concept, not one look-alike equation.

| # | Concept | Variety |
|---|---|---|
| 1 | Midpoint and distance | midpoint, missing endpoint (typed), whole-number and simplified-radical distance |
| 2 | Equations of lines | through two points, parallel, perpendicular, slope (typed) |
| 3 | Evaluate a piecewise function | 2 or 3 pieces of linear/quadratic/constant/absolute value/root; boundary values |
| 4 | Domain | radical (both directions), rational, difference of squares, root in a denominator, polynomial, cube root, never-zero denominator |
| 5 | Average rate of change | quadratic, cubic, square root, reciprocal, absolute value, table |
| 6 | Parent functions | name from a graph (parent or transformed), domain, range |
| 7 | Describe a transformation | equation → words, words → equation (shifts, x-axis reflection, vertical stretch/shrink) |
| 8 | Combine and compose | table, numeric composition (including a square root), (f+g), (f−g), (fg), algebraic f(g(x)) |
| 9 | Find the error | parallel/perpendicular work with a slope, point-slope sign or algebra error; which step, or correct equation |
| 10 | Even, odd or neither | polynomials, absolute value, rational, shifted; classify or find f(−x) |
| 11 | Rate of change in context | thrown ball, dropped rock, interpretation, U.S. Census 1990–2020 (248.7, 281.4, 308.7, 331.4 million) |
| 12 | Piecewise in context | overtime pay, phone data plan, parking |
| 13 | Equation from a graph | transformed quadratic, absolute value, square root, cubic |
| 14 | f(g(x)) vs g(f(x)) | polynomial pairs, square root with linear, inverse pair |
| 15 | Does it have an inverse? | graph (horizontal vs vertical line test reasons), table, which equation |
| 16 | Find an inverse | linear, (x+p)/q, cubic, cube root, square root with domain, f⁻¹(value) typed |

## Rules (same as the EOC review)

- Question buttons 1–16, each with three small blue stars. A correct answer with no hint fills the next blue star; a miss or a
  hint resets the run. **Three in a row = a permanent big gold star.** Every checked problem is replaced by a new one.
- **Score = gold stars out of 16.** Number correct counts every correct answer.
- **Streak Keepers** (the teacher's name for the EOC's Streak Savers): start with 1, earn ¼ per blue star, spend 1 after a miss that
  breaks 2 blue stars in a row to keep them.
- Typed answers accept integers, decimals and fractions; non-terminating values accept two-decimal rounding. Feedback shows exact
  fractions (`typed.display`).
- Tools: Desmos, Scratch, Keypad, Rules (precalculus rules sheet, 10 cards), Save. Saving on this device with `local-progress`.

## MathBoard

Native bridge only (route added to `lessonBridgeBootstrap`), same snapshot contract as the EOC review with `app: 'pc-final-review'`.
**No browser reporting** (the teacher has not asked for it on this widget).

## Tests

`node --experimental-strip-types scripts/test-pc-final-review.mjs`: 11,520 generated problems; KaTeX renders every string; no
`undefined`/`NaN`/`+ -`/`1x`; 3 or 4 distinct choices; typed answers accept their own displayed value; marked graph points lie on the curve.
