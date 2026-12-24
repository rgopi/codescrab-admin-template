import { test } from 'node:test';
import assert from 'node:assert/strict';
import { describeFilter, matchesFilter, normalizeFilter, type FilterField } from '../src/plugins/filters/filter.ts';
import { addItem, gridRows, moveItemTo, normalizeItem, overlaps, resizeItemTo, settle, type GridItem } from '../src/plugins/dashboard/layout.ts';
import { checkValues, fieldName, initialValues, newField, parseSchema, schemaJson } from '../src/plugins/formbuilder/schema.ts';
import { changeManager, findPerson, pathTo, removePerson, teamSize, type OrgNode } from '../src/plugins/orgchart/tree.ts';
import { conflictsWith, dayScale, hourScale, type ScheduleItem } from '../src/plugins/scheduler/schedule.ts';
import { offsets, visibleRange } from '../src/plugins/virtual/range.ts';
import { squarify } from '../src/plugins/charts/squarify.ts';

const FIELDS: FilterField[] = [
  { key: 'city', label: 'City', type: 'select', options: ['Pune', 'Delhi'] },
  { key: 'name', label: 'Name', type: 'text' },
  { key: 'amount', label: 'Amount', type: 'number' },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'paid', label: 'Paid', type: 'boolean' },
];
const row = { city: 'Pune', name: 'Asha Rao', amount: 500, date: new Date(2026, 11, 24, 23, 30), paid: false };
const check = (item: object, join = 'and') => matchesFilter(normalizeFilter({ join, items: [item] }, FIELDS), row, FIELDS);

test('filter: every operator', () => {
  assert.ok(check({ field: 'name', op: 'contains', value: 'rao' }));
  assert.ok(!check({ field: 'name', op: 'notContains', value: 'RAO' }));
  assert.ok(check({ field: 'name', op: 'startsWith', value: 'asha' }));
  assert.ok(check({ field: 'amount', op: 'between', value: '600', to: '400' }));
  assert.ok(!check({ field: 'amount', op: 'gt', value: '500' }));
  assert.ok(check({ field: 'date', op: 'is', value: '2026-12-24' }));
  assert.ok(check({ field: 'date', op: 'lt', value: '2026-12-25' }));
  assert.ok(check({ field: 'paid', op: 'is', value: 'no' }));
  assert.ok(!check({ field: 'city', op: 'empty' }));
});

test('filter: groups, unfinished rules and descriptions', () => {
  const f = normalizeFilter({ join: 'and', items: [{ field: 'city', op: 'is', value: 'Pune' }, { join: 'or', items: [{ field: 'amount', op: 'gt', value: '900' }, { field: 'name', op: 'is', value: 'asha rao' }] }, { field: 'amount', op: 'gt', value: '' }, { field: 'gone', op: 'is', value: 'x' }] }, FIELDS);
  assert.ok(matchesFilter(f, row, FIELDS));
  assert.equal(describeFilter(f, FIELDS), 'City is Pune and (Amount is more than 900 or Name is asha rao)');
  assert.ok(!matchesFilter(f, { ...row, city: 'Delhi' }, FIELDS));
  assert.ok(matchesFilter(normalizeFilter('nonsense', FIELDS), row, FIELDS));
});

const noOverlap = (items: GridItem[]) => items.every((a) => items.every((b) => !overlaps(a, b)));
test('dashboard grid: moves push others, gaps close and nothing overlaps', () => {
  const items: GridItem[] = [{ id: 'a', x: 0, y: 0, w: 6, h: 2 }, { id: 'b', x: 6, y: 0, w: 6, h: 2 }, { id: 'c', x: 0, y: 2, w: 12, h: 3 }];
  const moved = moveItemTo(items, 'c', 0, 0);
  assert.equal(moved.find((i) => i.id === 'c')!.y, 0);
  assert.ok(noOverlap(moved));
  assert.deepEqual(moved.map((i) => i.id), ['a', 'b', 'c']);
  const wide = resizeItemTo(items, 'a', 99, 0);
  assert.deepEqual([wide[0]!.w, wide[0]!.h], [12, 1]);
  assert.ok(noOverlap(wide));
  assert.equal(gridRows(settle([{ id: 'x', x: 0, y: 40, w: 3, h: 2 }])), 2);
  const added = addItem([{ id: 'a', x: 0, y: 0, w: 6, h: 2 }], { id: 'n', x: 0, y: 0, w: 5, h: 2 });
  assert.deepEqual([added[1]!.x, added[1]!.y], [6, 0]);
  assert.deepEqual(normalizeItem({ x: 11, w: 40, h: 'x', y: -3 }), { w: 12, h: 3, x: 0, y: 0 });
});

test('form builder: round trip, unique keys and checks', () => {
  const a = newField('email', []);
  const b = { ...newField('email', [a]), required: true };
  assert.deepEqual([a.name, b.name], ['email', 'email_2']);
  const schema = parseSchema(JSON.parse(schemaJson({ title: 'T', description: '', submitLabel: 'Send', fields: [a, b, { ...newField('number', []), min: 2 }] })));
  assert.deepEqual(schema.fields.map((f) => f.name), ['email', 'email_2', 'number']);
  const values = { ...initialValues(schema), email: 'x', number: '1' };
  assert.deepEqual(Object.keys(checkValues(schema, values)), ['email', 'email_2', 'number']);
  assert.equal(fieldName('முழுப் பெயர்', []).length > 0, true);
  assert.throws(() => parseSchema({}), /not a form/);
  assert.throws(() => parseSchema({ fields: [{ type: 'script' }] }), /unknown type/);
});

test('organization chart: change manager and remove', () => {
  const root: OrgNode = { id: '1', name: 'A', title: '', children: [{ id: '2', name: 'B', title: '', children: [{ id: '3', name: 'C', title: '' }] }, { id: '4', name: 'D', title: '' }] };
  assert.deepEqual(pathTo(root, '3'), ['1', '2', '3']);
  const moved = changeManager(root, '2', '4');
  assert.deepEqual(pathTo(moved, '3'), ['1', '4', '2', '3']);
  assert.equal(changeManager(root, '2', '3'), root);
  assert.equal(teamSize(moved), 3);
  assert.deepEqual(pathTo(removePerson(root, '2'), '3'), ['1', '3']);
  assert.equal(findPerson(removePerson(root, '2'), '2'), undefined);
});

test('scheduler: conflicts and scales', () => {
  const at = (h: number, m = 0) => new Date(2026, 11, 24, h, m);
  const items: ScheduleItem[] = [{ id: 'a', resourceId: 'r', title: 'A', start: at(9), end: at(10) }];
  const next = (start: Date, end: Date, resourceId = 'r') => conflictsWith(items, { id: 'b', resourceId, title: 'B', start, end }).length;
  assert.equal(next(at(10), at(11)), 0);
  assert.equal(next(at(9, 30), at(11)), 1);
  assert.equal(next(at(9), at(10), 'other'), 0);
  const hours = hourScale(at(0), [8, 20], 30);
  assert.equal(hours.at(at(14)), 0.5);
  assert.equal(hours.steps, 24);
  assert.equal(+hours.shift(at(9), -1), +at(8, 30));
  const days = dayScale(at(9), 10);
  assert.equal(days.at(new Date(2026, 11, 29)), 0.5);
  assert.equal(days.columns.length, 10);
});

test('long list: only rows in view are drawn', () => {
  const top = offsets(100_000, 40);
  assert.deepEqual(visibleRange(100_000, top, 40_000, 400, 0), [1000, 1011]);
  const mixed = offsets(4, (i) => (i + 1) * 10);
  assert.equal(mixed(4), 100);
  assert.deepEqual(visibleRange(4, mixed, 30, 20, 0), [2, 3]);
  assert.deepEqual(visibleRange(0, offsets(0, 40), 0, 400), [0, 0]);
});

test('treemap: areas match the values and fill the box', () => {
  const box = { x: 0, y: 0, w: 600, h: 400 };
  const values = [50, 25, 12, 8, 5];
  const tiles = squarify(values, box);
  tiles.forEach((t, i) => assert.ok(Math.abs(t.w * t.h - (values[i]! / 100) * 240_000) < 1));
  assert.ok(tiles.every((t) => t.x >= -0.01 && t.y >= -0.01 && t.x + t.w <= 600.01 && t.y + t.h <= 400.01));
  assert.equal(squarify([5, 0], box)[1]!.w, 0);
});
