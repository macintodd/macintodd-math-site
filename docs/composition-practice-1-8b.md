# Precalculus 1.8B · Composition of Functions Practice

Public route: `/apps/precalculus-composition-1-8b`; directory category: **Precalculus**, separate from AP Precalculus.

## Source and scope

The teacher's `1.8B New Practice Composition of Functions.pages` is the source for the 29 numbered practice problems. Its embedded preview, IWA MathML/text, and matching local DOCX were checked. The notes PDF is method reference only: no notes PDF, notes lesson, or note examples are published. No source documents are copied into public assets.

1–3: sum, product evaluation (fg means product), quotient domain. 4–9: numerical compositions. 10–15: three algebraic compositions each. 16–21: table compositions. 22–27: select one valid inner/outer decomposition (multiple-choice pairs; other decompositions may exist). 28: temperature/bacteria composition, interpretation, evaluation and inverse-time application. 29: rebate/discount functions, both orders, numerical prices and interpretation. 30–33: clearly labeled original extra composition-domain questions to practice inner and outer domain restrictions in interval notation.

Checked answers: Q28 composite `90t²+60t+600`; half-hour count 652.5; time to 1500 `(-1+sqrt(91))/3` hours (nearest .001 hour accepted). Q29 prices 21215.50 and 21415.50; discount then rebate is lower. Q15's simplified `g(g(x))=x` is accepted as an expression; simplifying does not remove the original x≠0 restriction. Domain extras cover a bounded radical input, all reals, two excluded inputs, and a radical outer function.

## Practice rules

33 equally weighted completed problems, with every subpart checked correctly. Full completion earns 33/33 (100%). No timer, streak, hint charge, or miss penalty. Hints and missed checks are tracked per part and totaled. Identical repeated checks do not increase counts. Editing an accepted answer requires it to match a previously checked correct answer or be rechecked; completion credit updates immediately. All answers stay editable and navigation reaches every problem from the start. An early report preserves progress and lets students return to practice.

Safe restricted arithmetic parser accepts factored/expanded equivalent expressions, roots and fractions without JS evaluation. Equivalence uses deterministic broad numerical probes; this is a practice checker, not a general symbolic algebra system. Domains use a dedicated interval parser and reject set-builder answers, wrong endpoints, and closed infinities. The keypad has infinity, union, brackets, parentheses and exponent keys; it toggles to scratch paper without discarding current ink. Corrective feedback and hints never take points away.

## Local records and MathBoard

First/last/hour 1–8 remain local. No student result POSTs, database, localStorage, or identity cookies. `CMP1` copy/paste codes preserve entered/checked answers, counters and current question with a checksum and initials/hour binding; they are obfuscation/error detection, not authentication. Scratch ink and reflection ratings are not in the resume code, explicitly disclosed. Shared resume card offers copy, image and download; Safari/iPad controls saving location.

Shared completion flow requires the skill-confidence and practice-difficulty reflections, then replaces the form with the named, locally dated/timed completion image. Report lists per-problem hints/checks/misses. Return to practice remains available.

MathBoard Pattern 1 reports the widget's own completed-problem grade /33, optional check/hint counts, and a complete `customState` including current field, language, report/resume/info dialogs, scroll position, and scratch strokes. Early head bootstrap queues restores. No load publication or restore echo. `?mathboardDisplay=1` is read-only and reproduces committed ink. Completion is reported only with all 33 problems checked and a generated reflection record. Ordinary browsers never upload results.

## Validation

- `node --experimental-strip-types scripts/test-composition-practice.mjs`: all 33 answers, independent numerical compositions/table/applications, equivalent algebra, interval edge cases, retries, hints, duplicate checks, credit invalidation and resume integrity.
- `npm run typecheck`, `npm run lint`, `npm run check:content`, production build.
- Browser QA: landscape 1024×768, phone 390×844, domain keypad, scratch toggle, answer/retry/hint behavior, local save/resume, Spanish, required reflections and local completion image; no page errors or horizontal overflow.
- Native QA: no publication on load, restore no-echo, expected score, answer and scratch restoration, read-only external display.
