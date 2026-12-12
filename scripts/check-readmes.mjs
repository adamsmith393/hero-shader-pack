// Fails if any src/shaders/<name>/README.md lacks a required `##` heading or has them out of order.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REQUIRED = ['What it is', 'Use it for', 'Usage', 'Fallback', 'GPU cost', 'Gotchas'];
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'shaders');

const shaders = readdirSync(root, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(resolve(root, d.name, 'index.ts')));

const errors = [];
for (const { name } of shaders) {
  const file = resolve(root, name, 'README.md');
  if (!existsSync(file)) { errors.push(`${name}: README.md missing`); continue; }
  const text = readFileSync(file, 'utf8');
  const headings = [...text.matchAll(/^## (.+?)\s*$/gm)].map((m) => m[1]);
  const missing = REQUIRED.filter((h) => !headings.includes(h));
  if (missing.length) { errors.push(`${name}: missing heading(s): ${missing.join(', ')}`); continue; }
  const found = headings.filter((h) => REQUIRED.includes(h));
  if (found.join('|') !== REQUIRED.join('|')) {
    errors.push(`${name}: headings out of order (got ${found.join(' > ')})`);
  }
  const cost = text.split(/^## GPU cost\s*$/m)[1]?.split(/^## /m)[0]?.trim();
  if (cost !== 'TBD (measured by Adam).') errors.push(`${name}: GPU cost must be exactly "TBD (measured by Adam)."`);
}

if (errors.length) {
  console.error(errors.map((e) => `check-readmes: ${e}`).join('\n'));
  process.exit(1);
}
console.log(`check-readmes: ${shaders.length} shader README(s) ok`);
