# ACT · Function Families & Translations

- Student route: `/apps/act/function-translations`
- Teacher controls: `/apps/act/function-translations/teacher`
- Directory: new **ACT** skill category, independent of MathBoard catalog workflow categories.

## Questions and grading

Six original fixed versions, covering constant, linear, absolute value, quadratic, and cubic families. Both questions use one equal-unit graph containing the dashed-blue parent and solid-red translated function. Question 1 identifies the family; Question 2 describes the translation. Constant and linear versions explicitly ask for a **vertical** translation to avoid indistinguishable horizontal/vertical answers. The constant reference is y=1. Nonlinear versions use translations only.

Each question is worth one point and locks at its first submission. Results/keys are revealed only after both questions have been submitted. Redo requires explicit confirmation, generates a different version, replaces **both** questions and adds a cumulative 0.5 deduction. The first cycle visits all six versions without repeats; subsequent cycles rotate again. Final grade is `max(0, latest pair correct − 0.5 × redos)`, out of 2. A previous higher score is not silently substituted. No hints, timer limit, streak or reflection survey. The teacher explicitly requested no final evaluation/reflection for this short ACT check, overriding the ordinary shared CompletionFlow reflection requirement.

The completion record is a local PNG containing name, hour, local date/time, version, the actual graph, both complete questions/choices, submitted answers, correctness, current-pair score, cumulative redo deduction and final score. It shows elapsed time since first Start and total page-open time, in min:sec, including background/wait time. Redos retain the original start time. The latest ten attempt-history entries are included on unusually long sessions, with the complete redo count retained. Students can save via the native share menu/Photos when supported, download, or long-press the image. Returning to results preserves locks and redo deductions; generating a record never unlocks another try.

Names, answers, scores and records remain in memory on the device. No student results POST, database record or browser-storage identity. Reloading/starting another browser session can reset the local attempt history; this activity is a classroom check, not tamper-proof test/proctoring software. MathBoard state restore preserves the current session normally.

## Availability controls

API: `/api/act/function-translations`. Public no-cache GET returns availability and server time only. Before Start, each answer submission and each redo, the student fetches current availability; failed verification blocks that action. Open pages also poll every 30 seconds and on focus. A manual close or reached closing date blocks starts, answers and redos. Completed records can still be generated/saved while closed. A student can resume an unfinished question after the teacher reopens it.

Teacher POST uses the existing `RESULTS_TEACHER_PASSWORD` (minimum 24 characters) via timing-safe authorization, same-origin checks and a small best-effort per-instance attempt throttle. Password is never placed in URLs or browser persistence. Settings-only storage uses the existing server-only `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. First authorized Save creates a private `act-activity-settings` bucket if absent and upserts only `function-translations.json`. No database migration, public bucket, source-file upload, or student record is needed. Supabase’s storage REST API uses `x-upsert: true`; see [official upload documentation](https://supabase.com/docs/reference/javascript/storage-from-upload).

Modes: **Open now** bypasses scheduled dates; **Closed now** blocks answering; **Scheduled** uses optional inclusive opening and exclusive closing instants and requires at least one date. Teacher datetime inputs use the teacher device’s local time zone and save ISO UTC; student labels show local time. Closing must be later than opening if both are supplied. Mode/date input is validated server-side. Public configuration defaults to open before the first saved schedule, so the activity is usable immediately; missing connection credentials are disclosed on the teacher controls. An established connection that fails verification fails closed for actions rather than trusting stale availability.

The teacher confirms a close must block answering (Dec 2). Availability controls pace ordinary users; client-side multiple-choice grading is not a high-stakes security boundary.

## Integration / verification

Shared SkillWelcome, notebook cards, English / Spanish-with-tap-English, and title information dialog. User-authorized exception: no survey or CompletionFlow. Pattern 1 MathBoard payload reports this widget’s /2 grade and optional redo counters; complete only once the record is generated. Full customState includes identity, choices/locks, all attempts/timestamps, availability, record, dialogs, language and scroll. Early restore queues, no load publication, no restore echo, and read-only `?mathboardDisplay=1` remain supported.

Tests: `scripts/test-act-translations.mjs` verifies all six versions, geometry, no ambiguous choice duplicates, one-answer locking, exact redo/floor scoring, six-version rotation and opening/closing boundaries. Browser QA against a local private-storage fixture verifies protected writes, missing/invalid auth, valid/invalid schedules, teacher open/close, no student POSTs, 1024×768 and phone layouts, 2/2 then 1.5/2 redo, graph-bearing record, Spanish, read-only MathBoard state restoration and no echo. Production environment verification must confirm settings storage availability without reading or exposing credentials.
