# AP Precalculus test review

`/apps/ap-precalculus-test-review` is original AP-style practice, not an official AP assessment. The current version (2) has 24 authored, no-calculator questions covering rational end behavior, vertical asymptotes and one-sided behavior, graphs, holes/domain restrictions, zeros/multiplicity, sign inequalities, graph trends, equivalent forms/binomial expansion/polynomial division, and constructing a numerator for specified features. Regression and modeling items were removed from new sessions after the teacher supplied a more specific private test reference. The actual assessment/answer key is not published or reproduced.

## Confidential source boundary

The teacher supplied confidential assessments as private skill references. **Never add those PDFs, extracted text, screenshots, source question wording or answer choices to GitHub, public assets, a catalog or a remote authoring/translation service.** Only the independently authored review questions are public. There are no new classroom-document uploads or changes to the PDF allowlist.

## Scores and attempts

- First pass: 24 questions, one locked check per question, one point for each correct answer. Main score remains this result out of 24, with a percentage.
- Students may navigate between questions and change an unchecked choice. They cannot recheck a locked attempt.
- Completing the first pass opens a score summary. Only missed questions return for one separate second-pass attempt each. First-pass answers are never overwritten.
- Second score is recovered / first-pass misses. The combined corrected count is also displayed, but never replaces the first score. A perfect first pass needs no second round; never display a 0/0 grade.
- First-pass misses do not automatically expose the answer key. The teacher now explicitly permits opening Hint or Solution at any time, including before a check, without a grade penalty. Worked explanations appear on the second check and in the final question-by-question review. No streak gate or deduction for misses.
- Both local five-star reflections precede the final named, dated/timed completion image. Return to practice preserves answers and scores. No student-data uploads or browser persistence.

Question sets are versioned: fresh sessions use version 2, while pre-update resume codes/native snapshots without a version retain their original version-1 questions and earned scores. The old bank contains only the previously published, independently authored practice, not source assessments. A restored old session is visibly labeled; a new session uses the revised no-calculator set. The version occupies existing resume-code header bits, so older codes remain valid.

Question and choice order are deterministically shuffled by a session seed; each session contains every authored item once. Local `APT1-` codes preserve the seed, checked answers on both passes, phase/current question, completion time and help-use flags. The checksum/initial-and-hour binding detects mistakes, not deliberate tampering. Codes do not preserve scratch work or reflections; this is explained in the save dialog. Name initials are hashed, not printed in the code.

## Answer workspace

Every first- and second-pass question has Answer choices / Scratch paper tabs. Answer mode keeps the original two-column question/choices arrangement. Scratch mode uses the whole workspace width: a smaller question strip (including its formula and a compact graph/table when present) sits above the drawing surface, with Answer choices on its left edge. The stage anchors below the sticky language/progress bars and uses the remaining tablet viewport for paper; phones use natural scrolling. Returning to Answer choices restores the two columns.

One question, tab bar and ScratchPad stay mounted across switches. Ink, eraser state, unchecked choice, locked attempts and scores remain intact. The board supports pen, eraser, undo and clear. Moving to another question starts fresh scratch work, as before.

Local user toggles use a 240ms Web Animations move/resize (FLIP transforms and a light incoming-panel fade). Rapid reversals cancel old animations and begin from current visual bounds. No React animation-frame state or MathBoard frame publications. Reduced-motion mode switches instantly. Incoming native restores and question/phase changes cancel transient motion and show the saved stable layout without replay.

Limit expressions now use explicit display-style `\lim\limits` in the widget's presentation helper, including inline choice containers. Approach conditions sit below lim with one-sided signs and infinity preserved; fractions in those expressions use readable display style. Both current and legacy question sets use this renderer. Authored question banks, answer order, grade calculations and resume-code versions are unchanged.

## Native MathBoard

Uses the shared early `lesson-bridge` installer. The new route is included in the head bootstrap; queued restores do not publish. Trusted input arms publication; restoring a snapshot suppresses echo until another input. The JSON `customState` includes identity, both answer arrays, seed/phase/index, selected choice, language, scroll, scratch strokes/tool, open dialogs, and completion/resume image state. Committed scratch strokes publish on pointer-up, not every move. `?mathboardDisplay=1` renders read-only.

Pattern 1 reports the widget-owned first score /24. Second-pass correct/total and combined correct are enrichment fields. `isComplete` becomes true only when the rated completion image exists. It does not become true merely because the last item was checked.

## Directory and validation

The new **AP Precalculus** skill category includes this review and both existing AP practice widgets. Existing AP scoring and questions are unchanged. Other course categories and transformation disclosures are preserved.

- `node --experimental-strip-types scripts/test-ap-test-review.mjs`: seeded choice/question permutations, unique choices, KaTeX, Spanish stems/reasoning, independent numerical identities, tables/regression, immutable first score, duplicate-check guards, all-right/all-wrong paths, code checksum/identity and valid state.
- `scripts/test-app-directory.mjs`: existing directory regression.
- Browser checks: full 24-item first pass, four misses, second score 2/4 while first stays 20/24; resume restores locked attempt; both reflections required; local image; queued native restore without load/echo publication; read-only scratch mirror; Spanish; 1024×768 and 390px no page overflow; AP category contains three cards.

## December 2 workspace validation

`scripts/test-ap-test-review-browser.mjs` uses an external Playwright installation (optional `PLAYWRIGHT_MODULE` and `CHROME_EXECUTABLE`; optional preview origin as argv[2]). It checks all 24 question/choice layouts, stacked MathML limit conditions, the full-width paper/question/return-tab geometry, same DOM/ink/selection across toggles, pen/eraser preservation, 240ms animation bounds and rapid reversals, a native restore interrupting motion without echo, passive/read-only restoration, reduced motion/keyboard tabs, graph/long-expression and legacy table questions, Spanish, phone and iPad sizes, answer locking and no student-data POSTs. Screenshots are temporary test artifacts. Physical iPad/WKWebView/projector confirmation remains with the teacher.

The math regression also renders all 43 current/legacy limit expressions using the new presentation helper, checks unchanged non-limit expressions and label translation, and retains the existing independent math, grading and resume tests.

## December 2 teaching help

Narrower Answer choices / Scratch paper tabs now leave room for Hint and Solution. Expanded paper has the same two help controls beside the drawing tools. Each of the 24 current items and nine additional legacy-only items has two conceptual hints and an authored, mathematically checked worked solution. No videos or external help services are used.

Solution opens a separate blue-ink replay layer in the expanded workspace. The original SVG centerline pen alphabet lays out KaTeX-generated MathML, including stacked fractions/limits, exponents, arrays and Spanish accents. Each current step writes over 1.8 seconds with a 3-second step interval. Previous/Next step, Play/Pause, Replay, Read all steps and My scratch work provide full control. One step is visible at a time so the current equation has room; Read all steps is the complete static, typeset solution, including the correct answer. Unsupported future notation falls back to ordinary LaTeX rather than silently losing symbols. Reduced motion draws complete static steps. Original student ink stays mounted and unchanged behind this separate layer.

Help is available before or after checking; it does not select an answer, unlock an attempt or alter either score. `ReviewProgress.help` is an optional 24-element array: bit 1 = hint viewed, bit 2 = solution viewed. Repeated views count once per question; flags accumulate across both passes. Completion records include the number of questions using hints and viewing solutions. The full per-question flags remain in the native snapshot. Local resume codes append an optional, checksum-bound `~H1-` suffix only when help was used; codes without help remain byte-for-byte compatible. Older codes and native snapshots with no help fields still restore.

The early bridge/installer and version-1 envelope remain unchanged. Added optional help history and `state.helpView` (mode, hint page, step, play state, elapsed milliseconds and start timestamp). Native `extraData` includes `questionsUsingHints` and `questionsViewingSolutions`; score/maxScore/isComplete retain their existing meaning. Local pen strokes run in browser animations, with no per-frame React state or publication. Automatic step boundaries publish meaningful state changes. Passive editable restores do not restart or advance the replay; Play explicitly resumes the saved step. Read-only displays can finish the current timestamped pen stroke, but only the teacher's subsequent snapshot advances to another step. Restores remain quiet. No MathBoard applyState calls, score recalculation, identity persistence or student-data uploads.

Validation: `scripts/test-ap-test-help.mjs` covers all 33 item explanations and Spanish/KaTeX labels, 3,072 saved-help round trips, unchanged grading, duplicate help use, integrity/binding and playback validation. `scripts/test-ap-test-help-browser.mjs` covers all 346 current/legacy bilingual MathML step layouts, every current SVG replay, both hints before answering, grade/history metadata, pause/resume timing, retained student ink, quiet editable/projector restores, complete static solutions, Spanish, reduced motion, phone/iPad controls, required reflections and the local record. Existing workspace, math/resume and directory regressions remain applicable. Physical iPad/WKWebView/projector confirmation remains with the teacher.
