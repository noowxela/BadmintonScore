// Vite plugin: after a build, writes dist/sw.js from src/sw.js with the list of built files
// and a version made from their contents. Any changed file gives a new version, which is what
// makes browsers fetch the update.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const offlineCache = () => {
  let config;
  return {
    name: 'offline-cache',
    apply: 'build',
    configResolved(resolved) {
      config = resolved;
    },
    closeBundle() {
      const outDir = path.resolve(config.root, config.build.outDir);
      // A failed build can get here without an output folder.
      if (!fs.existsSync(path.join(outDir, 'index.html'))) return;

      const source = fs.readFileSync(path.join(config.root, 'src/sw.js'), 'utf8');
      const files = fs.readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile())
        .map(entry => path.relative(outDir, path.join(entry.parentPath, entry.name)).split(path.sep).join('/'))
        .filter(file => file !== 'sw.js' && !path.basename(file).startsWith('.'))
        .sort();

      const hash = createHash('sha256').update(source);
      for (const file of files) hash.update(file).update(fs.readFileSync(path.join(outDir, file)));

      fs.writeFileSync(path.join(outDir, 'sw.js'), source
        .replace('__VERSION__', hash.digest('hex').slice(0, 12))
        .replace('__FILES__', JSON.stringify(files, null, 2)));
    },
  };
};

export default offlineCache;
