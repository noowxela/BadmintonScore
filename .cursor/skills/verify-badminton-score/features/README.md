# BadmintonScore verification map

This directory is the maintained source for verifying the user-facing behaviour of BadmintonScore. Read this index before driving the app, then use the matching feature file as the recipe.

## Baseline preconditions

- Launch an isolated instance with `.cursor/skills/verify-badminton-score/scripts/verify-web.cjs launch` (production build via `vite preview`, default port 4614, URL `http://127.0.0.1:4614/BadmintonScore/`).
- Run `verify-web.cjs doctor` and require `"ok": true`.
- Fresh Chrome profile: no match history, roster or drafts. The LAKSA BOWL example is created from the home page.
- Never drive an instance that this verification run did not start.

## Driving conventions

- Start every recipe with `$V browser goto` unless its preconditions say otherwise.
- Home cards are `div.nav-card`; click them by their `h3` text through `browser eval`.
- `V` means `.cursor/skills/verify-badminton-score/scripts/verify-web.cjs`.
- Routes are paths under `/BadmintonScore/`.
- Do not remove proof artifacts during cleanup.

## Proof and skip reporting

- Capture the user action and the resulting state, not only the final screen.
- UI proof includes a screenshot with the BadmintonScore header or scoreboard visible, plus visible text.
- Stored-data proof reads `localStorage` with `browser eval` and checks the History page.
- Record the feature ID and entry point used with every artifact.
- Report an unreachable path with the attempted command and the unmet precondition. Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the user-visible behaviour. It then uses exactly four H2 sections in this order: `Sub-features`, `How to get to it (user POV)`, `Driving it with verify-web`, `Gotchas`.

## Features

- [Quick match scoring](./quick-match.md) covers setting up a singles or doubles game, scoring to 21, undo, saving, and seeing it in History.
- [History and statistics](./history-stats.md) covers past games and win/loss totals.
- [Players roster](./players.md) covers adding players, aliases and merging.
- [Competitions](./competitions.md) covers team matches, knockout brackets and the league (LAKSA BOWL example).
- [Backup](./backup.md) covers exporting and importing the JSON backup.
- [Offline](./offline.md) covers opening and scoring with no network.
