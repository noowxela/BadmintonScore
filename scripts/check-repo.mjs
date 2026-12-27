#!/usr/bin/env node
// Repo guardrails run by CI (.github/workflows/ci.yml) and locally with `npm run check:repo`.
// 1. GitHub Pages SPA fallback: the deploy workflow must copy dist/index.html to dist/404.html,
//    otherwise refreshing or sharing a subpath (/BadmintonScore/history, bracket share links) breaks.
// 2. The router basename comes from Vite's base (import.meta.env.BASE_URL), not a hardcoded path.
// 3. Vite is served under /BadmintonScore/.
// 4. CI runs on pull requests and on pushes to main, and includes typecheck.
// 5. Docs match the Node 24 engine and the CI jobs.
// 6. Stale agent-facing instruction files stay out of the tree.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const exists = (f) => fs.existsSync(path.join(root, f));
const errors = [];

const deploy = read('.github/workflows/deploy.yml');
if (!/cp\s+dist\/index\.html\s+dist\/404\.html/.test(deploy)) {
  errors.push('.github/workflows/deploy.yml: missing "cp dist/index.html dist/404.html" (GitHub Pages SPA fallback for deep links and share links)');
}

const vite = read('vite.config.js');
if (!/base:\s*['"]\/BadmintonScore\/['"]/.test(vite)) {
  errors.push("vite.config.js: base must stay '/BadmintonScore/' for GitHub Pages");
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
if (!/^\s*pull_request:/m.test(ci)) errors.push('.github/workflows/ci.yml: CI must run on pull requests');
if (!/npm run typecheck/.test(ci)) errors.push('.github/workflows/ci.yml: CI must run npm run typecheck');
if (!/npm run lint/.test(ci)) errors.push('.github/workflows/ci.yml: CI must run npm run lint');
if (!/npm test/.test(ci)) errors.push('.github/workflows/ci.yml: CI must run npm test');
if (!/npm run build/.test(ci)) errors.push('.github/workflows/ci.yml: CI must run npm run build');
if (!/npm run check:repo/.test(ci)) errors.push('.github/workflows/ci.yml: CI must run npm run check:repo');

const pkg = JSON.parse(read('package.json'));
if (pkg.engines?.node !== '>=24') errors.push('package.json: engines.node must be >=24');
if (read('.nvmrc').trim() !== '24') errors.push('.nvmrc: must be 24');

const readme = read('README.md');
if (/Node\.js 20/.test(readme) || /Requires Node\.js 20/.test(readme)) {
  errors.push('README.md: Node requirement is stale; this repo requires Node.js 24+');
}
if (!/Node\.js 24/.test(readme)) errors.push('README.md: must state the Node.js 24 requirement');
if (!/lint/.test(readme) || !/typecheck/.test(readme) || !/test/.test(readme) || !/build/.test(readme)) {
  errors.push('README.md: must mention lint, typecheck, test, and build');
}

if (exists('docs/setup.md')) {
  const setup = read('docs/setup.md');
  if (/Node\.js 20/.test(setup)) errors.push('docs/setup.md: Node requirement is stale; this repo requires Node.js 24+');
}

const banned = [
  'docs/review-2026-10.md',
  'docs/setup.md',
  '.agents/skills/skill-creator/SKILL.md',
  '.agents/skills/frontend-design/SKILL.md',
  '.cursor/commands/onboard.md',
  '.opencode/agents/review.md',
];
for (const file of banned) {
  if (exists(file)) errors.push(`${file}: stale or unrelated agent-facing file must stay deleted`);
}

if (errors.length) {
  console.error('check-repo failed:\n' + errors.map(e => '  - ' + e).join('\n'));
  process.exit(1);
}
console.log('check-repo ok: Pages SPA fallback, router basename, Vite base, CI jobs, Node 24 docs, pruned agent files');
