# Open items

Alex still needs to decide:

- Audience, live league scoring, and sync
- Whether real names in the Laksa data and posters stay public
- Best-of-three
- Whether the official name stays BadmintonScore

Known limits:

- GitHub Pages returns HTTP 404 for deep links even though `404.html` loads the app.
- A blocked `localStorage` write is skipped, so the on-screen score can be ahead of storage.
- Scoring is a single game to 21.
- A new league starts with pending group ties and no knockout events until those events are added.
- Opening `/team-dashboard` with no tie redirects home.
