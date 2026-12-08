# A2 Transformation Sequence: Stretches practice, Review, Sprint and Quiz (beta)

Teacher request, December 4, 2026: practice on identifying vertical stretches, shrinks and x-axis reflections; a review widget with
sections for every skill plus a mixed section; a 60-second competition on reading equations; and a quiz that tracks leaving the tab.
All four follow docs/webwidget-Design-Guidelines.md (SkillWelcome entry, information **i**, star trail, Number correct, Star Launch,
CompletionFlow with both reflections) and the shared English / Español-with-tap-to-English boundary.

| Widget | Route | Content | Scoring |
|---|---|---|---|
| Practice: Stretches, Shrinks and Reflections | `/apps/beta/a2-stretch-reflect` | g(x) = a·f(x) from graphs (parent dashed, g solid, tappable points) and equations (explicit or f-notation); linear, absolute value, quadratic, cubic | 10 correct + best streak 5 = 10/10 (same formula as widgets 4–5); fixed unscored example first, then the goal reminder |
| A2 Transformations Review | `/apps/beta/a2-transformations-review` | Seven sections (family from graph, family from equation, parent graphs and values, transformations from graphs, f(x) notation, stretches/shrinks/reflections, transformations from equations) plus Mixed review | Best streak in any section, out of 10; the report lists every section |
| A2 Transformation Sprint (60 seconds) | `/apps/beta/a2-transformation-sprint` | Read g(x), choose the description: questions 1–10 one move, 11–16 two moves, then 1–3 moves | 1 point per correct answer; misses pause 1.1 s, no penalty |
| A2 Transformations Quiz | `/apps/beta/a2-transformations-quiz` | 20 questions in teaching order (3 per section, 2 equation descriptions) | Number correct / 20, shown only after submitting |

## Question bank

`src/lib/a2-review.ts` generates every question as plain JSON (`ReviewQuestion`): it reuses the existing generators of widgets 1
(`familyQuestion`), 2 (`equationFamilyQuestion`), 4–5 (`a2SingleQuestion`, `a2DoubleQuestion`) and 6 (`makeQuestion` levels 2–3), and
adds three new ones:

- **Stretches:** a ∈ {2, 3} for stretches (teacher rule: no 3/2 or 5/2 in problems), {1/2, 1/4, 3/4} for shrinks, −1, and their negatives.
  Labels: “Vertically stretched by a factor of 2”, “Reflected over the x-axis; then vertically shrunk by a factor of 1/2”. Distractors
  are the sign flip and reciprocal first. No constant parent (a constant line cannot show a stretch).
- **Parent functions:** “Which graph shows f(x) = …?” with four small equal-unit graphs (labels never name the family), or “Evaluate f(−2)”
  with worked answer f(−2) = (−2)³ = −8 and common-mistake distractors.
- **Equations (Lessons 1–4 and the Sprint):** absolute value, quadratic and cubic parents with an x-axis reflection, a stretch by 2 or 3
  or shrink by 1/2, a horizontal and a vertical translation. Labels read reflection, then stretch/shrink, then translations, joined by
  “; then ”. Distractors start with the inside-goes-opposite mistake, a sign slip, a missed reflection and stretch↔shrink.
  No reflection over the y-axis and no b (not yet in equation form in Algebra 2; series rule b ≠ 1 ⇒ h = 0 is untouched).

## Sprint competition

- Badge: the same one-per-class-period reservation as the Transformations Lesson (`a2LessonBadges`), random fallback after 8 s.
- **Go word:** ranked rounds wait for the teacher's go word, widget **5. Transformation Sprint** on `/apps/beta/a2-go-word`. After the
  word is entered, every further round that period is a leaderboard round. A practice round (not posted) is always available.
- Leaderboard: anonymous entries in `a2LessonBoard` with section `c`; the board's Widget filter has **5. Transformation Sprint**.
  **The teacher must republish docs/apcalc-survey.rules.json** (now accepts section `c`). Until then Sprint posts fail quietly and the
  widget says the leaderboard is offline; the score still counts locally.
- Completion record: best round, rounds played, best streak, answers in the best round, badge name.

## Quiz tracking

A web page cannot lock the browser. The quiz requests full screen on Start and records, with times:

- leaving: the tab is hidden or the window loses focus (switching apps or tabs); one event per absence with seconds away;
- exiting full screen;
- reopening the quiz after a reload or return (the quiz is saved with `local-progress`, so a reload does not erase it).

A red warning appears on return; the header shows **Left the quiz** with the running count. The results screen and the local completion
image list the counts, the total time away and the first 12 events. Answers can be changed until Submit; unanswered questions count
wrong. Results then show each question with the correct answer.

## Saving and privacy

Stretches practice, Review and Quiz save on the device with `src/lib/local-progress.ts` (key per widget, 7 days, cleared when the
completion image is saved; Continue / Start over on return). The Sprint saves nothing; names never reach the leaderboard. No MathBoard
bridge yet for these four widgets.

## Files

`src/lib/a2-review.ts`, `src/lib/a2-review-info.ts` (cards and **i**), `src/lib/a2-review-spanish.ts`,
`src/app/apps/beta/a2-review/` (ReviewParts, ReviewPractice, Sprint, Quiz, a2-review.css) and the four route folders.
Tests: `scripts/test-a2-review.mjs`.

## December 4: guided stretch/reflection practice

Only `/apps/beta/a2-stretch-reflect` adds Socratic reflection, distance/stretch/shrink, matching-point and new-y/old-y hints. Correct feature responses strike through incompatible choices; wrong feature responses coach without eliminating the correct answer. Wider/narrower language is limited to absolute value/parabolas; distance from the x-axis works across all four families. First two hints cost 0.25 each; further guidance is free (0.50 maximum per problem). Demo hints are free. Deductions accumulate separately from the unchanged total/streak base grade and appear in the final record. Rules tab remains free.

Seven-day local saves now include the exact current problem, demo/answer/feedback, matching graph points, hint stage and messages, deductions and totals. Stop & resume later explains returning in the same browser/device and reports unavailable storage. Retention is seven days from first save, not extended by each action. Older totals-only saves remain supported. No student uploads or new backend. Other review, quiz and sprint scoring is unchanged.

## December 4: review/quiz report timing

A2 Transformations Review records its first Start click (preserved across seven-day resumes); report entry records the end. Quiz uses its original Start timestamp and the Submit timestamp, not the later reflection/image-save time. Older review saves display “Not recorded” for missing starts.

Only these two widgets opt into CompletionFlow's optional timing section: exact start/end dates/times plus an SVG class-period timeline both onscreen and inside the PNG. School comparisons use America/Chicago (DST-aware). Monday/Tuesday/Thursday/Friday use IMG_9608 regular schedule; Wednesday uses IMG_9610 early-release schedule (dismissal 1:55), NOT the initially supplied IMG_9609 11:10 half-day. Teacher confirmed period 6B (regular 12:32–1:17; Wednesday 11:44–12:25). Hour 5 retains A/B alternatives without claiming a match until its lunch schedule is known. Entered class hour is gold, Start a green triangle and End an orange triangle. Out-of-class/weekend work is labeled neutrally, never penalized. Cross-date work has separate dated timelines. These are device timestamps and do not certify identity, attendance, uninterrupted engagement or authenticity. No student data is sent to a backend; no watermark/signature authentication has been implemented.

## December 4: explicit local stop/resume confirmations

Stretch practice, A2 Review and A2 Quiz now share LocalResumeConfirm. Stop asks “Are you sure?” with same-iPad/browser warning and Yes/No. Successful Yes saves before returning to the welcome screen with Resume; failed storage keeps the student working with an error. Resume first fills saved first/last/hour and asks “Is this you?”; only Yes restores. No/Escape never deletes the save. Expiry is checked again when requesting and confirming resume. Review now preserves its exact question/feedback state as well as its stats; quiz answers and original start time remain unchanged. English/Spanish included. This is identity acknowledgement, not authentication. Older portable-code widgets are not migrated; the standing default is recorded in AGENTS.md for future revisions. Report verification remains deferred.

## Quiz-level review sections and quiz timer (teacher request, December 4, 2026)

The teacher found the Quiz harder than the Review. Both draw from the same generators (`reviewQuestion`); the difference is quiz conditions
(no feedback, hints or Transformation Rules tab) and the mix. The Review now has a **Quiz-level practice** group below its seven skill sections
(`quizLevelSections` / `quizLevelQuestion` in `src/lib/a2-review.ts`):

- **Quiz practice: the same mix as the quiz** — the quiz's 20-question skill order (3, 3, 3, 3, 3, 3, 2), repeated; the rules tab is hidden as on the quiz.
- **Two moves on a graph** — `a2DoubleQuestion` only.
- **Two- and three-move equations** — `movesQuestion` with 2 or 3 moves.
- **Combined moves in f(x) notation** — notation level 3, always two moves.

All four give feedback after every answer and count toward the Review score (best streak in any section, out of 10) and its report.

The Quiz no longer shows a live clock (it added stress). It still records the Start and Submit times; **Time used** stays on the results and
completion record.

## MathBoard reporting (teacher request, December 8, 2026)

The Quiz has an optional **Macintodd ID** box on its start screen. With an ID and an open MathBoard assignment, progress saves to MathBoard's cloud (no names), the student can continue on another device, and the full record (score, every answer, the away log and both reflections; no name or class hour) is sent once when the completion record is made. Otherwise the quiz works on this device only. The completion record always says whether it was sent. Details: docs/mathboard-browser-report.md.
