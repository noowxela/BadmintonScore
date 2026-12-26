# BadmintonScore agent notes

Offline Vite + React app served under `/BadmintonScore/` on GitHub Pages. All data is in `localStorage`, accessed through `src/data/db.js` and `src/data/repositories/`.

Before claiming a UI change is done, prove it with `.cursor/skills/verify-badminton-score/SKILL.md` (launch on port 4614, doctor, drive a mapped feature, keep evidence in `/tmp/verify-badminton-score-evidence/`, cleanup).

| Rule | Enforced by |
| --- | --- |
| The Pages deploy copies `dist/index.html` to `dist/404.html` so deep links and share links load | `npm run check:repo` (`scripts/check-repo.mjs`), run in CI |
| The router basename comes from `import.meta.env.BASE_URL`, never a hardcoded `/BadmintonScore` | `npm run check:repo`, run in CI |
| CI runs on pull requests and on pushes to `main` | `npm run check:repo`, run in CI |
| Lint, unit tests and build pass | `npm run lint`, `npm test`, `npm run build`, run in CI |
| Read and write stored data through `src/data/db.js` / repositories, not raw `localStorage` in components | Review only (currently true outside tests) |
