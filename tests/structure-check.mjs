/** Verify assembled output and locally served asset/fragment references. */
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync(process.execPath, [path.join(root, 'tools/assemble.mjs'), '--check'], { stdio: 'inherit' });
const html = await readFile(path.join(root, 'index.html'), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(ids.length, new Set(ids).size, 'Duplicate HTML IDs');
for (const [, value] of html.matchAll(/\b(?:aria-controls|aria-labelledby)="([^"]+)"/g)) {
  for (const id of value.split(/\s+/)) assert(ids.includes(id), `Missing ARIA target ${id}`);
}
for (const [, value] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
  if (value.startsWith('#')) assert(ids.includes(value.slice(1)), `Missing anchor ${value}`);
  else if (!/^(?:https?:|data:|mailto:)/.test(value)) await access(path.join(root, value));
}
const css = await readFile(path.join(root, 'styles.css'), 'utf8');
for (const [, asset] of css.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
  if (!/^(?:https?:|data:|#)/.test(asset)) await access(path.join(root, asset));
}
for (const name of ['header', 'about', 'work', 'projects', 'contact', 'footer']) {
  for (const extension of ['html', 'css', 'js']) await access(path.join(root, `components/${name}/${name}.${extension}`));
}
assert(!html.includes('Your name, email, and message are sent through EmailJS'), 'Implementation note exposed in form');
assert.equal((html.match(/assets\/technologies\//g) || []).length, 6, 'Six cube image faces expected');
assert(!html.includes('Back to top'), 'Removed back-to-top link should not be rendered');
console.log('PASS component structure, unique IDs, local assets, and accessible references.');
