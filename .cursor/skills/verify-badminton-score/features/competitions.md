# Competitions

Competition covers team matches (men's singles, men's doubles, mixed doubles with a tie score), knockout brackets (byes, optional bronze match, shareable link) and group-stage leagues with tables and a court timetable. The LAKSA BOWL example loads from the home page.

## Sub-features

- `comp-team` sets up and plays a team tie.
- `comp-team-reopen` reopens a team match from `Upcoming Team Matches` with its results, and removes it there once finished.
- `comp-knockout` creates a bracket and plays matches.
- `comp-league` creates a league, enters group results, shows tables.
- `comp-example` opens the LAKSA BOWL 5.0 example.
- `comp-share` shares a bracket link.

## How to get to it (user POV)

- On the home page choose `Competition`, then Team match, Knockout or League.
- Choose the LAKSA BOWL banner on the home page.

## Driving it with verify-web

Preconditions:

- The instance is healthy.

- **Example.** Click the LAKSA BOWL banner (`img[alt="LAKSA BOWL 2026"]` or its container). The league dashboard opens under `/league/`.
- **Team match, reopened.** `Competition` → `Friendly Match`, set up two games with players, `Start Recording Match Score`, play and save the first. Click the header title: Upcoming shows one entry, `In Progress (1/2)`. Open it: the result and tie score are there. Repeat after `$V browser goto history` and `Back`. Start a second team match and switch between the two: each keeps its own results.
- **Team match, finished.** Play the last game and choose `Finish & Save Team Match`. `badminton_team_match_history` has one more record, and `badminton_saved_configs` no longer has that match but still has the other.
- **Team match, stored copies differ.** Export a backup with two results, Replace with an earlier one that has one, then Merge the first: the dashboard and Upcoming both show two results, also after two reloads.
- **Knockout.** Open Competition → Knockout, add players, create. The bracket shows under `/knockout/<id>`.
- **Proof.** Screenshots of the dashboard/bracket plus stored tournaments in `localStorage.badminton_knockout_tournaments`.

## Gotchas

- Match, bracket and league screens are immersive (no header).
- Opening `/team-dashboard` with no tie redirects home.
- Drag and drop (schedule ordering) is not supported by the driver's mouse commands beyond single clicks.
