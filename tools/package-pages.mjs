/** Stage the static runtime files for a GitHub Pages artifact. */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist', 'pages');
const html = await readFile(path.join(root, 'index.html'), 'utf8');
// Copy scripts referenced by the built page, not source HTML or archived backups.
const scripts = [...new Set(
  [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)]
  .map(([, source]) => source)
    .filter(source => !/^(?:[a-z]+:)?\/\//i.test(source) && !source.startsWith('/'))
)];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all([
  cp(path.join(root, 'index.html'), path.join(output, 'index.html')),
  cp(path.join(root, 'styles.css'), path.join(output, 'styles.css')),
  cp(path.join(root, 'assets'), path.join(output, 'assets'), { recursive: true }),
  ...['app.js', 'config.js', 'theme.js', ...scripts].map(async file => {
    const destination = path.join(output, file);
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(path.join(root, file), destination);
  })
]);
// Tell GitHub Pages to serve the static asset tree without running Jekyll.
await writeFile(path.join(output, '.nojekyll'), '');
console.log(`Prepared GitHub Pages artifact at ${path.relative(root, output)}.`);
