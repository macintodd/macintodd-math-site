# EOC 1st Semester Algebra 2 Review 2026 (beta)

Route: `/apps/beta/eoc-algebra-2-review` (Beta apps; Functions category). Teacher request, December 11, 2026: a review widget for the
revised semester 1 final ("EOC Sem 1 Algebra 2 REVISED"). The exam is private and is **not** published. The widget never reuses an
exam problem; each of the 22 generators (`src/lib/eoc-a2-review.ts`) practices the same concept with new numbers, and some use a
different answer form on purpose (typed answers for 10, 12, 16 and parts of 17/18; free-response 17–21 became choice/typed items).

## Rules

- Question buttons 1–22 sit at the top and are always open. Each button holds **three small blue stars**.
- A correct answer with no hint fills the next blue star. A miss or a hint resets that question's run to zero.
- **Three in a row = a permanent gold star** on that button (the number is printed inside the star).
- Every checked problem is replaced by a new problem of the same type (version counter), so nothing can be re-answered for credit,
  including after navigating away and back.
- **Score = gold stars out of 22** (reported to MathBoard as score/maxScore). Number correct counts every correct answer (own + with hint).
- Page note: "3 blue stars in a row = 1 gold star. Get a gold star on all 22 questions!"

## Tools (right half, real folder tabs)

Desmos (real calculator; "Put this problem in Desmos" when the problem has a function), Scratch (shared ScratchPad), Keypad
(typed-answer questions: tapping the answer box opens the Keypad tab; the box has `inputmode="none"` so the iPad keyboard stays
hidden; the keypad has no screen and types straight into the box at the cursor, with ← → ⌫, Clear and Check answer; tapping
the box moves the cursor; keys lock after checking. Multiple-choice questions show the same keypad switched off, with a note
to tap a choice or use Desmos; there is no calculator screen), Rules (reference sheet, the current
question's card highlighted), Save (progress, Stop & resume later, completion record).

## Treats (decorative only)

- CORRECT rubber stamp (SVG ink texture) slams across the answer area on each correct check.
- New blue star pops on its button. A new gold star launches a burst of colorful geometric shapes from that button
  (`Celebrate.tsx`, Web Animations, gravity, capped at 90 live shapes) plus a gold banner. Extra bursts for the first,
  11th and 22nd gold stars. Nothing replays on restore; reduced motion skips all of it.

## MathBoard

Native bridge only (shared `installLessonBridge`; route added to `lessonBridgeBootstrap`). No publish on load or restore; changes
coalesce in a 50 ms window. `isComplete` becomes true when the student finishes both reflections and makes the completion record.
`customState.state` restores everything (identity, seed, stats, per-question runs, tab, scratch strokes, calculator line, report scene);
`customState.desmos` carries the Desmos state. `?mathboardDisplay=1` is read-only and inert.

`customState.liveView` is a plain summary for a future teacher pop-out (tap a name in live view): question number and concept,
prompt (inline TeX between $…$), choice texts, selected and correct letter, typed answer and correct value, checked/result,
hints shown, blue stars, gold, open tool, gold-star total and number correct. MathBoard itself was not changed.

No Macintodd ID / Firestore browser reporting (not requested). Saves on the device with `local-progress`. English only.

## Streak Savers (December 12)

Teacher request (same idea as Streak Keeps/Keepers in other widgets, named **Streak Saver** here). Counted in quarters (`Savers` in Review.tsx):
start with 1; **+¼ for each blue star** (a no-hint correct answer before the gold). After a **miss** that breaks a run of at least 2
(`minRunToSave`), the question shows a Streak Saver offer, in the feedback and on the next problem of that question until it is answered.
Spending one whole saver restores the run (2 blue stars), so the next correct answer earns the gold. The miss still counts as missed;
no saves for hint-breaks, runs of 1 or gold questions. Balance shows in the progress strip; report and MathBoard `extraData` show used/left.

## Report (December 12 revision)

Teacher request: the report wasted space and had no quick per-question view. The completion screen and saved image now show a centered **Results by question** grid (6 across): number, concept, tries, gold star or current blue stars, grey Not practiced. A red **!** marks a struggle: more than 7 problems answered before the gold star (`triesToGold`), or more than 7 without one (`struggleAfter` in Review.tsx). The right column keeps only totals (gold stars, number correct, problems answered, hints, struggled count). Both reflection questions sit side by side. These are new optional `results` / `reflectionsSideBySide` props on the shared CompletionFlow; other widgets are unchanged.

Tests: `node --experimental-strip-types scripts/test-eoc-a2-review.mjs` (15,840 generated questions: four distinct choices, KaTeX,
graph windows, positive tables, variety, inequality truth checks, quadratic roots, typed-answer parsing).

## Desmos hints (December 13)

Each question has an optional `desmosHints` list (the teacher's method for checking or solving it in Desmos), shown one step
at a time by a green "Desmos hint" button next to "I need a hint". Revealing one switches the right half to the Desmos tab.
Questions 3 and 4 have none: the button is grayed out with a thin red X. Desmos hints do **not** cost a blue star (regular
hints still do); they are counted per question (`Stat.desmosHints`, `Run.dhints`) and shown as "Desmos hints used" on the
report and in MathBoard extraData. Question 9's hint must not explain why Desmos draws vertical lines (teacher's request).
