/**
 * Restores Snap's official Git LFS binaries required by the copied 5.25 Base
 * Template. It never overwrites SPECS project scene or custom scripts.
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SNAP_SAMPLES_SHA = 'ea277158a476bbd6b23eb7ebc634809912a7d069';
const lensRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const paths = [
  'Packages/Icons.lspkg',
  'Packages/InteractionKit.lspkg',
  'Packages/Motion.lspkg',
  'Packages/UIKit.lspkg',
  'Assets/Render/Echopark.hdr'
];

const command = (args) => execFileSync('git', args, { stdio: 'inherit', windowsHide: true });
const isLfsPointer = path => readFileSync(path).subarray(0, 48).toString('utf8')
  .startsWith('version https://git-lfs.github.com/spec/v1');

if (process.argv.includes('--list')) {
  console.log(JSON.stringify({ source: `https://github.com/specs-devs/samples/tree/${SNAP_SAMPLES_SHA}/Base%20Template`, paths }, null, 2));
  process.exit(0);
}

try { execFileSync('git', ['lfs', 'version'], { stdio: 'ignore' }); }
catch {
  console.error('Git LFS is required. Install it from https://git-lfs.com, then run git lfs install.');
  process.exit(2);
}

const dir = mkdtempSync(join(tmpdir(), 'specs-snap-base-'));
try {
  command(['clone', '--depth', '1', '--filter=blob:none', '--sparse', '--no-checkout', 'https://github.com/specs-devs/samples.git', dir]);
  command(['-C', dir, 'fetch', '--depth', '1', 'origin', SNAP_SAMPLES_SHA]);
  command(['-C', dir, 'sparse-checkout', 'set', 'Base Template']);
  command(['-C', dir, 'checkout', '--detach', SNAP_SAMPLES_SHA]);

  const sources = paths.map(relative => ({ relative, source: join(dir, 'Base Template', relative) }));
  for (const { relative, source } of sources) {
    if (!existsSync(source)) throw new Error(`Missing upstream asset: ${relative}`);
  }
  // A normal checkout already materializes the assets through the LFS smudge filter.
  if (sources.some(({ source }) => isLfsPointer(source))) {
    command(['-C', dir, 'lfs', 'pull', '--include=Base Template/Packages/*.lspkg,Base Template/Assets/Render/Echopark.hdr']);
  }
  for (const { relative, source } of sources) {
    if (isLfsPointer(source)) throw new Error(`Git LFS pointer not resolved: ${relative}`);
  }
  for (const { relative, source } of sources) {
    const destination = join(lensRoot, relative);
    mkdirSync(dirname(destination), { recursive: true });
    copyFileSync(source, destination);
    console.log(`Restored ${relative}`);
  }
  console.log('Official assets restored. Open SPECSFieldGuide.esproj in Lens Studio 5.25+.');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
