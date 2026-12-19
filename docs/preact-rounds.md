# PreACT Practice Lab · Rounds 3–7 (Skills 11–36)

Teacher request (December 19, 2026): more PreACT practice sets in the current format, with problems that are similar to or variations of the PreACT questions (same concept), never copies.

| Round | Route | Skills | Generator | Test |
|---|---|---|---|---|
| 3 | `/apps/beta/preact-11-15` | parallelogram diagonals, where a graph increases, Venn counts, irrational numbers, second-pick probability | `src/lib/preact-11-15.ts` | `scripts/test-preact-11-15.mjs` |
| 4 | `/apps/beta/preact-16-20` | rational expressions, adding square roots, radical equations, powers of i, systems of inequalities from a word problem | `src/lib/preact-16-20.ts` | `scripts/test-preact-16-20.mjs` |
| 5 | `/apps/beta/preact-21-25` | total time from two rates, equilateral triangle vertex, changing a mean, graph of a function, right-triangle trig | `src/lib/preact-21-25.ts` | `scripts/test-preact-21-25.mjs` |
| 6 | `/apps/beta/preact-26-30` | isosceles angles with a bisector, power of a product, translating a graph, area of a border, common multiples | `src/lib/preact-26-30.ts` | `scripts/test-preact-26-30.mjs` |
| 7 | `/apps/beta/preact-31-36` | congruent polygons, sum/product of solutions, sphere in a cube, exponential models, composite functions, dividing polynomials (six skills) | `src/lib/preact-31-36.ts` | `scripts/test-preact-31-36.mjs` |

## How it is built

- Engine: `src/app/apps/beta/act-review/RoundLab.tsx` (`makeRoundLab(cfg)`), a copy of the Skills 6–10 Lab made generic: figures and choice figures come from the round, the champion banner uses the round number, and it supports 5 or 6 skills (`skills.length`). Skills 1–5 and 6–10 are unchanged.
- Shared helpers: `src/lib/preact-rounds.ts` (`makeRandom`, `finish` = four unique choices or throw, `numberOf`, `radical`). Each skill has 2–4 variants (`mode = (seed + version) % n`), so replacements change the kind of question too.
- Question options: `wide` puts choices in one column; `textChoices` renders choices as sentences with math (Round 7 exponential models and solution pairs).
- Spanish: `es(english, spanish)` / `esRows` in `src/lib/generated-spanish.ts`, looked up by `spanishText` after the older tables. Both versions must have the same `$…$` math pieces in the same order (it throws otherwise). Each test checks that every prose piece has Spanish.
- Same rules as 6–10: three blue stars in a row → gold star, Hoop Shot time, scratch paper, Desmos, seven-day local resume, CompletionFlow reflections, MathBoard bridge (`lesson-bridge.ts` regex includes the new apps), teacher tools.
- Registered in practice-apps (ACT, `listed:true`), scorecard skill text, AppPreview cards and the app-directory test. All five tests run in `site-checks.yml`.
