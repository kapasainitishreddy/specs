import { cp, mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const item of ['index.html', 'home.html', 'home.webmanifest', 'icon.svg', 'app.webmanifest', 'sw.js', 'src']) {
  const source = path.join(root, item);
  try { await stat(source); await cp(source, path.join(out, item), { recursive: true }); }
  catch { /* Optional static item. */ }
}
for (const item of ['lens-native/Assets/Fonts/Atkinson Hyperlegible Next.ttf', 'lens-native/vendor/Atkinson-Hyperlegible-Next-OFL.txt']) {
  const destination = path.join(out, item);
  await mkdir(path.dirname(destination), { recursive: true });
  await cp(path.join(root, item), destination);
}
console.log(`Built SPECS static app into ${out}`);
