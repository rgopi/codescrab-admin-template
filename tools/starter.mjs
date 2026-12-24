/**
 * Makes a clean project from the template: the layout, themes, languages,
 * roles, a login page and one sample page. Only files those need are copied,
 * so the copy is small and always matches the current template.
 *
 *   npm run starter -- ../my-app
 */
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const OVERLAY = join(ROOT, 'tools', 'starter');
const target = resolve(process.argv[2] ?? join(ROOT, 'starter-app'));

if (existsSync(target) && readdirSync(target).length) {
  console.error(`The folder ${target} is not empty. Choose a new or empty folder.`);
  process.exit(1);
}

/** Files that replace the template's own, by their path under src/. */
const overlay = new Map([
  ['configuration/pages.ts', 'pages.ts'],
  ['configuration/navigation.ts', 'navigation.ts'],
  ['pages/HomePage.tsx', 'HomePage.tsx'],
  ['pages/authentication/LoginPage.tsx', 'LoginPage.tsx'],
].map(([to, from]) => [join(SRC, to), join(OVERLAY, from)]));

const sourceOf = (file) => overlay.get(file) ?? file;
const isFile = (file) => overlay.has(file) || (existsSync(file) && statSync(file).isFile());
function resolveImport(spec, from) {
  const base = spec.startsWith('@/') ? join(SRC, spec.slice(2)) : spec.startsWith('.') ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  const found = [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts')].find(isFile);
  if (!found) throw new Error(`Cannot find "${spec}", imported by ${relative(ROOT, from)}.`);
  return found;
}

// Follow every import from the entry file.
const files = new Set();
const icons = join(SRC, 'icons', 'categories');
// The icon files are loaded by pattern, so no import names them.
const queue = [join(SRC, 'main.tsx'), ...readdirSync(icons).map((name) => join(icons, name))];
while (queue.length) {
  const file = queue.pop();
  if (files.has(file)) continue;
  files.add(file);
  if (!/\.(tsx?|css)$/.test(file)) continue;
  // Comments can hold example imports.
  const text = readFileSync(sourceOf(file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const [, spec] of text.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*|@import\s+)['"]([^'"]+)['"]/g)) {
    const next = resolveImport(spec, file);
    if (next) queue.push(next);
  }
}

const write = (path, content) => {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
};
for (const file of files) {
  const to = join(target, relative(ROOT, file));
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(sourceOf(file), to);
}
for (const name of ['index.html', 'tsconfig.json', 'vite.config.ts']) copyFileSync(join(ROOT, name), join(target, name));
cpSync(join(ROOT, 'public'), join(target, 'public'), {
  recursive: true,
  // The flag and media files belong to demo pages.
  filter: (from) => !['flags', 'assets'].includes(relative(join(ROOT, 'public'), from).split(sep)[0]),
});

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const { dev, build, preview, typecheck } = pkg.scripts;
write(join(target, 'package.json'), `${JSON.stringify({ ...pkg, name: 'my-admin', description: 'Admin application', scripts: { dev, build, preview, typecheck } }, null, 2)}\n`);
write(join(target, '.gitignore'), 'node_modules\ndist\n.vite\n*.local\n.env\n.DS_Store\nThumbs.db\n*.log\n');
copyFileSync(join(OVERLAY, 'README.md'), join(target, 'README.md'));

console.log(`Starter created in ${target}`);
console.log(`${files.size} source files copied. Next:\n  cd "${target}"\n  npm install\n  npm run dev`);
