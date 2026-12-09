# Transformation Intercept (Beta)

Route: `/apps/beta/transformation-intercept`. Ten-round local game, listed only with Beta/All until teacher promotion.

- Rounds 1–3 vertical translations; 4–6 horizontal; 7–10 both. Random quadratic or absolute-value parent, integer vertex coordinates in −4…4. Unique session seed saved locally.
- Student enters g(x) in terms of the given f or explicitly. Restricted arithmetic parser checks the whole translated function at eight sample inputs; merely passing through the rendezvous point is insufficient. No executable input evaluation. No reflection/dilation requests.
- The target descends along the vertical line x=h. At exactly the configured active-flight duration (20/14/9 seconds), it reaches the marked vertex (h,k). If a correct equation was armed in time, the function glows/fires and target bursts. Otherwise a miss and correct equation appear. One point per hit, ten possible. Invalid answers may be corrected without penalty before the deadline.
- Pause, information dialog, stop confirmation and hidden browser tab stop active flight. Returning to a hidden tab leaves flight paused. No background time penalty. No external fonts/API calls for gameplay.
- Name/hour always remain visible during play. Seven-day localStorage via local-progress, one key per game. Stop returns to entry, resume asks identity confirmation and pauses until ready; save expiry is not extended. Reflections and named/class-period-timed completion image use CompletionFlow; two ratings required. Image save clears local progress. No name, answer, ID or result sent to any service; no cookies, Firestore, cloud scoring or new native bridge path.
- English/Spanish with tap-English through shared wrapper. Custom caret-aware keypad, physical typing, reduced-motion styling, responsive graph/UI. No tracking pattern: this browser game does not publish MathBoard scores or mirror state; do not claim external-display integration.

Validation: `node --experimental-strip-types scripts/test-transformation-intercept.mjs`; optional Playwright script `scripts/test-transformation-intercept-browser.cjs` with PLAYWRIGHT_MODULE/PLAYWRIGHT_BROWSERS_PATH/BASE_URL. Screenshots are temporary artifacts, not public student records.
