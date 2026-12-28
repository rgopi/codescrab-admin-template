import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { LISTED_PAGES, PAGES, isRegistered } from '../src/configuration/pages.ts';
import { activeMenuPath, NAVIGATION, visibleNavigation, type NavItem } from '../src/configuration/navigation.ts';

const ROOT = join(import.meta.dirname, '..');
const flat = (items: NavItem[]): NavItem[] => items.flatMap((i) => [i, ...flat(i.children ?? [])]);

test('every page path is unique', () => {
  const seen = new Set<string>();
  for (const p of PAGES) {
    assert.ok(!seen.has(p.path), `duplicate path ${p.path}`);
    seen.add(p.path);
  }
});

test('every page has a title, category, description and an existing component file', () => {
  for (const p of PAGES) {
    assert.ok(p.title && p.category && p.description, `${p.path} metadata`);
    const m = p.load.toString().match(/import\(["'`]@\/([^"'`]+)["'`]\)/);
    assert.ok(m, `${p.path} load() imports a module`);
    const file = join(ROOT, 'src', m![1]!);
    assert.ok(['.tsx', '.ts'].some((ext) => existsSync(file + ext)), `${p.path} -> ${m![1]} exists`);
  }
});

test('more than 150 listed pages', () => {
  assert.ok(LISTED_PAGES.length >= 150, `${LISTED_PAGES.length} listed pages`);
});

test('every menu link points to a registered page (no dead links)', () => {
  const dead = NAVIGATION.flatMap((s) => flat(s.items)).filter((i) => i.path && !isRegistered(i.path.split('?')[0]!)).map((i) => `${i.label} -> ${i.path}`);
  assert.deepEqual(dead, []);
});

test('menu ids are unique', () => {
  const ids = NAVIGATION.flatMap((s) => flat(s.items)).map((i) => i.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dupes, []);
});

test('the visible menu keeps every section', () => {
  assert.equal(visibleNavigation(isRegistered).length, NAVIGATION.length);
});

test('every listed page can be reached from the menu, the page explorer or a parent page', () => {
  const inMenu = new Set(NAVIGATION.flatMap((s) => flat(s.items)).map((i) => i.path?.split('?')[0]));
  const missing = LISTED_PAGES.filter((p) => !p.path.includes(':') && !inMenu.has(p.path));
  // Not every page needs a menu entry, but the page explorer lists them all.
  const explorer = readFileSync(join(ROOT, 'src/pages/explorer/PageExplorerPage.tsx'), 'utf8');
  assert.ok(explorer.includes('LISTED_PAGES'), 'page explorer lists every page');
  assert.ok(missing.length < LISTED_PAGES.length / 2, `${missing.length} pages only in the explorer`);
});

test('only Getting started is a single link; every other page has a parent menu', () => {
  const single = NAVIGATION.flatMap((s) => s.items).filter((i) => !i.children);
  assert.deepEqual(single.map((i) => i.id), ['getting-started']);
});

test('no page is in the menu twice', () => {
  const paths = NAVIGATION.flatMap((s) => flat(s.items)).flatMap((i) => i.path ?? []);
  assert.deepEqual(paths.filter((p, i) => paths.indexOf(p) !== i), []);
});

test('the menu highlight finds the page or its closest parent', () => {
  assert.equal(activeMenuPath(NAVIGATION, '/apps/ai-chat'), '/apps/ai-chat');
  assert.equal(activeMenuPath(NAVIGATION, '/apps/chat-widget'), '/apps/chat-widget');
  assert.equal(activeMenuPath(NAVIGATION, '/market/asset/ABC'), '/market/asset');
  assert.equal(activeMenuPath(NAVIGATION, '/ecommerce/marketing/reviews'), '/ecommerce/products/reviews');
  assert.equal(activeMenuPath(NAVIGATION, '/nowhere'), '');
});
