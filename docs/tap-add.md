# Tap & Add (beta demo)

`/apps/beta/tap-add` — early addition with touch points, for young learners.

## How it works
- Two oversized digits stacked like written addition. Each digit has touch points drawn on its own shape (`src/lib/tap-add.ts`). Digits 1–5 have one point per unit. Digits 6–9 use ringed double points that are tapped twice: 6 = 3 double, 7 = 3 double + 1 single, 8 = 4 double, 9 = 4 double + 1 single.
- Teacher update (Dec 21): the student starts on the LARGER number, whichever position it is in (top when equal). Its touch points are green and its first point blinks until tapped. Tapping the smaller number early wiggles the larger one and says "Start on the bigger number". Then the student counts on the smaller number. Each tap shows its count on the dot and in the Count bubble, and is spoken when Say numbers is on.
- Number line tab: one hop per tap, green for the larger number, orange dashed for the smaller number, with braces showing each part. 0–10 when the sum is 10 or less, otherwise 0–20.
- When the count is finished (or the answer box is tapped) the Keypad tab opens. The keypad types into the answer box (no iPad keyboard). Check → CORRECT stamp, burst, +1 part; a wrong answer asks the student to count again.

## Rewards
- One part per correct sum. Monster Truck (body, wheels, springs, sticker, lights, pipes, flag) or My Room (walls, floor, window, bed, rug, lamp, poster, pet), three choices each. A new slot costs one part; changing a filled slot is free. Finished builds animate; Start a new one clears that build.
- Saved on the device only (`local-progress`, 7 days): level, sound, number correct, parts and builds. No names.

## MathBoard
- Demonstration: publishes only `{app:'tap-add', customState:{state}}` (no score, maxScore or isComplete) through `act-review/bridge.ts`, after the user's own input; restores from `mathBoardAppletSetState`; `?mathboardDisplay=1` is read-only.

## Not built yet (ideas)
- A "count on" mode (tap the top number once, then count on), subtraction, and teacher-chosen problem lists.
