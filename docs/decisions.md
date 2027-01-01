# Decisions

Kept here because they are easy to undo by accident.

- Court sides stay amber and blue. Purple stays on primary buttons.
- GitHub Pages deep links use a `404.html` copy of the app, not HashRouter.
- TypeScript covers `src/domain` only.
- Native `alert` / `confirm` / `prompt` are banned. Confirms go through `askConfirm`.
- The service worker is hand-written. `vite-plugin-pwa` adds several hundred build packages, some with open advisories, for the same result.
- Production code reads and writes `localStorage` only in `src/data/db.js`.
