# Unit 1B Day 2 test practice — Form P1

Route: `/apps/beta/unit-1b-day-2-test-practice`. This is a new beta widget, separate from the existing 42-question Day 2 review and prior test-practice tools. It has no lesson links and does not replace a classroom assessment.

The teacher supplied five private, two-page test forms for problem-type reference. Their seven types are retained, with entirely new equations: given slope/intercept; read a graph and enter slope, intercept and equation; point/slope; two-point integer slope; two-point fractional slope; horizontal line; and a ride-share linear cost model plus budget calculation. A private local comparison confirmed every new line differs from all lines in the five originals. Original assessments and their answer lists are not committed or published.

## Fixed shared content and paper

`src/content/day2-test-practice.json` is the single source of givens/prompts for the widget and the blank two-page Letter handout. Do not randomize the widget independently of the paper. Form P1 is fixed for every student. The source SHA256 is embedded in PDF metadata, and the published PDF hash/pages are allowlisted in `content-sources.json`.

Generate with a Python environment containing reportlab:

```
python3 scripts/create-day2-test-practice-handout.py
python3 scripts/test-day2-test-practice-handout.py
```

The public handout is `/materials/algebra-2/unit-1b-day-2-test-practice/handout.pdf`. It has blank workspaces, not solutions. Inspect both rendered pages whenever questions or layout change.

## Checks and scoring

There are ten answer parts: Q1 one; Q2 three; Q3–Q6 one each; Q7 two. Each checked correct part earns one point. Complete equations require y=, or C(m)= for the cost model; numeric/fraction fields use the existing safe arithmetic parser, never JavaScript evaluation. Point-slope work is done on paper; final equations must be simplified to slope-intercept form. Partial correct fields retain credit on recheck. Editing a field clears only its verification until it is checked again. Retries have no additional penalty.

Each numbered problem has three teaching hints. Unlocking each of the first two costs 0.25 points; the third is free. The maximum is 0.5 **per numbered problem**, including Q2 and Q7 with multiple parts. Reopening unlocked hints is free. Mastered-problem explanatory review is free. Per-problem credit is `max(0, correct parts − min(0.5, 0.25 × unlocked hints))`; sum across seven problems, /10. With all parts correct and all hints used, the result is 6.5/10. The header's Number correct/stars count unique fully correct numbered problems (maximum seven), separately from the ten-part grade. No streak gate. Rechecking or editing/reaccepting a credited problem does not earn a second star. Assessed misses condense the current star run; Star Launch uses the existing gold implementation.

Students can revisit any question and request an early report. Two required reflections precede a local named/dated PNG. The completion screen asks for the worked paper and named image to be submitted manually. No student data POSTs or browser persistence.

## Teaching interactions

- Q1 hints start with the teacher's y=mx+b/substitution prompt, then identify m and b. Its first correct check automatically opens the equation's graph: y-intercept arrow, unit-count run seven/right and rise three/up, and the second point. Replay is free; reduced motion renders the completed count immediately.
- Q2 freely toggles the exact integer line intersections (−5,7), (0,4), (5,1), with large points/coordinates, via tap or keyboard. The second paid hint counts run five/right, rise three/down, and shows −3/5. The triangle remains available on the main graph after that hint. Point selection costs nothing.
- Other hints teach consistent two-point subtraction, signed point-slope substitution, distribution and aligned inverse operations, constant height, and rate/base-fee/budget units.
- Every question has the algebra keypad, caret-aware insertion/backspace, and optional committed-stroke scratch paper. English is default; local whole-page Spanish/tap-English is supported.

## MathBoard

Pattern 1; `app: unit1b-day2-test-practice`, schema version 1. Preserve the shared installer; only its early route allowlist was extended. Publish guarded snapshots after meaningful trusted interaction, never on mount/restore or animation frames. The slope count uses discrete unit steps, not per-frame updates. Scratch moves remain internal until stroke completion.

`customState` contains scene/identity, current question, all field values/results/attempts, active field/caret, hint history/page/costs, selected points, per-question scratch/tool, dialogs/count/play state, star trail/unique credits, language/scroll and reflections/local image. Incoming snapshots are validated. Early delivery is queued; passive restoration and explicit read-only displays do not publish or replay Star Launch/counting. `isComplete` becomes true only after an explicit report and both reflections/current-language local record, including an early partial report. `score/maxScore` are widget-owned; optional totalItems/answeredItems refer to ten answer parts. Additional statistics remain extraData.

Native iPad/WKWebView and physical projector testing remain teacher checks; browser bridge injection is the automated substitute, not a hardware certification.

## iPad workspace revision — November 29

The practice screen is a compact full-viewport workspace on iPad-sized views (750px wide / 650px high and above); regular landscape targets are 1024×768, 1024×700 browser content, and 1180×820, with 768×1024 portrait also checked. Phones/very short views retain natural scrolling. The entry sheet is tightened locally. Prompts, graph, navigation, grade and answer tools stay together. Coordinate geometry remains square/equal-unit even when its surrounding SVG viewport is rectangular; graph label sizes and invisible integer-point touch targets accommodate the reduced graph size.

The answer panel has **Your answers** and **Scratch paper** tabs. Answer fields and Check answers remain visible in either tab. The scratch surface replaces the keypad in place; strokes/tool/answers/caret survive switching. The existing `scratchOpen` snapshot boolean is now the selected tab, so old snapshots restore without a schema change. Tabs support Left/Right/Home/End and mirror in read-only views. Per-question scratch still publishes only committed strokes.

The keypad is a six-column, four-row layout with a numeric block, warm brown operation keys and separate blue variable keys. x and y are adjacent, with C and m adjacent when the cost model needs them. Every keypad key remains at least 44px tall.

Cursor fix: do not refocus before React commits the new controlled-input value, and do not continually write saved selection back during ordinary typing. Read the live selection for a focused input, queue only keypad-requested caret placement, and apply it in a layout effect after the value commits. Ignore selection callbacks during that programmatic focus/placement. Saved restores set the caret without forcing focus. Revisiting a question defaults to the end of its first answer, so a keypad tap does not prepend text. Typing, tapping to select, hardware editing and returning from scratch retain their intended position.

Browser regression: `scripts/test-day2-test-practice-browser.mjs`. Requires an externally installed Playwright (not an application dependency); use `PLAYWRIGHT_MODULE` for its module path and optional `CHROME_EXECUTABLE` for system Chrome. Pass the preview/production origin as its first argument. It checks unfocused keypad entry, every insertion caret, selection replacement, hardware typing, tab-return insertion, keyboard tabs, scratch/native restoration without echo, all seven problems with either tool at the iPad sizes above, wrong/hinted states and touch-target/color/group positions. Temporary screenshots are written under the OS temp directory.
