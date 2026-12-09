# PreACT Practice Lab · Five Skills (Beta)

Route `/apps/beta/preact-five`, ACT category metadata, Beta/All visibility only. This is a prototype of five parallel question types, not a copy of the supplied assessment. No source scans, test wording or original diagrams are published.

1. Interpret a distance–time graph to identify a stationary interval. Every version has a new six-point/five-segment robot journey graph with exactly one horizontal segment.
2. Simple favorable/total probability, one random selection from two item colors. Every version uses new counts; choices are reduced fractions with no equivalent duplicates.
3. Solve a linear inequality with a variable on both sides. Both orientations appear; collecting left variable terms yields a negative coefficient, so division reverses the relation. Original source inequality excluded.
4. Evaluate an expression with an outside constant minus a parenthesized negative base raised to the input. New base/constant/input, even and odd powers, typeset math.
5. Identify the domain from a graph of exactly five integer-coordinate points (four distinct x values, one repeated input). Every version is graphical; no replacement reduces this to a text list. Equal-unit axes.

Question generation: `src/lib/preact-five.ts`. Deterministic topic/version/session seed, four unique choices, shuffled answer positions. Adjacent versions differ. Browser save retains each type's question, selection, checked feedback, version, streak, best run, correct/miss counts, history and committed scratch strokes. Navigation never regrades or regenerates a checked problem.

Scoring: current streak is independent per type; a miss resets only that run. Black at one, blue at two, gold at three. Best tier remains visible; earned gold is permanent for this session. Overall result is gold skills out of five, with uncapped correct and miss counts. Unlimited replacements and free worked feedback; no time limit or hint penalty. Wrong-answer border flashes three times except reduced motion. A miss is followed by an explicit replacement button so the learner can read the correction first.

Right tabs: Answers / Scratch paper / real Desmos / Save. Shared local-only identity/resume and CompletionFlow with two reflections, class-period timing, named save image and return. Seven-day fixed local expiry. Partial record does not erase unfinished progress; saving a full five-gold record clears the local save. No server uploads, test PDF publication, cloud/native reporting or new MathBoard bridge. The browser demo can be opened directly; external-display mirroring is not advertised.

Tests: `node --experimental-strip-types scripts/test-preact-five.mjs` verifies 20,000 variants independently, and additional large-seed checks ran locally. `scripts/test-preact-five-browser.cjs` accepts BASE_URL, PLAYWRIGHT_MODULE, TYPESCRIPT_MODULE, PLAYWRIGHT_BROWSERS_PATH. Covers a deliberate miss/replacement, free navigation preserving checked state, committed scratch strokes, actual Desmos load, stop/verified resume, all five gold streaks, reflected report, Spanish and phone width. Its generator transpile must target ES2022 so Set spreads behave like the application; an earlier default-ES5 test harness failure was not an app generator failure.
