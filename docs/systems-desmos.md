# Systems: The Meeting Point (Beta)

Route: `/apps/beta/systems-desmos`. Original lesson content; no course/lesson promotion. Primary audience Algebra 2; also tagged Precalculus.

## Learning sequence

19 pages / 14 scored checks. Explore a common x and two outputs; demonstrate real Desmos y-equation entry and intersection; try an integer system. Repeat with f/g notation, explicitly connecting f(4)=g(4)=7 to (4,7). Demonstrate standard-form entry without rearranging. A night-market stand costs 24+2x and earns 5x: build each model, find (8,40), interpret profit one sale later. Compare printing plans 30+5x and 10+7x, meeting at (10,80). Finish with two generated independent systems; calculator initially closed so students choose a tool. Fixed demos, seeded/random independent questions, all unique intersections integral.

Real Desmos v1.12 is loaded from its official HTTPS API, using the teacher-supplied **public browser API key** in `desmos-config.ts`. `NEXT_PUBLIC_DESMOS_API_KEY` can replace it at build time. The supplied key currently renders a Desmos Trial Key banner; do not remove/obscure it. Teacher needs to confirm Personal/school-project key eligibility/status with Desmos before routine use. No Desmos login required. The application does not insert names into calculator expressions. The network is required for Desmos; a real loading error has a retry action, never a fake calculator fallback. Desmos UI remains excluded from the site's DOM translator; its own language setting supplies Spanish.

## Authoritative grade

Each check: 1 point first try without hint; .75 after one hint and/or one retry (at most two checks and one hint); .5 for any other eventual success. Unfinished = 0. Divide sum by 14 and scale to 10, rounded to one decimal. Same accepted item cannot earn twice. No time penalty or streak gate. Show independent-first-try total and assistance/check data separately. Students can finish early and return from reflection or completion image without losing work. Full 14/14 completion earns the custom MacArthur-inspired M/five-star finale; partial reports do not claim completion/mastery. Reflections are required before generating a record, never part of math grade. Star trail is feedback only, storing right/wrong check chronology and compressing each ended run separately; launches do not block input.

## Local and native state

Seven-day localStorage save using shared helper, expiry anchored to first save. Stop asks same-iPad/browser confirmation and only returns to welcome on successful save. Resume prefills saved name/hour, confirms identity, and rechecks expiry. Saves retain graph states, vector ink per page, page/unlocked range, seeded problem set, answers/checks/hints, timer/start/end, tools, demo stage and star chronology. Desmos opaque state is kept unchanged through documented getState/setState; change snapshots originate only from user-initiated Desmos events. Eraser/clear/scratch strokes stay local. Completion-image save clears the local session. No new name/answer/score backend or cookie writes.

Top timer measures focused, visible activity time, not a countdown. Wall-clock start/end and school-period timeline are separate report fields; stopping/resuming preserves original start. Browser suspension is not counted as active time.

MathBoard Pattern 1: widget computes score/maxScore10/isComplete after reflected record creation. Early installer now covers this route. Full customState contains session, opaque graphs, ink, language and completion flow. No page-load publication, no restore echo, no timer-tick/frame publication. Only meaningful user changes set dirty; display-only query parameter prevents inputs/publication. Late/early restores are supported by the shared queue. Native read-only graph state uses revision-based restore without resetting ordinary student keystrokes; DOM translation cannot corrupt calculator internals. Physical iPad/MathBoard/projector verification still belongs to teacher.

## Validation

`node --experimental-strip-types scripts/test-systems.mjs`: 300 seeded decks, exact intersections, 14 graded questions, distinct choices, score/retry floor and duplicate protection.

`PLAYWRIGHT_MODULE=<installed-playwright-module> PLAYWRIGHT_BROWSERS_PATH=<browser-cache> node --experimental-strip-types scripts/check-systems-browser.mjs`: optional local browser integration test, against preview port 3020. Actual Desmos typing and state persistence; pen/Stop/resume; Spanish; 390px phone overflow; MathBoard read-only/no-echo; required reflections; final PNG and return preserving work. No student server test writes.

Required lint/typecheck/content/build and production verification are recorded in ai-handoff. Final images, welcome/demo/Spanish/phone screenshots visually inspected. The overall repository GitHub legacy point-slope harness has a pre-existing CompletionFlow VM mock failure; this change does not modify it.
