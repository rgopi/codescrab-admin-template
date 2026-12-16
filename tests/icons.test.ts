import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { IconDefinition } from '../src/icons/registry/types.ts';

const ROOT = join(import.meta.dirname, '..');
const DIR = join(ROOT, 'src/icons/categories');
const icons: IconDefinition[] = [];
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.ts')).sort()) {
  const mod = (await import(pathToFileURL(join(DIR, f)).href)) as Record<string, unknown>;
  for (const v of Object.values(mod)) if (Array.isArray(v)) icons.push(...(v as IconDefinition[]));
}
const names = new Set(icons.map((i) => i.name));

test('at least 1000 icons', () => assert.ok(icons.length >= 1000, `${icons.length} icons`));

test('icon names are unique kebab-case', () => {
  const dupes = icons.map((i) => i.name).filter((n, i, a) => a.indexOf(n) !== i);
  assert.deepEqual(dupes, []);
  for (const i of icons) assert.match(i.name, /^[a-z0-9]+(-[a-z0-9]+)*$/, i.name);
});

test('icon drawings are unique', () => {
  const seen = new Map<string, string>();
  const dupes: string[] = [];
  for (const i of icons) {
    const key = i.body.replace(/\s+/g, ' ');
    if (seen.has(key)) dupes.push(`${i.name} = ${seen.get(key)}`);
    else seen.set(key, i.name);
  }
  assert.deepEqual(dupes, []);
});

test('icon bodies are safe, static SVG markup', () => {
  for (const i of icons) {
    assert.ok(i.body.startsWith('<'), `${i.name} body is markup`);
    assert.doesNotMatch(i.body, /<script|\son\w+=|javascript:|href=|<foreignObject|<image/i, i.name);
    const opened = (i.body.match(/<(path|circle|rect|g|ellipse|line|polyline|polygon)\b[^>]*[^/]>/g) ?? []).length;
    const closed = (i.body.match(/<\/(path|circle|rect|g|ellipse|line|polyline|polygon)>/g) ?? []).length;
    assert.equal(opened, closed, `${i.name} tags balanced`);
  }
});

test('every icon name used in the source exists', () => {
  const files: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(tsx?|ts)$/.test(e.name) && !p.includes(`icons${'\\'}categories`) && !p.includes('icons/categories')) files.push(p);
    }
  };
  walk(join(ROOT, 'src'));
  const missing = new Set<string>();
  for (const f of files) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/\bicon(?:=|:\s*)["']([a-z0-9-]+)["']|<Icon\s+name=["']([a-z0-9-]+)["']/g)) {
      const n = m[1] ?? m[2]!;
      if (!names.has(n)) missing.add(`${n} (${f.slice(ROOT.length + 1)})`);
    }
  }
  assert.deepEqual([...missing], []);
});
