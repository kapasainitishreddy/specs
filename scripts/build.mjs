import { cp, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const item of ['index.html', 'icon.svg', 'app.webmanifest', 'sw.js', 'src']) {
  const source = path.join(root, item);
  try { await stat(source); await cp(source, path.join(out, item), { recursive: true }); }
  catch { /* Optional static item. */ }
}
console.log(`Built SPECS static app into ${out}`);
