---
name: verify-badminton-score
description: Launch BadmintonScore (noowxela/BadmintonScore, offline Vite + React badminton scoring and club competition app) on an isolated port and drive it like a user in headless Chrome to prove a change works. Use after editing src/, index.html or vite.config.js, before claiming a BadmintonScore change is done, or when asked to verify quick match scoring, history, players, competitions, league or backup.
---

# Verify badminton-score

BadmintonScore is a static Vite + React app served under `/BadmintonScore/`, using React Router with real paths (`/BadmintonScore/setup`, `/BadmintonScore/match`, `/BadmintonScore/history`, …). There is no server or login: all data lives in this browser's `localStorage` (`badminton_match_history`, `badminton_current_match`, `badminton_players`, …). A fresh Chrome profile starts empty except for the built-in LAKSA BOWL example on the home page.

All commands run from the repo root. The driver is `.cursor/skills/verify-badminton-score/scripts/verify-web.cjs` (Node 22+, only the repo's own `npm ci`; browser commands need Chrome, override with `CHROME=/path/to/chrome`). Run it with no arguments to list commands. Settings are in `verify.config.json` next to `SKILL.md`.

```bash
V=.cursor/skills/verify-badminton-score/scripts/verify-web.cjs
```

Read `features/README.md` first, then the feature file for the behaviour you are proving.

## Launch

```bash
$V launch --port 4614 --evidence /tmp/verify-badminton-score-evidence
```

- Runs `npm run build`, then `vite preview` on `127.0.0.1:<port>` detached. Ready means `GET /BadmintonScore/` returns 200.
- Options: `--port` (default 4614), `--evidence` (default `/tmp/verify-badminton-score-evidence`), `--no-build`.
- State goes to `${VERIFY_STATE:-/tmp/verify-badminton-score-state.json}`. For a parallel run give each run its own `VERIFY_STATE`, port and evidence dir.
- `launch` refuses a port that already answers HTTP and a second launch while the state file's instance is alive.
- Chrome uses a fresh profile in the run dir, so `localStorage` starts empty every launch. `cleanup` deletes it.

## Doctor

```bash
$V doctor
```

Read-only. Prints JSON, exits non-zero when the instance is not worth driving: server pid alive, `GET /BadmintonScore/` is 200, the port is owned by our server (`ss`), HEAD at launch vs now (preview serves the build made at launch; relaunch after code changes).

## Drive

```bash
$V browser goto                                   # opens /BadmintonScore/
$V browser goto history                           # opens /BadmintonScore/history (deep link; preview serves index.html fallback? see Gotchas)
$V browser click 'input[placeholder="Player 1 Name"]'
$V browser fill 'input[placeholder="Player 1 Name"]' 'Ali'
$V browser click 'button.btn-score'               # first score button (left side)
$V browser text [SELECTOR]
$V browser aria [SELECTOR]
$V browser eval "localStorage.getItem('badminton_match_history')"
$V browser screenshot NAME                        # -> <evidence>/NAME.png
$V browser viewport 390 844
$V browser console
```

Home cards (`Quick Match`, `Competition`, `History`, `Statistics`, `Players`, `Backup`) are `div.nav-card` elements with an `h3`, not buttons or links, so click them by text:

```bash
$V browser eval "[...document.querySelectorAll('.nav-card')].find(e=>e.innerText.includes('Quick Match')).click()"
$V browser eval "[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Start Match').click()"
```

Stable handles: setup inputs `input[placeholder="Player 1 Name"]`, `"Player 2 Name"` (doubles adds `"Player 3 Name"`, `"Player 4 Name"`); `Singles` / `Doubles` buttons; `Start Match`; scoreboard `button.btn-score` (left, right); `Undo`; `Save Match` after a winner; header `Back`.

## Evidence

```bash
$V evidence quick-match-history.txt "$($V browser eval "localStorage.getItem('badminton_match_history')")"
```

- Evidence goes to the `--evidence` directory (default `/tmp/verify-badminton-score-evidence`), outside the run dir, so cleanup keeps it. `cleanup` copies recorded console errors there as `console-errors.jsonl`.
- Proof standard: click the real controls, capture before + after screenshots and visible text, and confirm the side effect in `localStorage` (e.g. the saved match in `badminton_match_history`) and on the History page.
- No external services: nothing is mocked.

## Cleanup

```bash
$V cleanup
```

Stops only the Chrome and preview processes recorded by this run's `launch` (plus children), deletes the run dir under `/tmp` (and its browser profile with the test data), removes the state file, and reports leftovers. It never deletes the evidence directory and lists what remains. Never kill processes by name.

## Helpers

- `.cursor/skills/verify-badminton-score/scripts/verify-web.cjs` — executable Node script, the only helper. Commands: `launch`, `doctor`, `browser <goto|eval|click|click-at|fill|select|press|text|aria|screenshot|upload|downloads|console|viewport>`, `http`, `evidence`, `cleanup`, `status`.
- `.cursor/skills/verify-badminton-score/verify.config.json` — port, build/serve commands, base path, ready selector.
