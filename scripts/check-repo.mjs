#!/usr/bin/env node
// Repo guardrails run by CI (.github/workflows/ci.yml) and locally with `npm run check:repo`.
// 1. GitHub Pages SPA fallback: the deploy workflow must copy dist/index.html to dist/404.html,
//    otherwise refreshing or sharing a subpath (/BadmintonScore/history, bracket share links) breaks.
// 2. The router basename comes from Vite's base (import.meta.env.BASE_URL), not a hardcoded path.
// 3. CI runs on pushes to main as well as pull requests.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const errors = [];

const deploy = read('.github/workflows/deploy.yml');
if (!/cp\s+dist\/index\.html\s+dist\/404\.html/.test(deploy)) {
  errors.push('.github/workflows/deploy.yml: missing "cp dist/index.html dist/404.html" (GitHub Pages SPA fallback for deep links and share links)');
}

const main = read('src/main.jsx');
const basename = main.match(/<BrowserRouter[^>]*basename=\{([^}]*)\}/);
if (!basename) errors.push('src/main.jsx: BrowserRouter must set basename from import.meta.env.BASE_URL');
else if (!/basename\b/.test(basename[1]) || !/import\.meta\.env\.BASE_URL/.test(main)) {
  errors.push('src/main.jsx: router basename must be derived from import.meta.env.BASE_URL (vite.config.js "base"), not hardcoded');
}
if (/basename=["']\//.test(main)) errors.push('src/main.jsx: hardcoded router basename; use import.meta.env.BASE_URL');

const ci = read('.github/workflows/ci.yml');
if (!/^\s*push:/m.test(ci)) errors.push('.github/workflows/ci.yml: CI must also run on push to main');

if (errors.length) {
  console.error('check-repo failed:\n' + errors.map(e => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('check-repo ok: Pages SPA fallback, router basename, CI triggers');
