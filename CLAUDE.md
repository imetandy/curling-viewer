# Curling Viewer — gamified curling referee

A webcam watches the house; the browser measures stones, works out who is lying shot, keeps the score and plays arcade-style celebrations. Upstream: github.com/imetandy/curling-viewer.

## Stack and running

- Plain static HTML + vanilla JS. **No build step, no package.json, no framework.** Keep it that way unless asked.
- Serve from the repo root: `python -m http.server 8000 --bind 127.0.0.1`, then open http://localhost:8000 (camera needs localhost or https).
- Use the `rink-run` skill (`.claude/skills/rink-run`) to start the server and open a page in the built-in browser.
- Everything runs locally; no images leave the machine. Don't add network calls or third-party CDNs.

## Files

| File | Role |
|---|---|
| `index.html` | Measurement viewer: camera, freeze frame, 4-point ring calibration, tap stones, rank distances, record ends, scorecard, CSV/image export. `?debug=1` = camera-free debug rink with scenarios (red/blue/tie/blank). |
| `vision.html` | Live rink detection (ES module). Default loads a synthetic sample frame; `?live` starts the camera; `?game` = camera-free practice end (red's last stone vs one blue). Background capture, tape-roll tracking, motion → settle → lying-score estimate. |
| `target.html` | On-screen house to film with the webcam for optical tests. `?empty` = house with no stones (background capture). |
| `scoring.js` | Classic script (globals). `iceMap(marks)` = projective map from 4 outer-ring quarter points (east, south, west, north order) to distance in ring radii; `lyingScore(stones)` = points for the team nearest the button. |
| `vision.js` | ES module. `detectHouse` (colour labels: 1 blue, 2 red, 3 pale; ray-casts from red seeds for the pale band and blue rim, 64 directions), `detectTape`, `findStones` (changed red/blue blobs vs empty background), `frameMotion`, `chroma`. |
| `celebration.js` | `drawCurlScene(ctx, team, seconds)`: the "GOOD CURL!" animation on a 720×360 canvas. Silent, dismissible, still version for reduced motion. |
| `theme.css`, `bands.svg` | Shared look for `index.html`, `vision.html` and `animations.html` (`vision.html` loads upstream's `game.css` layout first, then a dark variant of the bands in its own `<style>`): slanted navy → electric blue → cyan → frost bands with film grain, square corners, italic heavy headings. Colours are CSS variables in `:root`; canvas code repeats the same hex values. `target.html`, the vision sample frame and the overlay outlines keep their own colours on purpose: the detector reads the red/pale/blue house, so don't restyle them. |
| `animations.html` | Card view of the animation catalogue: parses `docs/animation-catalogue.md` at load (edit the doc, not the page), one MLF project still per card from `assets/projects/`, narrator lines, plain mode, team swap, and a lane-screen player (←/→, optional offline `speechSynthesis`). |
| `docs/animation-catalogue.md` | Planned bowling-TV-style reactions (per-shot, per-end, streaks) with trigger rules: Now / Cam+ / Op. |

## Domain rules (keep scoring correct)

- Six-end match, extra ends while tied. Only stones in or touching the house can score (World Curling R12).
- The team with the stone nearest the button scores one point per stone closer than the opponent's nearest stone. Tie for first = blank end.
- Good curl = a stone within 20% of the calibration ring radius.
- Live estimates stay separate from recorded match totals; skips agree the score before it is recorded.

## Storage keys

`localStorage` `curling-viewer.match.v1` (real match) and `curling-viewer.debug.v1` (debug rink). Practice-game scores are in memory only. Never mix them.

## Conventions

- Dense, terse JS in the existing style (short names, arrow functions, few comments). Match the surrounding code.
- Teams are the strings `'Red'` and `'Blue'`; the empty result is `{team:'Blank', points:0}`.
- Commits: one feature per commit, imperative sentence subject (see `git log`).
- Verify changes in the browser via the camera-free modes (`?debug=1`, `vision.html?game`, `vision.html` sample frame) before asking for a live-camera test.
