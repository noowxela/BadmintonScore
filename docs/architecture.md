# Architecture

Client-only React app. Vite builds with `base: '/BadmintonScore/'`. GitHub Pages serves that folder. There is no backend and no `.env`.

## Runtime

- `src/main.jsx` mounts React Router with `import.meta.env.BASE_URL`.
- Match session state lives in `src/state/MatchSessionContext.jsx`.
- Stored data goes through `src/data/db.js` and `src/data/repositories/`. A blocked write is logged and skipped.
- Domain rules that are shared (ids, match shape, team-tie scoring, knockout write-back, league creation, game winner) live in `src/domain/`.
- Laksa teams and group results live in `src/data/examples/laksaBowl.json`. `laksaBowl50.js` builds the example from that file.

## Design

Railway-style dark surfaces. Purple is reserved for primary buttons. The two court sides stay amber and blue so a match stays readable. Cards stay flat with a 1px border.

## Deploy

Pushing `main` runs `.github/workflows/deploy.yml`: build, then `cp dist/index.html dist/404.html` so a refreshed subpath still loads the app. GitHub Pages still returns HTTP 404 for those deep links.
