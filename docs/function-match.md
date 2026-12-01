# Function Flip · Equation & Graph Match

`/apps/function-match` is a standalone game under Practice Apps → Games, for Algebra 2 and Precalculus. The board has six rows and six columns: 18 equation cards and 18 matching graph cards.

## Mathematics

Every board includes the five requested families and each unshifted parent: constant y = 1, linear, absolute value, quadratic and cubic. There are three constant, three linear, and four of each other family. All multipliers are 1: only parent functions or horizontal/vertical translations are used. Horizontal shifts are omitted for constants because they do not change the function. Linear equations are deduplicated by their actual intercept k − h; other functions are deduplicated by family/shift. Each graph has exactly one equation partner. Graphs use equal x/y units over −6 to 6 and accurately clipped curves.

Cards shuffle deterministically with a random session seed. Decorative orbit/wave/spark card backs depend only on the card's position, never its pair or family. Motion is CSS-only, can be paused, and respects reduced motion. No external assets or animation-frame state publication.

## Play and result

Two distinct unmatched cards make a turn. Correct equation–graph pairs stay face up, with one point per pair (/18). Repeated taps, matched cards and a third tap during a mismatch cannot earn duplicate credit. Mismatches remain visible until the student explicitly turns them back. The inspector enlarges visible equations and graphs; corrective copy encourages checking shape, shifts and intercepts.

No timer or streak gate. Turns and matching accuracy (pairs/turns) are recorded separately from the completion score. A local grade report is available during play. Both five-star reflections are required before the local named/date/time completion image. Returning to play preserves progress; a new turn invalidates a prior partial record. A new board can be played after a completion record has been prepared.

`FLIP-` codes preserve seed, matched-pair mask, open cards, turns and completion timestamp, bound to name initials/hour with a typo checksum. They contain no plaintext name and are a convenience, not secure identity verification. Names/answers/results do not enter browser storage or a server. Standard copy/Photos image/Files-download controls are local. Resume images use a Function-Flip filename.

## Integration and checks

English defaults; whole-page Spanish supports tap-to-English. Standard first/last name and hours 1–8 entry, shared information bullets, reflection/completion and resume dialogs. Native MathBoard uses the established early lesson bridge with a new route match. Full state, language, scroll, dialogs/motion/records restore without echo; no mount publication. Pattern 1 reports matched pairs /18, turns and matching accuracy; completion only after a rated completion image. External display query is read-only.

`node --experimental-strip-types scripts/test-function-match.mjs` checks 9,000 generated functions across 500 seeds, five parents/family counts, no equivalent duplicate graphs, one partner per card, translations and exact point values, strict KaTeX, turn/match guards, complete boards and local-code round trips/typos/identity. Browser checks cover a complete 19-turn game (one deliberate miss), correct 6×6 layout, enlarged cards, motion/reduced motion, resume, partial-record invalidation, final reflections/image, queued native no-echo restore, Spanish and phone overflow.
