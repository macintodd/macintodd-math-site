# 4. Identify Single Rigid Transformations Graphically (beta)

Route: `/apps/beta/single-rigid-graphs`. Algebra 2 copy of Rigid Transformations Skill 4 (`/apps/rigid-transformations/skill-4`), number 4 in the Beta **A2 Transformation Sequence** group. The teacher's link pointed at Skill 5, but they confirmed the one-transformation Skill 4 was intended.

- Families: exactly constant (f(x)=1), linear, absolute value, quadratic and cubic. No square root or rational. Generator: `a2SingleQuestion` in `src/lib/rigid-skills.ts` picks the family with equal probability, then one of the six single moves (up/down/left/right 1–4, reflect over the x- or y-axis) that visibly changes that family. Invisible moves (left/right on a constant, y-axis reflection of constant/absolute/quadratic) are never asked or offered. Equivalent moves are never both offered (e.g. y=x up 2 vs left 2; constant x-axis reflection vs down 2; cubic x- vs y-axis reflection).
- Same scoring, unscored example (quadratic, right 3), resume codes (`saveRigid(4, …)` format, shared with Skill 4), reflections and tappable integer graph points as Skill 4. Rendered by `SkillPractice` with `variant.a2Families`. `RigidQuestion.family` widens to `RigidFamily` (adds `constant`); `RigidGraph` draws the constant as a horizontal line. Precalculus Skill 4 is unchanged.
- No MathBoard bridge or Spanish mode (same as Skill 4); older entry screen kept.
- Test: `node --experimental-strip-types scripts/test-a2-single-rigid.mjs` (5,000 questions).
