import { mkdir, copyFile, cp, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const dest = path.join(root, 'assets/vendor');
await mkdir(dest, { recursive: true });
async function copyFirst(candidates, target) {
  for (const candidate of candidates) {
    const source = path.join(root, 'node_modules', candidate);
    try { await access(source); } catch { continue; }
    await copyFile(source, path.join(dest, target));
    return;
  }
  throw new Error(`Missing vendor source: ${candidates.join(', ')}`);
}
await copyFirst(['markdown-it/dist/browser/markdown-it.umd.min.js', 'markdown-it/dist/markdown-it.min.js'], 'markdown-it.min.js');
await copyFirst(['markdown-it/LICENSE'], 'LICENSE-markdown-it.txt');
await copyFirst(['katex/dist/katex.min.js'], 'katex.min.js');
await copyFirst(['katex/dist/katex.min.css'], 'katex.min.css');
await copyFirst(['katex/LICENSE'], 'LICENSE-katex.txt');
await cp(path.join(root, 'node_modules/katex/dist/fonts'), path.join(dest, 'fonts'), { recursive: true });
await copyFirst(['markdown-it-texmath/texmath.js'], 'texmath.js');
await copyFirst(['markdown-it-texmath/css/texmath.css'], 'texmath.css');
await copyFirst(['markdown-it-texmath/license.txt'], 'LICENSE-texmath.txt');
console.log('Browser dependencies copied to assets/vendor.');
