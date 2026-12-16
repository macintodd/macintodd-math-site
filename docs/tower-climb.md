# Tower Climb · Algebra 2 (beta) · December 16, 2026

Teacher request: a competitive, individual review game with a score display, topic choice, a satisfying reward system and
something that makes it feel like a game. Three ideas were pitched (Boss Battle, Tower Climb, Topic Map Conquest); the teacher
chose **Tower Climb**. Algebra 2 first; an AP Precalculus version (flippedmath 1.1–1.12B) comes next and reuses the same engine.

Route `/apps/beta/a2-tower-climb` (Beta; Games category). Engine: `src/app/apps/beta/tower-climb/` (`TowerClimb.tsx`,
`pack.ts`, `tower.css`). Rules and stickers: `src/lib/tower-climb.ts`. Course pack: `src/app/apps/beta/a2-tower-climb/A2Tower.tsx`.

## Questions

The 22 generators of the EOC Algebra 2 review (`src/lib/eoc-a2-review.ts`), unchanged, sorted into four topics plus Mixed and
three difficulty doors:

| Topic | Bronze | Silver | Gold |
|---|---|---|---|
| Equations & Inequalities | 12 | 1, 6, 9 | 7, 11 |
| Lines & Slope | 2, 16 | 8 | 18 |
| Functions & Transformations | 5, 10 | 3 | 19, 20, 21 |
| Parabolas | 13, 15 | 4 | 14, 17, 22 |

Every question is new (seeded per climb, new version per door). The same type is not drawn twice in a row when the door has more than one.

## Rules

- Pick a door before each question: Bronze +1 floor, Silver +2, Gold +3. 3 in a row ×2, 5 or more in a row ×3.
- A miss: −1 heart (3 hearts), streak resets, slide down 2 floors but never below the highest landing reached (every 10 floors).
- Every 10 floors is a landing (checkpoint, new zone and sticker). Every 30 floors a rest stop gives back a heart (max 3).
  (First draft refilled a heart at every landing; Gold ×3 reached a landing almost every question, so climbs never ended.)
- Thin air: Bronze doors close at floor 25, Silver at floor 50. Floors are capped at 300 (leaderboard rules limit).
- Three misses end the climb; End climb ends it early. **Score = highest floor reached.**
- No regular hints (the solution shows after every answer). Desmos hints are free, as in the EOC review. Desmos, Scratch, Keypad
  (typed answers), Rules and a "Your climb" panel on the right, reusing the EOC review's Tools.

## Rewards

CORRECT stamp, climber badge rising on the tower strip, page sky changing with the zone (10 zones, Garden → Galaxy Crown),
landing banner + geometric burst, combo banners, sticker slap. **Sticker book**: 19 stickers (10 zones, combos 3/5/10, 5 Gold
in one climb, Comeback Kid, Flawless floor 10, and 3 rare stickers that can drop on a correct Gold answer, about 1 in 12).
The sticker book is saved in localStorage (`tower-climb-stickers:<slug>`) with **no name, answers or results**, and does not
expire. This is outside the 7-day local-progress rule (which is for progress saves); the teacher approved it on December 16, 2026.

## Leaderboard and go word

Go word **widget 7. Tower Climb** (GoWordPanel, board filter, MathBoard go-word snapshot accepts 1–7). Leaderboard section **`t`**
("Tower Climb") in `a2LessonBoard`: points = highest floor, best = best streak, live while climbing, done at the end. Same anonymous
badge reservation as the other speed rounds. `docs/apcalc-survey.rules.json` accepts `t` and `p`. **Deployed December 16, 2026** from the teacher's Mac via Remote Control
(`npx firebase-tools` 15.40.0, teacher approved): live rules matched main before deploy; read back after deploy matched this file.

## Other

SkillWelcome entry, information **i**, CompletionFlow with both reflections (score "Top floor N"). No MathBoard bridge, nothing saved
between visits except the sticker book. English only. Development builds expose `window.__towerQ` (current question) for browser tests.
Tests: `node --experimental-strip-types scripts/test-tower-climb.mjs`.

## AP Precalculus version · December 16, 2026

Route `/apps/beta/ap-precalc-tower-climb` (Beta; Games; precalculus course). Teacher scope: flippedmath AP Precalc 1.1–1.12B.
Uses the 20 AP EOC review generators (`src/lib/ap-precalc-eoc-review.ts`) unchanged, with the AP review's Graphs and Tools
(root class `apc-app` supplies its CSS variables). **Desmos follows the exam**: locked on question types 1–17, open on 18–20.

| Topic | Bronze | Silver | Gold |
|---|---|---|---|
| Rates of Change (1.1–1.4) | 16 | 3, 10 | 18, 20 |
| Polynomial Functions (1.4–1.6, 1.11) | 4 | 2, 5, 15 | 1, 17 |
| Rational Functions (1.7–1.10) | 6, 8 | 9, 14 | 11, 19 |
| Transformations (1.12) | 12 | 7 | 13 |

Difficulty placement is Claude's judgment; the teacher may move types between doors. Go word **widget 8**, leaderboard section **`p`**
(rules deployed December 16 with `t`). Separate sticker book (`tower-climb-stickers:beta/ap-precalc-tower-climb`).

## Directory listing · December 16, 2026

The teacher asked for both versions to appear in the Practice Apps **Games** category, not only Beta apps. Their practice-apps entries carry `listed:true`, which `filterDirectoryApps` honors for any category.
