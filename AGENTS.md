# BadmintonScore agent notes

Offline Vite + React app served under `/BadmintonScore/` on GitHub Pages. All data is in `localStorage`, accessed through `src/data/db.js` and `src/data/repositories/`.

Before claiming a UI change is done, prove it with `.cursor/skills/verify-badminton-score/SKILL.md` (launch on port 4614, doctor, drive a mapped feature, keep evidence in `/tmp/verify-badminton-score-evidence/`, cleanup).

| Rule | Enforced by |
| --- | --- |
| Pages deploy copies `dist/index.html` to `dist/404.html`; Vite base is `/BadmintonScore/`; router basename comes from `import.meta.env.BASE_URL` | `npm run check:repo` |
| CI runs `check:repo`, lint, typecheck, test, and build on pull requests and on pushes to `main` | `.github/workflows/ci.yml`, `npm run check:repo` |
| Domain TypeScript typechecks | `npm run typecheck` |
| Game winner is first to 21 with a 2-point margin, capped at 30 | `src/domain/scoring.ts`, `src/domain/__tests__/scoring.test.js` |
| Court sides stay distinct from each other and from the primary colour | `src/styles/__tests__/tokens.test.js` |
| No `alert` / `confirm` / `prompt`; production `localStorage` only in `src/data/db.js` | ESLint |
| A blocked store write does not throw | `src/utils/__tests__/storage.test.js` |
| Node 24 | `package.json` `engines`, `.nvmrc`, `npm run check:repo` |

Open product decisions: `docs/open.md`. Design decisions: `docs/decisions.md`.
