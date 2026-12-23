// Restores PWA PNG icons from committed base64 text (repo pushes are text-only).
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
for (const f of readdirSync(dir)) {
  if (!f.endsWith('.png.b64.txt')) continue;
  const out = join(dir, f.replace('.b64.txt', ''));
  if (!existsSync(out)) writeFileSync(out, Buffer.from(readFileSync(join(dir, f), 'utf8'), 'base64'));
}
console.log('icons ready');
