# History and statistics

History lists saved quick matches and team matches. Statistics shows win/loss totals per player under the canonical roster name.

## Sub-features

- `history-list` lists saved matches with date, players and score.
- `history-tabs` switches between quick matches and team matches.
- `stats-table` shows per-player totals.
- `history-empty` shows an empty state when nothing is saved.

## How to get to it (user POV)

- On the home page choose `History` or `Statistics`.
- After saving a match the app opens History.

## Driving it with verify-web

Preconditions:

- The instance is healthy. Save at least one quick match first (see `quick-match.md`) for the populated state.

- **Empty.** Fresh profile: open `History`; it shows no matches.
- **Populated.** After saving Ali 21–0 Ben, open History. `$V browser text` contains `Quick Matches (1)` and `21-0`.
- **Stats.** Open `Statistics` from home. Ali has 1 win, Ben 1 loss.
- **Proof.** Screenshots plus `$V browser eval "localStorage.getItem('badminton_match_history')"`.

## Gotchas

- Dates are shown in the browser locale.
- Aliases are merged into the canonical player name in statistics.
