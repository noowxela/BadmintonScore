# Architecture

Client-only React app. Vite builds with `base: '/BadmintonScore/'`. GitHub Pages serves that folder. There is no backend and no `.env`.

## Runtime

- `src/main.jsx` mounts React Router with `import.meta.env.BASE_URL`.
- Match session state lives in `src/state/MatchSessionContext.jsx`.
- Stored data goes through `src/data/db.js` and `src/data/repositories/`. A blocked write is logged and skipped.
- Domain rules that are shared (ids, match shape, team-tie scoring, knockout write-back, league creation, game winner) live in `src/domain/`.
- Laksa teams and group results live in `src/data/examples/laksaBowl.json`. `laksaBowl50.js` builds the example from that file.

## Offline

`src/sw.js` is the service worker. `scripts/offline-cache.js` writes it to `dist/sw.js` at the end of each build, with the list of built files and a version made from their contents. The first visit saves every file; after that the app, including any subpath, opens from that copy. Google Fonts are saved as they load, and the app falls back to system fonts without them.

After a deploy, the next visit still shows the saved version while the new one downloads, and the visit after that shows the new one. Open pages are never reloaded, so a deploy cannot interrupt a game. There is no service worker in `npm run dev`.

The QR code in the share window comes from `api.qrserver.com` and still needs a network.

## Design

Railway-style dark surfaces. Purple is reserved for primary buttons. The two court sides stay amber and blue so a match stays readable. Cards stay flat with a 1px border.

## Deploy

Pushing `main` runs `.github/workflows/deploy.yml`: build, then `cp dist/index.html dist/404.html` so a refreshed subpath still loads the app. GitHub Pages still returns HTTP 404 for those deep links.
