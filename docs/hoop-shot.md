# Hoop Shot (beta) · December 16, 2026

Basketball shooting mini-game, built first as a stand-alone app so it can later become a reward tab inside review widgets (first target: PreACT Skills 1–5).

- Route `/apps/beta/hoop-shot` (iframe of `public/games/hoop-shot/index.html`, one self-contained HTML file; only outside load is the Google "Graduate" font). Beta/All only, category Games.
- Play: tap the court floor to place the ball (taps in the crowd are ignored), then press where the top of the arc should be; drag to adjust, lift to shoot. The shot flies from that floor spot toward the rim. Rim at 10 ft, still by default (a test button can make it slide). 10-second shot clock.
- Zones (teacher rules): arcs 1 (8 ft) and 2 (15 ft) inside the 3-point line, 3 = the 3-point line (22 ft), 4 at 29 ft, 5 at 33 ft. Points = zone number, minimum 1 (Claude's reading of "4 pt shot"; teacher asked to confirm). Aiming dots every 0.06 s show 100% of the path to the rim inside arc 1, then 85/70/55/40/25% for zones 1–5 (`CFG.zones`, `CFG.dotShare`).
- Court: perspective hardwood, MacArthur Generals center emblem recreated in code from a teacher photo (royal blue/white M shield, GENERALS banner, five stars), crowd and ad boards. All sounds synthesized (Web Audio), spoken "air ball" via speechSynthesis.
- Scoreboard: points, made, shots, shot clock, streak, banked shots, best game (best game in localStorage on the device; no names, nothing uploaded). No MathBoard reporting (Pattern 3, unscored prototype).
- Embedded mode `index.html?embed=1`: hides the test buttons (earn a shot, practice, hoop moving, aim dots, sound, new game) and the note; hoop always still, sound always on, compact scoreboard. Parent page API: `postMessage({type:'hoopshot-award',shots:1})` to award a shot (starts the shot clock); the game posts `{type:'hoopshot-ready'}` on load and `{type:'hoopshot-result',made,points,kind,total}` after each shot. `window.HoopShot.awardShot()` / `getStats()` for same-origin use.
- Future (teacher, not built): a basketball "scoreboard" website with Game High, League High etc. that also holds students' real problem-solving scores.
- Tests: Playwright scripts used during development checked crowd taps refused, floor placement, aiming dots, makes, swishes and bank shots from several zones (hoop held still), 534×500 and 780×500 embedded sizes.
