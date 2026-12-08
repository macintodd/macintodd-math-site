# MathBoard browser reporting (Macintodd ID)

**Teacher approval, December 8, 2026.** Widgets opened in an ordinary browser (not inside the MathBoard app) may report to MathBoard through Firestore in the MathBoard Firebase project (`mathboard-b1c16`). The specification came from the MathBoard AI (`BrowserWidgetMathBoard_handoff.md` v3, kept on the M4 Mac in the MathBoard project) and was revised with the teacher's privacy decisions below. First widget: **A2 Transformations Quiz** (`/apps/beta/a2-transformations-quiz`).

This is separate from the in-app bridge (`window.MathBoardApplet.publishState`) in `docs/webwidget-Design-Guidelines.md`; that contract is unchanged.

## Teacher decisions

- **No names and no class hour go to Firebase (SOPPA).** The name and class hour stay on the device for the completion record. MathBoard matches the ID hash to the student on the teacher's iPad.
- The **Macintodd ID is optional.** Without it, or when the assignment is missing/closed, the ID is not recognized, or the ID is active on another device, the student can **Start without MathBoard** and the quiz works on the device only, as before.
- **Every student always gets the completion record** and turns it in as usual. The record prints **Sent to MathBoard ✓**, **Not sent to MathBoard. Turn in this completion record as usual.**, or **No Macintodd ID entered…**
- **Cloud progress is allowed** for connected students (exception to the device-only saving rule). It never contains the name or class hour. A device copy (with the name and the ID) is also kept by `local-progress` as before.
- **Reflections go to MathBoard** with the record (exception to the "reflections stay local" rule, for connected students only). They still never change the score.
- **Send everything the widget knows** (except name/hour). No large-name confirmation screen for this widget; that is only for formal tests/quizzes with a test code, to be designed later.

## How it works

- `src/lib/mathboard/browser-report.ts`: public web-app config, `hashMacintoddID` (trim → lowercase → SHA-256 → lowercase hex, identical to MathBoard), `loginToMathBoard`, `saveMathBoardProgress`, `heartbeatMathBoard` (every 60 s), `releaseMathBoardSession`, `submitMathBoardScore`. The Firebase modular SDK loads from gstatic (13.3.0) like the leaderboard, as a separate named app `mathboard-browser`, with anonymous sign-in. Tests set `window.__mathboardBrowserMock`.
- Paths (spec, unchanged): `browserAssignments/{code}` (`isOpen`), `…/sessions/{hash}` (`sessionToken`, `ownerUID`, `isComplete`, `createdAt`, `lastActiveAt`), `…/progress/{hash}` (`progressData` JSON string, plus top-level integers `currentScore` = right so far and `questionsAnswered` = answered so far, right or wrong, for MathBoard's live view; `savedAt`), `…/submissions/{uuid}` (`id`, `alternateIDHash`, `score`, `possible`, `submittedAt`, `metadata` of strings). No-code widgets use the widget ID as `code` (`a2-transformations-quiz`).
- One device at a time: a session active within 15 minutes blocks other devices. The same browser (same anonymous user) may reclaim its own session after a reload (small deviation from the spec's client code; allowed by the v3 rules). **Stop & resume later** saves the cloud copy and releases the lock (sets `lastActiveAt` to 0) so the student can continue on another device at once.
- Quiz flow: Start with an ID → connect → if cloud progress exists (and was not already reported) offer **Resume from where you left off (saved …)** / **Start over**. Answers save to the cloud about a second after each change. The record is sent **once**, when the student asks for the completion record after both ratings (`CompletionFlow` `beforeRecord` hook; 12-second limit, then "Not sent"). Editing a rating and regenerating the image does not create a second submission. After sending, the cloud progress is marked `reported:true` so a later sign-in starts a new attempt. MathBoard keeps every submission (retakes create new ones).
- Quiz metadata (`src/lib/a2-quiz-report.ts`): `scoreDisplay`, `answered`, `startedAt`, `submittedAt`, `timeUsed`, `timeUsedSeconds`, `timesLeftQuiz`, `secondsAway`, `fullScreenExits`, `reopened`, `awayEvents` (JSON), `skill_<id>` (title and right/total), `q01`–`q20` (JSON: skill, prompt, shown equation, student answer, correct answer, correct), `reflectionQuestion1/2`, `reflectionAnswer1/2`, `quizSeed`.

## Firebase setup (teacher / MathBoard side)

- Firestore rules: the `browserAssignments` block from the MathBoard v3 spec, published in the **mathboard-b1c16** project (not `docs/apcalc-survey.rules.json`, which is the Card Clash Realtime Database).
- **Open item for the MathBoard AI:** the v3 session update rule refuses a takeover by a different device within 15 minutes after the student finished (`isComplete == true`). Suggested: also allow the update when `resource.data.isComplete == true`. Until then that case shows the "already active on another device" message.
- Console: Anonymous sign-in enabled; `www.macintodd.net` in Authorized domains. MathBoard must create and open the `a2-transformations-quiz` assignment and load its roster (`private/roster`) before class.

## Tests

`node --experimental-strip-types scripts/test-mathboard-browser-report.mjs` (hash vector, unavailable/closed/not-recognized, one-device lock, reload reclaim, release and cloud resume, name-free metadata and submission). Browser flows were checked with Playwright against the mock. A live check needs www.macintodd.net (the cloud build environment cannot load the Firebase SDK from gstatic).
