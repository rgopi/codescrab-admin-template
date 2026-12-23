import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import records from '../src/services/mockApi/data/records.json' with { type: 'json' };
import { mockFetch } from '../src/services/mockApi/mockFetch.ts';
import type { ApiRecord, PagedResponse } from '../src/services/mockApi/recordsHandler.ts';
import { filterTasks, isOverdue, NO_FILTERS, sortTasks, taskCounts } from '../src/pages/business/taskFilters.ts';
import { matches, moveTodo, progress, TODO_LISTS } from '../src/pages/apps/todo.ts';
import { searchResults } from '../src/pages/search/search.ts';
import { NAVIGATION, type NavItem } from '../src/configuration/navigation.ts';

const ROOT = join(import.meta.dirname, '..');
const get = async (query: string) => {
  const res = await mockFetch(`/api/records${query}`);
  return { status: res.status, body: (await res.json()) as PagedResponse<ApiRecord> & { errors?: Record<string, string[]> } };
};

test('200 complete, unique records with safe demo contacts', () => {
  assert.equal(records.length, 200);
  assert.equal(new Set(records.map((r) => r.id)).size, 200);
  assert.equal(new Set(records.map((r) => r.email)).size, 200);
  for (const r of records) {
    assert.match(r.email, /@yourdomain\.com$/, `${r.id} email`);
    assert.match(r.phone, /X{4,}/, `${r.id} phone is a placeholder`);
    assert.ok(!Number.isNaN(Date.parse(r.created_at)), `${r.id} date`);
  }
});

test('records API pages without gaps or repeats', async () => {
  const ids: number[] = [];
  for (let page = 1; page <= 8; page++) ids.push(...(await get(`?page=${page}&per_page=25&sort=name`)).body.data.map((r) => r.id));
  assert.equal(new Set(ids).size, 200);
  const { body } = await get('?page=2&per_page=25');
  assert.deepEqual(body.meta, { current_page: 2, per_page: 25, total: 200, last_page: 8 });
  assert.ok(body.links.prev && body.links.next);
});

test('records API filters, sorts and clamps the page', async () => {
  const { body } = await get('?status=active&sort=amount&direction=desc&per_page=200');
  assert.equal(body.meta.total, records.filter((r) => r.status === 'active').length);
  assert.ok(body.data.every((r, i, a) => r.status === 'active' && (i === 0 || a[i - 1]!.amount >= r.amount)));
  assert.equal((await get('?page=99&per_page=50')).body.meta.current_page, 4);
  assert.equal((await get('?search=no-such-person')).body.meta.total, 0);
});

test('records API answers bad input with 422 and simulated failures with 500', async () => {
  const bad = await get('?sort=password');
  assert.equal(bad.status, 422);
  assert.ok(bad.body.errors?.sort);
  assert.equal((await get('?simulate=error')).status, 500);
});

const task = (id: string, over: object) => ({ id, title: id, status: 'todo', priority: 'low', assignee: 'e1', dueIn: 3, ...over }) as Parameters<typeof filterTasks>[0][number];

test('task filters, order and counts', () => {
  const list = [task('late', { dueIn: -2 }), task('late but done', { dueIn: -5, status: 'done' }), task('today', { dueIn: 0, priority: 'urgent', status: 'doing' })];
  assert.ok(!isOverdue(list[1]!));
  assert.deepEqual(filterTasks(list, { ...NO_FILTERS, due: 'overdue' }).map((t) => t.id), ['late']);
  assert.deepEqual(filterTasks(list, { ...NO_FILTERS, status: 'active' }).map((t) => t.id), ['today']);
  assert.equal(sortTasks(list, 'priority')[0]!.id, 'today');
  assert.deepEqual([taskCounts(list).total, taskCounts(list).completed, taskCounts(list).overdue], [3, 1, 1]);
});

test('to-do progress, filters and moving between lists', () => {
  assert.equal(progress([]), 0);
  assert.equal(progress([{ done: true }, { done: false }]), 50);
  const [a, b] = TODO_LISTS;
  const item = a!.items[0]!;
  const next = moveTodo(TODO_LISTS, item.id, b!.id, 1);
  assert.equal(next[0]!.items.length, a!.items.length - 1);
  assert.equal(next[1]!.items[1]!.id, item.id);
  assert.equal(next.flatMap((l) => l.items).length, TODO_LISTS.flatMap((l) => l.items).length);
  assert.ok(matches({ ...item, done: true }, 'completed') && !matches({ ...item, done: true }, 'active'));
});

test('demo search finds matches and nothing for unknown words', () => {
  assert.ok(searchResults('dashboard').length > 0);
  assert.equal(searchResults('zzqqxx').length, 0);
});

test('every documentation link in the menu has an entry', () => {
  const flat = (items: NavItem[]): NavItem[] => items.flatMap((i) => [i, ...flat(i.children ?? [])]);
  const read = (dir: string, files: string[]) => files.map((f) => readFileSync(join(ROOT, 'src/documentation', dir, f), 'utf8')).join('\n');
  const source: Record<string, string> = {
    components: read('components', ['buttons.tsx', 'content.tsx', 'data.tsx', 'extras.tsx', 'feedback.tsx', 'forms.tsx', 'navigation.tsx', 'overlays.tsx', 'searchSelect.tsx']),
    plugins: read('plugins', ['boards.tsx', 'charts.tsx', 'dates.tsx', 'editors.tsx', 'inputs.tsx', 'maps.tsx', 'media.tsx', 'notifications.tsx', 'showcase.tsx', 'tables.tsx']),
    utilities: read('utilities', ['index.tsx']),
  };
  for (const { path } of NAVIGATION.flatMap((s) => flat(s.items))) {
    const m = path?.match(/^\/ui\/(components|plugins|utilities)\/(.+)$/);
    if (m) assert.ok(source[m[1]!]!.includes(`slug: '${m[2]}'`) || source[m[1]!]!.includes(`u('${m[2]}'`), path);
  }
  assert.ok(existsSync(join(ROOT, 'public/assets/media/sample-clip.webm')));
});
