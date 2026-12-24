# READ THIS FIRST · Family widgets on macintodd.net

This guide is for an AI (or person) starting work on **family widgets**: just-for-fun learning games for young nieces and nephews. It explains how the site is built, published and connected, and it points to the longer reference files only where you need them.

The teacher ("Professor") is a high school math teacher, not a professional programmer. Explain choices in plain language, keep replies short, and never claim something works without checking it.

---

## 1. Keep family widgets separate from school work

The same repository also runs the teacher's Algebra 2, AP Precalculus and ACT classroom site. Family widgets must not mix with it.

- **Where the code goes:** `src/app/apps/family/<widget-name>/`. The web address is `https://www.macintodd.net/apps/family/<widget-name>`.
- **Do not** add family widgets to the classroom Practice Apps directory (`src/content/practice-apps.ts`), lesson pages, course pages or `src/content/lessons.ts`. A family hub page can be added later if the teacher asks for one.
- **Do not change** classroom widgets, shared classroom files or their rules to suit a family widget. If a shared file needs a change, copy the piece you need into the family folder instead, or ask the teacher first.
- **Ignore** the Algebra 2 / ACT / Precalc rules in `AGENTS.md` (names and class hour on entry screens, five-star reflections, scorecards, go words, Spanish mode, catalog rules). They are for students in class. Family widgets have no grades and no reflections, and use first names or nicknames only (multiplayer), unless the teacher asks.
- **The rules that still apply:** keep it private (section 6), test before publishing (section 3), and publish only when the teacher says so (section 2).
- **Multiplayer model:** the Family Game Room (`/apps/family/game-room`). See section 7.
- **Single-player model:** Tap & Add (`/apps/beta/tap-add`, files in `src/app/apps/beta/tap-add/`, notes in `docs/tap-add.md`). It was built before this guide existed, so it lives in the beta folder. Leave it where it is unless the teacher asks to move it to `/apps/family/`.

## 2. GitHub workflow (how a change goes live)

- Repository: **github.com/macintodd/macintodd-math-site**. The new project needs it added under **Project settings → repositories** before its AI can read or change it.
- Never push straight to `main`. Work on the branch your session is given (for example `claude/...`), commit there and push.
- Open a **pull request (PR)** into `main`. Describe it in plain language: what the widget does, how to try it, what was tested.
- GitHub runs **Website checks** (`.github/workflows/site-checks.yml`) on every PR. It must pass.
- **Publishing = merging the PR into `main`.** Do this only when the teacher says "publish" (or similar) in the thread. Earlier PRs were squash-merged.
- After merging, add a short entry at the top of `docs/ai-handoff.md` (what changed, tests run, deployment result). Give each family widget its own short notes file, `docs/family-<widget-name>.md`.

## 3. Test before you publish

Use Node 22 or newer. Run `npm ci` once, then before every PR:

```sh
npm run typecheck
npm run lint
npm run build
```

- Add a small test script for game logic (for example `scripts/test-family-<name>.mjs`, modeled on `scripts/test-tap-add.mjs`) and add one line for it to `.github/workflows/site-checks.yml`.
- Look at the widget in a browser at **iPad landscape** size (the kids mostly use iPads). Tap through it once with Playwright, check for console errors, and take a screenshot for the teacher.
- Use `npm run dev` to try it locally.

## 4. Vercel and macintodd.net

- The site is a **Next.js** app (React + TypeScript). **Vercel** builds and hosts it. Every merge to `main` deploys automatically; two Vercel projects (`macintodd-math-site` and `macintodd-math-site-nhx6`) report on each merge.
- After merging, check that the Vercel deployments succeeded (shown on the merge commit in GitHub). Don't assume a push went live.
- The domain **macintodd.net** (DNS and email) is managed at Bluehost, outside this repo. **Never change domain or email settings** unless the teacher specifically asks.
- Note for cloud AI sessions: the live site and Google's Firebase scripts are often blocked from the cloud sandbox, so "deployment succeeded" may be the only check possible. Say so instead of claiming you loaded the page.
- Next.js here is a newer version than most AI training data. Check `node_modules/next/dist/docs/` before using an unfamiliar Next.js feature.

## 5. How a widget is built

A widget is one folder with a `page.tsx` (title + loads the widget), one main component, and one CSS file.

```
src/app/apps/family/<widget-name>/
  page.tsx        // metadata title + <Widget/>
  Widget.tsx      // 'use client' component with the game
  widget.css      // styles scoped to this widget
src/lib/family-<widget-name>.ts   // pure game logic (easy to test)
```

Shared pieces you can reuse (import them, don't edit them):

| Piece | File | What it gives you |
|---|---|---|
| EOC review look | `src/app/apps/beta/eoc-algebra-2-review/review.css` | Notebook/parchment card style, folder tabs, keypad, buttons |
| Celebrations | `src/app/apps/beta/eoc-algebra-2-review/Celebrate.tsx` | CORRECT stamp and geometric bursts |
| Save on the device | `src/lib/local-progress.ts` | `saveProgress`, `loadProgress`, `clearProgress` (keeps progress 7 days, never leaves the iPad) |
| Hoop Shot mini-game | `public/games/hoop-shot/` (`?embed=1`), notes in `docs/hoop-shot.md` | Basketball reward game in an iframe |
| MathBoard mirroring (optional) | `src/app/apps/beta/act-review/bridge.ts` + `src/lib/mathboard/lesson-bridge.ts` | Shows the widget live in the teacher's MathBoard iPad app |

Design habits the teacher likes (from Tap & Add and the review widgets):

- Big, tappable targets; oversized numbers; touch-first (the on-screen keypad types into the answer box, so the iPad keyboard never pops up).
- Instant, cheerful feedback (stamp, burst, spoken words that can be turned off).
- Rewards that build something (a monster truck, a room) saved on the device.
- Respect "reduced motion" settings.
- Keep styles inside the widget's own CSS; don't change site-wide styles.

Full reference for the look, stars and the MathBoard bridge: `docs/webwidget-Design-Guidelines.md` (written for classroom widgets; use the design and bridge sections, skip the scoring and catalog rules).

## 6. Privacy and data

**Single-player games:** no server. Save progress only on the device with `local-progress`. No full names, no photos, no cookies with personal data, nothing uploaded.

**Multiplayer games:** a server is allowed when a game needs one (see section 7). Even then, keep it light: send only what the game needs, use first names or nicknames, and nothing else about the child.

Firebase projects (keep them apart):

| Firebase project | Kind | Used for | Rules file |
|---|---|---|---|
| **`macintodd-family`** | Realtime Database (free Spark plan) | **Family games only** (Family Game Room) | `docs/family-game-room.rules.json` |
| `card-clash-ccb27` | Realtime Database | Classroom leaderboards, go words, Extra Practice sign-in | `docs/apcalc-survey.rules.json` |
| `mathboard-b1c16` | Firestore | MathBoard app and browser reporting | In the MathBoard repo (`firebase/firestore.rules`) |

- **Family data goes only in `macintodd-family`.** Never put family games in the two classroom projects, and never put student data in the family project.
- Firebase web settings in the code (API key, project id) are public by design. Security comes from the **rules**, so any new data path needs rules written and reviewed.
- Rules are deployed from the teacher's **Mac mini** with `npx firebase-tools` (the plain `firebase` command is not installed there). For the family project: edit `docs/family-game-room.rules.json`, copy it to `All AI work/family-game-room-firebase/database.rules.json` on the Mac mini, then run `npx firebase-tools deploy --only database --project macintodd-family`. A cloud AI session can't deploy rules. It has to ask the teacher or use a session running on the Mac.
- Load Firebase the same way the existing code does (`src/lib/family-game-room-sync.ts`); don't add a different SDK version.

## 7. Online multiplayer

**When it's allowed:** any family game that is more fun with others (turns, races, drawing for each other) may be online multiplayer. Every multiplayer game should also have a **solo or practice mode** so it works when nobody else is online.

**What already exists (reuse it):** the **Family Game Room** at `/apps/family/game-room` (notes: `docs/family-game-room.md`). It has name picking, guests, who's online, family chat, a waiting screen, and three multiplayer games (I Spy at the Zoo, Memory Match, Draw & Guess). New multiplayer games should normally be **added to the Game Room** rather than built from scratch.

- Live data: `src/lib/family-game-room-sync.ts`. **Online** mode uses the `macintodd-family` Realtime Database. **Practice** mode (`?practice=1`) keeps everything in the browser and links tabs on one device, which is handy for testing without the internet.
- Pure game logic goes in its own file (`src/lib/family-<game>.ts`, like `family-match.ts` and `family-draw.ts`) with a test script, so the rules of the game can be checked without a network.
- Firebase config: `src/lib/family-game-room-config.ts`. Visitors sign in anonymously (no passwords, the teacher's choice).

**Which service:**

- **Firebase Realtime Database (use this by default).** It's already set up, free at family scale, handles "who's online" and disconnects, and keeps lifetime scores.
- **Ably** is not set up anywhere in this repo. It's a live-messaging service that suits very fast games (many moves per second). Only consider it if Firebase proves too slow for a specific game, and ask the teacher first, because it needs a new account and an API key that must be kept off the public page.

**Safety rules for multiplayer:**

- **Names:** first names, family nicknames or the built-in guest names (color + weather word) only. No last names, ages, schools, photos or locations.
- **Who can join:** the Game Room is one shared family room, and anyone with the link can pick a name (the teacher accepted this). If a game is ever shared beyond the family, add **game rooms joined by a short code** instead of one open room, and ask the teacher first.
- **Chat:** keep it short (200 characters) and family-only, as it is now. Don't add private messages, picture uploads or links.
- **Clean up old data:** the Game Room does this automatically (`cleanUpOldData` in `GameRoom.tsx`, rules in `staleData` in `src/lib/family-game-room.ts`). When someone opens it (at most once an hour per device) it deletes chat older than 7 days, game rooms 12 hours after their last move, and left-behind "who's online" entries older than 1 day. There's no server doing this (the free plan has none), so it only happens when someone visits. A new game that stores data outside `rooms/` must add its own cleanup.
- **Rules:** every path under `familyGameRoom/` has a rule in `docs/family-game-room.rules.json`. Chat messages can't be edited, and can only be deleted once they're 7 days old. Game rooms must use the room-id pattern, have `game`, `roster` and `state`, and can only be deleted 12 hours after their last move. Unknown fields are refused. **A new game that writes a new kind of data needs a new rule**, or its writes will be refused (`permission_denied` in the browser console). Test rule changes with the Firebase emulator before deploying (`npx firebase-tools emulators:exec --only database` with `@firebase/rules-unit-testing`; it needs Java).
- **Test** with two browser tabs in practice mode, then with two real devices on the live site after publishing.

## 8. Where to look for more

- `docs/family-game-room.md`: the multiplayer Family Game Room (names, lobby, sync, Firebase setup).
- `docs/tap-add.md`: the closest example of a single-player kids' widget.
- `docs/webwidget-Design-Guidelines.md`: design and MathBoard bridge reference.
- `docs/ai-handoff.md`: the running work log (newest at the top). Long; search it rather than reading it all.
- `README.md`: basic setup and test commands.
- `AGENTS.md`: classroom rules (read the top part; most of it doesn't apply to family widgets).
- `.github/copilot-instructions.md`: outdated; ignore it.
