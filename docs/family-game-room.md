# Family Game Room (`/apps/family/game-room`)

A just-for-fun game room for the family (not a classroom widget). December 21, 2026.

## What it does
- **Who are you?** 13 family names. The pick is remembered in that browser (`localStorage` key `macintodd.family-game-room.me`). Next visit asks "Are you …?" with a small **Not me** link back to the name list. No passwords, on purpose.
- **Lobby:** who's online (heartbeat every 10 s, offline after 30 s), a family chat (last 60 messages, 200 characters max, quick emoji buttons), the games list, and lifetime I Spy scores.
- **Waiting slide:** tapping a game opens its slide with a 1-minute countdown. Alone when it runs out → **Play solo** turns on. With 2+ people the host (whoever waited longest) starts it when the timer runs out (or 10 s after a late joiner), or anyone taps **Start now**.
- **I Spy at the Zoo:** an original cartoon zoo map (`ZooMap.tsx`), 30 tappable animals and things. The spy taps a secret item, then picks clue a, b or c ("I spy with my little eye something that is brown!"). Others ask yes/no questions (buttons or typed) that the spy answers (with a small hint for little spies), and tap the map to guess. Wrong guesses get an X for everyone. The finder gets a point; the spy role rotates, skipping anyone who left. Clues can be read aloud (speaker button).
- **Solo:** the computer is the spy; question buttons are answered instantly; another clue after every 2 misses; "Show me the answer" after 6 misses.

- **I Spy question tabs (Dec 22):** Color (color swatches), Kind, Body, Size, ABC. Each button has a picture clue and a 🔊 that reads the whole question; answers show on the button (✅ ❌ ⏳). Fits iPad landscape without scrolling. Read-aloud picks the best installed English voice (`speech.ts`); iPads sound best with an Enhanced/Premium voice downloaded in Settings → Accessibility → Spoken Content → Voices.
- **Memory Match (Dec 22):** sets Animals (first), Silly moving pictures (dancing duck, jogging hippo, spinning globe, rotating triangles, growing circle, flickering rectangles…), Colors & shapes, Numbers & dots (up to 4×5), Big & little letters. Boards 3×4, 4×4, 4×5, 6×6 (default by players: 1–2 → 4×4, 3 → 4×5, 4+ → 6×6). Card backs (stars, princesses, monster trucks, race cars, unicorns, dinosaurs) are chosen on each device. A match = go again; a miss passes the turn. The first player still here picks the cards. Logic: `src/lib/family-match.ts`.
- **Draw & Guess (Dec 22):** the drawer gets a secret word (with picture) and 60 seconds; everyone sees the timer bar. Guessers get one guess from 2 × players choices (4 to 12), each with a picture. Round ends when everyone has guessed or time runs out; right guessers +1, drawer +1 if anyone got it; then the next player draws. Strokes sync in short pieces as they are drawn. Solo = draw for fun. Logic: `src/lib/family-draw.ts`.
- Lifetime scores in the lobby ("Game stars"): `scores/{player}/ispyFinds, ispySolo, matchPairs, drawPoints, drawSolo`.

## Files
- `src/app/apps/family/game-room/` — `page.tsx`, `GameRoom.tsx` (names, lobby, chat, waiting slide, game routing), `Ispy.tsx`, `ZooMap.tsx`, `Match.tsx`, `Draw.tsx`, `speech.ts`, `game-room.css`
- `src/lib/family-game-room.ts` — pure logic (players, online, waiting room, zoo items/clues, turns). Tested by `scripts/test-family-game-room.mjs`.
- `src/lib/family-game-room-sync.ts` — live data. **Online** mode uses a family-only Firebase Realtime Database (config in `src/lib/family-game-room-config.ts`); **practice** mode (config `null`, or `?practice=1`) keeps data in the browser and links tabs on one device.
- `docs/family-game-room.rules.json` — database rules for the family project (everything under `familyGameRoom/`, signed-in anonymous visitors only).

## Online play (family Firebase project)
- Project **macintodd-family** (free Spark plan), set up December 22, 2026 with the Firebase CLI from the Mac mini: Realtime Database `macintodd-family-default-rtdb` (us-central1), rules from `docs/family-game-room.rules.json`, Anonymous sign-in on, web app "Family Game Room" (an unused "Default Web App" also exists).
- The rules/settings files used to deploy live on the Mac mini in `All AI work/family-game-room-firebase/`. To change rules: edit `docs/family-game-room.rules.json`, copy it there as `database.rules.json`, run `npx firebase-tools deploy --only database --project macintodd-family`.
- Config is in `src/lib/family-game-room-config.ts` (public by design; the rules protect the data). `?practice=1` forces practice mode for testing.
- There is no per-person security: anyone who opens the page can choose any name (the teacher's choice).

## Round 3 (December 22, 2026)

- **Guests:** anyone can tap Guest and gets a color + weather name (Thunder, Lightning, Rain, Cloud, Snow, Rainbow, Tornado, …). Guests show in the online list, play every game, and keep scores like family members. Each tap of Guest makes a new guest.
- **Waiting screen:** no countdown. Buttons: Start with N players (shows when someone else is waiting), Play solo, Lobby.
- **How to play:** a short big-letter screen (also read aloud) before each game.
- **Draw & Guess:** the first player picks a 1 minute, 2 minute, or no timer on the how-to-play screen. With no timer, the round ends when everyone guesses or the drawer taps "Done? Show everyone the answer." The drawing area fills the space left of the side panel; colors and Clear are in the side panel.

## Cleanup and tighter rules (December 24, 2026)

- **Automatic cleanup:** when someone enters the Game Room (at most once an hour per device), `cleanUpOldData` in `GameRoom.tsx` reads chat, rooms and presence and deletes chat older than 7 days, rooms 12 hours after their last move (`state.at`) and presence older than 1 day (`staleData` in `src/lib/family-game-room.ts`, 10 minutes of slack so clock differences never break a delete). Failures are ignored. New sync method `read(path)`.
- **Rules** (`docs/family-game-room.rules.json`): chat can't be edited, needs `from`/`text`/`at` only (no extra fields, time no more than 5 minutes ahead), and can be deleted only after 7 days. `games/{game}/start` needs `room`, `players`, `at`. `rooms/{id}` must match the room-id pattern, needs `game`/`roster`/`state` (state has `at`), allows only `scores` and `rounds/{n}/strokes|guesses|questions` besides, and can be deleted only 12 hours after `state.at`. Presence needs a numeric `at`.
- Checked with the Firebase Realtime Database emulator: 35 allow/deny checks covering every write the three games make (scratch test, not committed). Practice-mode Playwright check: old chat and an old room were removed, recent ones kept.
- **Deploy:** the new rules must be deployed to `macintodd-family` (see "Online play" above). The page and the rules can go live in either order: until the rules are deployed, the cleanup is simply refused and nothing else changes.
