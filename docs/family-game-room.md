# Family Game Room (`/apps/family/game-room`)

A just-for-fun game room for the family (not a classroom widget). December 21, 2026.

## What it does
- **Who are you?** 13 family names. The pick is remembered in that browser (`localStorage` key `macintodd.family-game-room.me`). Next visit asks "Are you …?" with a small **Not me** link back to the name list. No passwords, on purpose.
- **Lobby:** who's online (heartbeat every 10 s, offline after 30 s), a family chat (last 60 messages, 200 characters max, quick emoji buttons), the games list, and lifetime I Spy scores.
- **Waiting slide:** tapping a game opens its slide with a 1-minute countdown. Alone when it runs out → **Play solo** turns on. With 2+ people the host (whoever waited longest) starts it when the timer runs out (or 10 s after a late joiner), or anyone taps **Start now**.
- **I Spy at the Zoo:** an original cartoon zoo map (`ZooMap.tsx`), 30 tappable animals and things. The spy taps a secret item, then picks clue a, b or c ("I spy with my little eye something that is brown!"). Others ask yes/no questions (buttons or typed) that the spy answers (with a small hint for little spies), and tap the map to guess. Wrong guesses get an X for everyone. The finder gets a point; the spy role rotates, skipping anyone who left. Clues can be read aloud (speaker button).
- **Solo:** the computer is the spy; question buttons are answered instantly; another clue after every 2 misses; "Show me the answer" after 6 misses.

## Files
- `src/app/apps/family/game-room/` — `page.tsx`, `GameRoom.tsx` (names, lobby, chat, waiting slide), `Ispy.tsx`, `ZooMap.tsx`, `game-room.css`
- `src/lib/family-game-room.ts` — pure logic (players, online, waiting room, zoo items/clues, turns). Tested by `scripts/test-family-game-room.mjs`.
- `src/lib/family-game-room-sync.ts` — live data. **Online** mode uses a family-only Firebase Realtime Database (config in `src/lib/family-game-room-config.ts`); **practice** mode (config `null`, or `?practice=1`) keeps data in the browser and links tabs on one device.
- `docs/family-game-room.rules.json` — database rules for the family project (everything under `familyGameRoom/`, signed-in anonymous visitors only).

## Turning on online play (family Firebase project)
1. console.firebase.google.com → Add project (e.g. `macintodd-family`), Analytics off. Free Spark plan.
2. Build → Authentication → Get started → Sign-in method → **Anonymous** → Enable.
3. Build → Realtime Database → Create database (United States), start in locked mode. Rules tab → paste `docs/family-game-room.rules.json` → Publish.
4. Project settings → Your apps → Web (`</>`) → register → copy the `firebaseConfig` values (must include `databaseURL`) into `familyFirebaseConfig`.
5. Authentication → Settings → Authorized domains: add `www.macintodd.net` and `macintodd.net`.

The config values are public by design; the rules protect the data. There is no per-person security: anyone who opens the page can choose any name (the teacher's choice).
