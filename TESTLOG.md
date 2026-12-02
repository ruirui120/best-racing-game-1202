# TESTLOG — Lantern Sound (best-racing-game-1202)

Game: "Lantern Sound", an original three-lap coastal Grand Prix ("Beacon Run"
circuit, Twin-Isle, 6 cars, 5 AI rivals, beacon boost, lighthouse landmarks).
Built in a fresh Codex session (gpt-6.2-astra, max effort) that started after
the bounty opened; the session hit its ChatGPT usage limit during final
packaging, so the checks below were run independently from the finished files
and this log was written by the parent agent.

## main.ts / dossier
- `MAKEFUN_OUTPUT_DIR=/tmp/racing-out node main.ts` → exit 0. /output holds
  game/ (12 files), screenshots/ (3 files) and dossier.json (738,414 bytes,
  under the 1.5 MiB cap).
- Ran main.ts a second time to /tmp/racing-out2: dossier.json byte-identical
  to the first run (deterministic; the grader runs it twice).

## Play test (headless Chrome for Testing, served locally)
- Served game/ on http://127.0.0.1:4173 and loaded `?shot=play&seed=1` at
  1280x720: the game rendered with no Uncaught JS errors (only Chrome's own
  component-updater noise in stderr). Independent render matches the submitted
  2-play.jpg frame for frame (LAP 2/3, 203 km/h, FINISH gantry, 5 rivals).
- Screenshots are staged deterministically from the game's own code
  (game/shots.js replays the same driving inputs at a fixed seed for
  start/play/end), not edited or borrowed.

## What the screenshots show
- 1-start.jpg: title screen, full Beacon Run track overview, lighthouse,
  chassis picker, LAP 1/3, POSITION 6/6, speed 000 km/h, circuit map.
- 2-play.jpg: mid-race, LAP 2/3, POSITION 4/6, race time 0:37.26, best lap
  0:19.39, speed 203 km/h, cars at the chequered FINISH gantry, minimap.
- 3-end.jpg: RACE RESULT, 3rd of 6 finishers, total 0:55.92, best lap 0:18.23,
  per-lap times, "Race again" button, cars crossing the finish line.
- All five required elements are visible: recognisable track, car, lap
  counter, speed readout, finish line that counts laps (LAP 2/3 and 3/3
  reached in the staged drives; results screen appears).

## Gate limits
- game/: 12 plain files, 76,984 bytes total, 0 symlinks; index.html under
  1 MiB. screenshots/: 3 JPEGs, 1280x720 each, 179,032 / 146,203 / 168,578
  bytes — all under 256 KiB. /output total well under 64 MiB / 1,000 entries.
- No network references: grep for http(s):// across game/ finds none; every
  script is a local file under game/; sounds are synthesised with WebAudio.
- Every game/*.js parses as a module (node --check). vendor/makefun-game.ts
  is byte-identical to the kit's copy.
- README.md filled from the template (owner ruirui120, repo
  best-racing-game-1202, referral code 31c18477, verified in-window).

## Not re-verified by hand
- Keyboard driving by a human hand (the staged autopilot drives through the
  same inputs; keyboard/mouse handlers are wired in game/controls.js).
