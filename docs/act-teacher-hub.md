# ACT Teacher Hub and student access codes

Route: `/apps/beta/act-teacher` (not listed, not indexed). Code: `src/app/apps/beta/act-teacher/`, `src/lib/act-codes.ts`, test `scripts/test-act-codes.mjs`.

Plan (teacher, Dec 29 2026):

1. Teachers make student codes in their own Google Sheet with the Apps Script (`AccessCodes.gs`, kept in the project files, pasted into the sheet via Extensions > Apps Script). Names stay in the sheet and on the printed cards.
2. The sheet's "Codes for app (no names)" tab (code, section, teacher) is pasted into the Hub, which saves `studentCodes/<CODE>` in Firebase (card-clash-ccb27 Realtime Database).
3. The PreACT labs (Skills 1–5 and every RoundLab) ask for the code on the start screen (`act-review/CodeSignIn.tsx`; remembered on the device). Scoreboards show the random code name (`codeName(code)`, teacher choice) plus section, never a real name or the code. Each session's numbers also go to `progress/<CODE>/<board id>/<session>` (teacher-only reads). Old saves without a code never post. If the server can't be reached, a well-formed code still works offline.
4. The Hub's **Download scores** builds a CSV (`scoresCsv`): one row per code, and per widget the best gold stars, correct answers over all sessions, best shot seconds, best Hoop Shot points, sessions and last day. The sheet's **Access codes › Import scores** matches codes to names on every teacher tab and writes one column per header (re-running updates the same columns, other columns untouched).

## Teacher sign-in

Each teacher (Todd, Thornton, Blacketer) has their own teacher code. The codes are **not** in this public repo. They live in the database at `teacherKeys/<CODE WITHOUT DASHES>` = `"todd"` / `"thornton"` / `"blacketer"`, added by hand in the Firebase console. No client can read `teacherKeys`. Signing in writes `teacherAuth/<uid>` = `{teacher, key, at}`, and the rules accept that write only when `teacherKeys/<key>` equals `teacher`. Reading the code list and saving codes requires a `teacherAuth/<uid>` entry.

## Rules

`docs/apcalc-survey.rules.json` → `teacherKeys` (no access), `teacherAuth`, `studentCodes` (a single code is readable by any signed-in device so a widget can check it; the full list and all writes are teacher-only). The teacher must publish the rules in the Firebase console after changes.
