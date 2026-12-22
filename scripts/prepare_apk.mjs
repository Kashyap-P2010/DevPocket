// Copies offline public/ shell and src/ ESM modules into dist-web/ for Capacitor Android
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'dist-web');

function copyRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const ent of fs.readdirSync(src, { withFileTypes: true })) {
    const sp = path.join(src, ent.name);
    const dp = path.join(dst, ent.name);
    if (ent.isDirectory()) copyRecursive(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

export function buildWebBundle() {
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  copyRecursive(path.join(ROOT, 'public'), OUT_DIR);
  copyRecursive(path.join(ROOT, 'src'), path.join(OUT_DIR, 'src'));
  return OUT_DIR;
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
if (isCli) {
  const dir = buildWebBundle();
  process.stdout.write(`Prepared dist-web bundle at ${dir}\n`);
}
