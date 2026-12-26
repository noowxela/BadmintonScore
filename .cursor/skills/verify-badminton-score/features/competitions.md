# Competitions

Competition covers team matches (men's singles, men's doubles, mixed doubles with a tie score), knockout brackets (byes, optional bronze match, shareable link) and group-stage leagues with tables and a court timetable. The LAKSA BOWL example loads from the home page.

## Sub-features

- `comp-team` sets up and plays a team tie.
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
- **Knockout.** Open Competition → Knockout, add players, create. The bracket shows under `/knockout/<id>`.
- **Proof.** Screenshots of the dashboard/bracket plus stored tournaments in `localStorage.badminton_knockout_tournaments`.

## Gotchas

- Match, bracket and league screens are immersive (no header).
- Opening `/team-dashboard` with no tie redirects home.
- Drag and drop (schedule ordering) is not supported by the driver's mouse commands beyond single clicks.
