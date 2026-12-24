import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reorder, transfer } from '../src/components/forms/transfer.ts';
import { parseBlocks, parseInline } from '../src/plugins/chat/markdown.ts';
import { describeFilter, matchesFilter, normalizeFilter, type FilterField } from '../src/plugins/filters/filter.ts';
import { connect, emptyFlow, newNode, parseFlow, removeNode, runFlow, SAMPLE_FLOW, validateFlow } from '../src/plugins/flow/flow.ts';
import { createPlan, paint, paintColumn, parsePlan, planTotals, priceOfSeats, renameSeat, renumber, resizePlan, sampleTaken, seatsOf, toggleSeat, validatePlan } from '../src/plugins/seats/seats.ts';
import { checkFiles, overallProgress, type UploadItem } from '../src/plugins/upload/uploads.ts';
import { sampleReply, streamReply } from '../src/services/assistant.ts';

test('transfer list: moves, limits and locked items', () => {
  const items = ['a', 'b', 'c', 'd'].map((id) => ({ id, label: id, disabled: id === 'd' }));
  assert.deepEqual(transfer(items, ['a'], ['b', 'd', 'x', 'b'], 'selected').value, ['a', 'b']);
  const full = transfer(items, ['a'], ['b', 'c'], 'selected', { max: 2 });
  assert.deepEqual([full.value, full.reason], [['a', 'b'], 'You can choose at most 2.']);
  assert.deepEqual(transfer(items, ['a', 'b'], ['a', 'b'], 'available', { min: 1 }).value, ['b']);
  assert.deepEqual(reorder(['a', 'b', 'c'], 'c', -1), ['a', 'c', 'b']);
  assert.deepEqual(reorder(['a', 'b'], 'a', -1), ['a', 'b']);
});

test('filter groups can be turned around with not', () => {
  const fields: FilterField[] = [{ key: 'city', label: 'City', type: 'select', options: ['Pune', 'Delhi'] }];
  const f = normalizeFilter({ join: 'and', items: [{ join: 'or', not: true, items: [{ field: 'city', op: 'is', value: 'Pune' }] }] }, fields);
  assert.equal(matchesFilter(f, { city: 'Pune' }, fields), false);
  assert.equal(matchesFilter(f, { city: 'Delhi' }, fields), true);
  assert.match(describeFilter(f, fields), /not/);
});

test('uploads: rules and progress by size', () => {
  const file = (name: string, size: number, type = 'image/png') => ({ name, size, type });
  const { accepted, refused } = checkFiles([], [file('a.png', 10), file('a.png', 10), file('b.exe', 5, 'x/y'), file('c.png', 0), file('d.png', 500), file('e.png', 20), file('f.png', 30)], { accept: ['image/*'], maxSize: 100, maxFiles: 2 });
  assert.deepEqual(accepted.map((f) => f.name), ['a.png', 'e.png']);
  assert.equal(refused.length, 5);
  const item = (size: number, status: UploadItem['status'], progress: number) => ({ id: String(size), file: file('x', size), status, progress });
  assert.equal(overallProgress([item(100, 'done', 100), item(300, 'uploading', 50), item(999, 'cancelled', 10)]), 63);
  assert.equal(overallProgress([]), 0);
});

test('flowchart: sample is valid, runs and survives JSON', () => {
  assert.deepEqual(validateFlow(SAMPLE_FLOW), []);
  assert.deepEqual(validateFlow(emptyFlow()), []);
  // Lines and rules get new ids when a file is read.
  const plain = (f: typeof SAMPLE_FLOW) => ({ nodes: f.nodes.map((n) => [n.id, n.type, n.label, n.branches?.map((b) => [b.id, b.label, describeFilter(b.when, f.fields)])]), edges: f.edges.map((e) => [e.from, e.port, e.to]) });
  assert.deepEqual(plain(parseFlow(JSON.stringify(SAMPLE_FLOW))), plain(SAMPLE_FLOW));
  const path = (v: object) => runFlow(SAMPLE_FLOW, v as Record<string, unknown>).steps.map((s) => s.node);
  assert.ok(path({ amount: 900, category: 'Software', urgent: false }).includes('order'));
  assert.ok(path({ amount: 90_000, category: 'Software', urgent: false }).includes('head'));
  assert.throws(() => parseFlow('{"a":1}'), /not a flowchart/);
});

test('flowchart: finds loose ends and stops in circles', () => {
  const f = emptyFlow();
  const end = f.nodes.find((n) => n.type === 'end')!;
  assert.ok(validateFlow(removeNode(f, end.id)).some((i) => i.message === 'Add an end.'));
  const a = newNode('task', 0, 0);
  const b = newNode('task', 0, 0);
  const start = f.nodes.find((n) => n.type === 'start')!;
  let loop = { ...f, nodes: [...f.nodes, a, b] };
  loop = connect(connect(connect(loop, start.id, 'out', a.id), a.id, 'out', b.id), b.id, 'out', a.id);
  const run = runFlow(loop, {});
  assert.equal(run.finished, false);
  assert.match(run.steps.at(-1)!.note, /circles/);
});

test('seat plan: numbering, types, aisles and totals', () => {
  let p = createPlan('h', 'Hall', 2, 5, [2]);
  assert.deepEqual(p.rows[0]!.cells.map((c) => c?.id ?? null), ['A1', 'A2', null, 'A3', 'A4']);
  p = paint(paint(p, 0, 0, 'blocked'), 1, 0, 'recliner');
  const t = planTotals(p);
  assert.equal(t.seats, 7);
  assert.equal(t.income, 6 * 180 + 420);
  assert.equal(priceOfSeats(p, ['B1', 'A1', 'A2']), 420 + 180);
  assert.equal(renumber(p, { from: 'right', rows: 'numbers' }).rows[1]!.cells[0]!.id, '2-4');
  assert.equal(paintColumn(p, 4, null).rows.every((r) => r.cells[4] === null), true);
  assert.equal(paint(p, 9, 9, 'premium'), p);
});

test('seat plan: checks doubles, empty plans and prices', () => {
  const p = createPlan('h', 'Hall', 2, 3);
  assert.deepEqual(validatePlan(p), []);
  assert.deepEqual(validatePlan(renameSeat(p, 0, 0, 'A2'))[0]!.seats, ['A2']);
  assert.ok(validatePlan({ ...p, name: ' ', types: p.types.map((t) => ({ ...t, price: 0 })) }).length === 2);
  const none = [0, 1, 2].reduce((x, c) => paintColumn(x, c, 'blocked'), p);
  assert.match(validatePlan(none)[0]!.message, /no seat/);
});

test('seat plan: resizing keeps numbers unique, JSON is checked', () => {
  const p = paint(createPlan('h', 'Hall', 2, 4, [1]), 0, 1, 'standard');
  const big = resizePlan(p, 4, 6);
  const ids = seatsOf(big).map((c) => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(big.rows.length, 4);
  assert.deepEqual(validatePlan(big), []);
  assert.equal(resizePlan(big, 1, 2).rows[0]!.cells.length, 2);
  assert.deepEqual(parsePlan(JSON.stringify(big)), big);
  assert.throws(() => parsePlan({ types: [], rows: [] }), /no rows/);
  assert.throws(() => parsePlan({ ...p, rows: [{ label: 'A', cells: [{ id: 'A1', type: 'sofa' }] }] }), /unknown type/);
  assert.throws(() => parsePlan({ ...p, rows: [p.rows[0], { label: 'B', cells: [null] }] }), /same number/);
});

test('seats: limit and sample seats', () => {
  assert.deepEqual(toggleSeat(['A1'], 'A1', 1), []);
  const full = ['A1'];
  assert.equal(toggleSeat(full, 'A2', 1), full);
  const p = paint(createPlan('h', 'Hall', 5, 10), 0, 0, 'blocked');
  assert.deepEqual(sampleTaken(p, 'x'), sampleTaken(p, 'x'));
  assert.ok(!sampleTaken(p, 'x', 1).includes('A1'));
});

test('chat text: lists, code and plain text, never HTML', () => {
  assert.deepEqual(parseInline('a **b** `c`'), [{ kind: 'text', text: 'a ' }, { kind: 'bold', text: 'b' }, { kind: 'text', text: ' ' }, { kind: 'code', text: 'c' }]);
  const blocks = parseBlocks('Hi <b>you</b>\n\n1. one\n2. two\n\n- x\n\n```ts\nlet a\n');
  assert.deepEqual(blocks.map((b) => b.kind), ['text', 'list', 'list', 'code']);
  assert.deepEqual(blocks[0], { kind: 'text', content: [{ kind: 'text', text: 'Hi <b>you</b>' }] });
});

test('assistant: answers are labelled samples and can be stopped', async () => {
  const messages = [{ role: 'user' as const, text: 'zzz' }];
  assert.match(sampleReply({ messages }), /sample reply/i);
  assert.notEqual(sampleReply({ messages }), sampleReply({ messages, attempt: 1 }));
  const control = new AbortController();
  let n = 0;
  for await (const _ of streamReply({ messages, signal: control.signal })) if (++n === 2) control.abort();
  assert.equal(n, 2);
});
