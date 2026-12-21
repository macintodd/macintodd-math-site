# READ THIS FIRST · Family widgets on macintodd.net

This guide is for an AI (or person) starting work on **family widgets**: just-for-fun learning games for young nieces and nephews. It explains how the site is built, published and connected, and it points to the longer reference files only where you need them.

The teacher ("Professor") is a high school math teacher, not a professional programmer. Explain choices in plain language, keep replies short, and never claim something works without checking it.

---

## 1. Keep family widgets separate from school work

The same repository also runs the teacher's Algebra 2, AP Precalculus and ACT classroom site. Family widgets must not mix with it.

- **Where the code goes:** `src/app/apps/family/<widget-name>/`. The web address is `https://www.macintodd.net/apps/family/<widget-name>`.
- **Do not** add family widgets to the classroom Practice Apps directory (`src/content/practice-apps.ts`), lesson pages, course pages or `src/content/lessons.ts`. A family hub page can be added later if the teacher asks for one.
- **Do not change** classroom widgets, shared classroom files or their rules to suit a family widget. If a shared file needs a change, copy the piece you need into the family folder instead, or ask the teacher first.
- **Ignore** the Algebra 2 / ACT / Precalc rules in `AGENTS.md` (names and class hour on entry screens, five-star reflections, scorecards, go words, Spanish mode, catalog rules). They are for students in class. Family widgets have no names, no grades and no reflections unless the teacher asks.
- **The rules that still apply:** keep it private (section 6), test before publishing (section 3), and publish only when the teacher says so (section 2).
- **Model to copy:** Tap & Add (`/apps/beta/tap-add`, files in `src/app/apps/beta/tap-add/`, notes in `docs/tap-add.md`). It was built before this guide existed, so it lives in the beta folder. Leave it where it is unless the teacher asks to move it to `/apps/family/`.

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

## 6. Privacy and data (Firebase / Firestore)

**Default for family widgets: no server at all.** Save progress only on the device with `local-progress`. No names, no photos, no cookies with personal data, nothing uploaded.

If the teacher asks for something that needs a server (for example a family leaderboard), stop and plan it with the teacher first. Here is what exists today:

| Firebase project | Kind | Used for | Rules file |
|---|---|---|---|
| `card-clash-ccb27` | Realtime Database | Classroom leaderboards, go words, Extra Practice sign-in | `docs/apcalc-survey.rules.json` |
| `mathboard-b1c16` | Firestore | MathBoard app and browser reporting (`docs/mathboard-browser-report.md`) | In the MathBoard repo (`firebase/firestore.rules`) |

- Both hold **classroom data**. Family data should not go into them without the teacher's OK; a separate path with its own rules (or a separate Firebase project) is the safer plan.
- Firebase web settings in the code (API key, project id) are public by design. Security comes from the **rules**, so any new data needs rules written and reviewed.
- Rules are deployed from the teacher's **Mac mini** with `npx firebase-tools` (the plain `firebase` command is not installed there). Compare the live rules with the repo's copy before deploying. A cloud session can't deploy rules; it has to ask the teacher or use a session on the Mac.
- Don't use any Firebase script source or SDK version other than the ones already in `src/lib/` (for example `src/lib/a2-lesson-board.ts`).

## 7. Where to look for more

- `docs/tap-add.md`: the closest example of a kids' widget.
- `docs/webwidget-Design-Guidelines.md`: design and MathBoard bridge reference.
- `docs/ai-handoff.md`: the running work log (newest at the top). Long; search it rather than reading it all.
- `README.md`: basic setup and test commands.
- `AGENTS.md`: classroom rules (read the top part; most of it doesn't apply to family widgets).
- `.github/copilot-instructions.md`: outdated; ignore it.
