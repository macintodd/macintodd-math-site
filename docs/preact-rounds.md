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

## Skills 1–5 format for every lab · December 28, 2026

The teacher approved the Skills 1–5 format and asked for it in every PreACT lab. `act-review/RoundLab.tsx` now has it, and
Skills 6–10 (`preact-six-ten/Lab.tsx`) runs on the same engine (same save slug and app id, so saved work and MathBoard keep working):

- Explain tab (`act-review/RoundExplain.tsx`): CORRECT! or a gentle "Shot blocked", the answer, then "How to solve: N ways" (accordion, one open): 1. Step by step (the question's worked solution), 2. Desmos and 3. Number Sense when the skill has them. Skill-level tips, reflection affirmations and their Spanish: `src/lib/preact-rounds-coach.ts`.
- Next question / Next skill (warning before leaving a skill without gold), 45 s gold shots with the bonus round (`hoop45.tsx`), gold splash, Hoop Shot tutorial + 20 s practice round once per iPad (flag shared with Skills 1–5), "Now shooting" pop-over, goal-first welcome with the dribbling ball.
- Live scoreboard in the Hoop Shot tab when not shooting; board ids `p6`, `p11`, `p16`, `p21`, `p26`, `p31` under `preactBoard/` (Skills 1–5 is `p5`).
- Report: shot seconds earned, jump nav, reflection affirmations (one per skill).

### Explanation rules (teacher, Dec 29 2026)

- Explanations and Desmos tips use only numbers from the student's own problem, never a made-up example. Per-question Desmos lines come from `cfg.desmosTip(q)` (Skills 6–10: `preactSixDesmos` in `src/lib/preact-six-ten.ts`) and show as "type this" boxes; the skill-level `coach.desmos` is the fallback.
- Key vocabulary is bold: write `**word**` in a solution line (`RoundExplain` renders it as `.pe-key`). Each prose piece between `$…$` and `**…**` needs its own Spanish row (checked in `scripts/test-preact-six-ten.mjs`). Idea for later: tap a bold word for a pop-out definition with a drawing.
- Midpoint: give the midpoint formula as fractions; a missing endpoint is solved one coordinate at a time from the formula (multiply by 2, then get the letter alone), never by subtracting inside ordered pairs. `cfg.Sketch` (Skills 6–10: `preact-six-ten/MidpointSketch.tsx`) draws "Draw this sketch": start, midpoint and stop with the same x-jump and y-jump twice.
- Linear inequalities: name the boundary line as linear and in slope-intercept form, with slope m and y-intercept b (where the line crosses the y-axis).
