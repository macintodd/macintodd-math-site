# 6. Identify Rigid Transformations from f(x) Notation (beta)

Route: `/apps/beta/rigid-transformation-notation`. Algebra 2 copy of Rigid Transformations Skill 1 (`/apps/rigid-transformations/skill-1`), number 6 in the Beta **A2 Transformation Sequence** group.

- Same question generator, scoring (all six transformations in one perfect run; a miss restarts the run), classroom example, resume codes (shared `saveRigid(1, …)` format) and reflections as Skill 1. It renders `SkillPractice` with a `variant` (own slug, title, back link, eyebrow and `rulesCard`). The Precalculus Skill 1 page is unchanged.
- **Flip side:** above the answer choices, tabs **Answer choices | Transformation rules**. The rules side is the teacher's Transformation Rules sheet, typeset in `src/app/apps/rigid-transformations/TransformationRules.tsx` (vertical/horizontal translation, reflections over the x- and y-axes, vertical stretch/shrink, horizontal dilation by factor 1/b). The card flips in with a short rotate animation (none with reduced motion) and returns to the answer side on every new question. Choices are only answerable on the answer side.
- Completion slug `beta/rigid-transformation-notation` (skill text in `src/lib/scorecard.ts`). No MathBoard bridge, no Spanish mode (same as Skill 1). It keeps Skill 1's older entry screen rather than the SkillWelcome standard; migrating it is a separate request.
- Directory: `PracticeApp.group` places beta widgets 1, 2, 3 and 6 under the **A2 Transformation Sequence** heading in the Beta and All views; single-category views ignore `group`.
