# 5. Identify Two Rigid Transformations Graphically (beta)

Route: `/apps/beta/two-rigid-graphs`. Algebra 2 copy of Rigid Transformations Skill 5 (`/apps/rigid-transformations/skill-5`), number 5 in the Beta **A2 Transformation Sequence** group. Same shared notebook component as widgets 4 and 6 (`src/app/apps/beta/a2-rigid/`, variant `double`): SkillWelcome entry, information **i**, streak stars/Star Launch, progress bar, Transformation Rules tab, axis-numbered graph without the curve-tool buttons, resume codes (`saveRigid(5, …)`, shared with Skill 5) and CompletionFlow reflections.

- Families: linear, absolute value, quadratic and cubic. The constant parent is a horizontal line, so every pair of moves looks like one vertical shift; it cannot carry a two-transformation question. No square root or rational.
- Generator `a2DoubleQuestion` in `src/lib/rigid-skills.ts`: family chosen with equal probability, then Skill 5's two-move patterns (shift both ways; reflect over x then shift either way; reflect over y then shift vertically; both reflections), retried until the result cannot be described with fewer moves (`looksSimpler`, e.g. y = x shifted right and up, or a parabola reflected over the y-axis). Distractors are genuine two-move descriptions and never equivalent to the answer. Reflections are listed before translations.
- Unscored example: quadratic shifted left 2, then up 1 (Skill 5's example used a square root). Scoring as Skill 5: 10 correct and a best streak of 5.
- Test: `scripts/test-a2-single-rigid.mjs` (4,000 two-move questions plus the single-move suite).
