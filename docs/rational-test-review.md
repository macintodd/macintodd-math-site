# Rational Functions Test Review (beta)

Route: `/apps/beta/rational-test-review` (Beta apps; AP Precalculus category). Teacher request, December 4, 2026: a review widget for the
Topics 1.7–1.11 Rational Functions test. The test PDF is a private assessment and is **not** published; the widget only generates new
problems of the same type as each of the 17 multiple-choice questions (the free-response section is not included).

## Rules

- Questions 1–17 each have a generator (`src/lib/rational-test-review.ts`) that mirrors the test question's form and answer-choice style.
  Students may jump to any question at any time and practice any type as often as they like ("New question N problem").
- **Help is free.** "I need help" reveals up to three hints. A problem answered with help never costs points; it only cannot earn the star.
- **Star:** the first correct answer on a question number with no help. **Safe:** 3 correct in a row with no help on that number
  (encouraged, not required). Help or a miss ends the current run.
- **Score = stars out of 17.** Number correct counts every correct answer (with or without help).
- The report (CompletionFlow, both reflections) lists every question: star, safe, correct on my own, with help, missed, best run.
- Saves on the device with `local-progress` (Continue / Start over; cleared when the completion image is saved). No MathBoard bridge yet; English only.

## Mathematical choices

- **Question 7** generates rising branches only, so the answer is "increasing at a decreasing rate" or "increasing at an increasing rate".
  The site has no established wording for the decreasing cases (sources differ), so those remain distractors only.
- **Question 8 (zeros):** a factor whose numerator power exceeds its denominator power still makes the *original* denominator 0, so the
  generator treats that x-value as a hole on the x-axis, **not** a zero (AP CED: zeros of the numerator that are in the domain).
  On the classroom test, x = −3 in question 8 is that case; if the answer key lists x = −3 as a zero, check it against this rule.
- Stretch-free, integer-friendly values: graph holes have integer y-values for limit questions; question 17 limits are integers.

Tests: `scripts/test-rational-test-review.mjs` (4,080 generated questions: four distinct choices, answer present, KaTeX, mathematical
spot checks, sign-chart cases).
