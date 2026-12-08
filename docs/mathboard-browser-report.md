# MathBoard browser reporting (Macintodd ID): recipe

**Teacher approval, December 8, 2026.** Widgets opened in an ordinary browser (not inside the MathBoard app) may report to MathBoard through Firestore in the MathBoard Firebase project (`mathboard-b1c16`). The rules every widget must follow are in the **"macintodd.net Browser Reporting to MathBoard"** section of `docs/webwidget-Design-Guidelines.md`. This file is the how-to. The original specification came from the MathBoard AI (`BrowserWidgetMathBoard_handoff.md` v3, kept on the M4 Mac in the MathBoard project) and was revised with the teacher's privacy decisions.

This is separate from the in-app bridge (`window.MathBoardApplet.publishState`); that contract is unchanged. **Add browser reporting only when the teacher asks for it on a widget.**

Reference widget: **A2 Transformations Quiz** (`src/app/apps/beta/a2-review/Quiz.tsx`, live at `/apps/beta/a2-transformations-quiz`). The teacher confirmed it works with MathBoard (December 2026).

## Teacher decisions (apply to every widget)

- **No names and no class hour go to Firebase (SOPPA).** They stay on the device for the completion record. MathBoard matches the ID hash to the student on the teacher's iPad.
- The **Macintodd ID is optional.** Without it, or when the connection fails, the widget works on the device only, as before.
- **Every student always gets the completion record** and turns it in as usual; it states whether it was sent.
- **Cloud progress is allowed** for connected students (exception to device-only saving). It never contains the name or class hour.
- **Reflections go to MathBoard** with the record (exception to local-only reflections, connected students only). They never change the score.
- **Send everything the widget knows** except name and class hour.
- No large-name confirmation screen on practice/activity widgets. That is only for formal tests with a test code, to be designed later.

## Shared code (reuse; do not write another Firebase connection)

- `src/lib/mathboard/browser-report.ts`:
  - `mathboardFirebaseConfig`: public web-app settings (not secrets; Firestore rules control access).
  - `hashMacintoddID`: trim → lowercase → SHA-256 → lowercase hex, identical to MathBoard.
  - `loginToMathBoard(widgetId, id)`: connects (anonymous sign-in, Firebase SDK 13.3.0 from gstatic, named app `mathboard-browser`), checks the assignment is open, claims the one-device session and returns any saved cloud progress. Failures return a reason and a student-facing message (`loginMessages`).
  - `saveMathBoardProgress(session, state, counts)`, `heartbeatMathBoard`, `releaseMathBoardSession`, `submitMathBoardScore(session, score, possible, metadata)`, `withTimeout`.
  - Tests and browser checks set `window.__mathboardBrowserMock` instead of the real database.
- `CompletionFlow` prop `beforeRecord(reflection)`: runs when the student asks for the completion record (both ratings given). Return status lines; they print on the record and on screen.
- `LocalResumeConfirm` prop `message`: replaces the "same iPad only" warning when the save can also resume on another device.

## Steps for a new widget

1. **Pick a widget ID** (short slug, e.g. `a2-transformations-quiz`). It is the Firestore assignment code. Tell the teacher so MathBoard can create and open that assignment and load its roster.
2. **Entry screen:** add an optional **Macintodd ID** field (exact label, `autoComplete="off"`, `data-no-translate`), a one-line hint, and update the privacy line. On Start with an ID, call `loginToMathBoard`. Keep the session in React state (memory only).
3. **Failures:** show the returned message plus **Start without MathBoard**. Never block the activity.
4. **Cloud resume:** if `progress` is returned and not marked `reported`, offer **Resume from where you left off (saved …)** / **Start over**.
5. **Progress:** about a second after each change, call `saveMathBoardProgress(session, state, {currentScore, questionsAnswered})`. `state` is the name-free JSON needed to resume. `currentScore` = right so far; `questionsAnswered` = answered so far, right or wrong (integers, top-level fields beside `progressData`). Run `heartbeatMathBoard` every 60 s while working. Show one quiet note if saving fails; keep the device save.
6. **Stop & resume later:** save, then `releaseMathBoardSession` so another device can continue at once. Pass a `message` to `LocalResumeConfirm` saying the work continues on any device with the same ID.
7. **Final record:** in `beforeRecord`, build the metadata and call `submitMathBoardScore` **once per attempt** (keep the promise in a ref; re-rating a reflection reuses it). Limit the wait with `withTimeout` (the quiz uses 12 s). Return **Sent to MathBoard ✓**, **Not sent to MathBoard. Turn in this completion record as usual.** or **No Macintodd ID entered. Turn in this completion record as usual.** Afterward save progress with `reported: true`.
8. **Metadata:** a separate testable module returning `{score, possible, metadata}` with string values only. Include everything except name and class hour.
9. **Language and docs:** translate every new string for Español widgets; update the card's Special Features; record the widget in `docs/ai-handoff.md`.

## Firestore data (from the MathBoard spec)

- `browserAssignments/{code}`: `isOpen` (MathBoard owns it; the roster is in `private/roster`, unreadable by browsers).
- `…/sessions/{hash}`: `sessionToken`, `ownerUID`, `isComplete`, `createdAt`, `lastActiveAt`. One device at a time: a session active within 15 minutes blocks other devices. The same browser (same anonymous user) may reclaim its own session after a reload (small deviation from the spec's client code; allowed by the rules). Release sets `lastActiveAt` to 0.
- `…/progress/{hash}`: `progressData` (JSON string), `currentScore`, `questionsAnswered`, `savedAt`.
- `…/submissions/{uuid}`: `id`, `alternateIDHash`, `score`, `possible`, `submittedAt`, `metadata` (strings). Immutable; MathBoard keeps every submission (retakes create new ones).

## Quiz metadata (example)

`src/lib/a2-quiz-report.ts`: `scoreDisplay`, `answered`, `startedAt`, `submittedAt`, `timeUsed`, `timeUsedSeconds`, `timesLeftQuiz`, `secondsAway`, `fullScreenExits`, `reopened`, `awayEvents` (JSON), `skill_<id>` (title and right/total), `q01`–`q20` (JSON: skill, prompt, shown equation, student answer, correct answer, correct), `reflectionQuestion1/2`, `reflectionAnswer1/2`, `quizSeed`.

## Firebase setup (teacher / MathBoard side)

- Firestore rules: the `browserAssignments` block from the MathBoard spec, in the **mathboard-b1c16** project (not `docs/apcalc-survey.rules.json`, which is the Card Clash Realtime Database). No rule change is needed for a new widget.
- Console: Anonymous sign-in enabled; `www.macintodd.net` in Authorized domains.
- Earlier suggestion to the MathBoard AI: allow a session takeover when `isComplete == true` (a retake on a different device within 15 minutes of finishing). Check with the MathBoard AI whether it was applied.

## Tests

- `node --experimental-strip-types scripts/test-mathboard-browser-report.mjs`: hash vector, unavailable/closed/not-recognized, one-device lock, reload reclaim, release and cloud resume, live counts, name-free metadata and submission. Add a similar metadata test for each new widget.
- Browser flows with Playwright and `window.__mathboardBrowserMock`: connected flow (one submission, no names, status on the record), no-ID flow, not-open fallback, cloud resume on another device.
- A live check needs www.macintodd.net (the cloud build environment cannot load the Firebase SDK from gstatic).
