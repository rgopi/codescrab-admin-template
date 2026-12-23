import { test } from 'node:test';
import assert from 'node:assert/strict';
import records from '../src/services/mockApi/data/records.json' with { type: 'json' };
import { mockFetch } from '../src/services/mockApi/mockFetch.ts';
import type { ApiRecord, PagedResponse } from '../src/services/mockApi/recordsHandler.ts';
import { toCsv, toJson, type ExportColumn } from '../src/plugins/datatable/exporters.ts';
import { toXlsx } from '../src/plugins/datatable/xlsx.ts';
import { exportConversation, findMessages, type Conv } from '../src/pages/apps/chatConversation.ts';
import { currentUser } from '../src/services/session.ts';
import { EMPLOYEES } from '../src/pages/business/data.ts';

const get = async (query: string) => (await (await mockFetch(`/api/records${query}`)).json()) as PagedResponse<ApiRecord>;

/** Reads the stored entries back through the central directory, the way a spreadsheet app does. */
function unzip(bytes: Uint8Array) {
  const view = new DataView(bytes.buffer);
  const end = bytes.length - 22;
  assert.equal(view.getUint32(end, true), 0x06054b50);
  const files = new Map<string, string>();
  let at = view.getUint32(end + 16, true);
  const text = (from: number, size: number) => new TextDecoder().decode(bytes.subarray(from, from + size));
  for (let i = 0; i < view.getUint16(end + 10, true); i++) {
    assert.equal(view.getUint32(at, true), 0x02014b50);
    const size = view.getUint32(at + 24, true);
    const nameSize = view.getUint16(at + 28, true);
    const local = view.getUint32(at + 42, true);
    assert.equal(view.getUint32(local, true), 0x04034b50);
    files.set(text(at + 46, nameSize), text(local + 30 + view.getUint16(local + 26, true), size));
    at += 46 + nameSize;
  }
  return files;
}

type Row = { name: string; amount: number; at: Date };
const COLUMNS: ExportColumn<Row>[] = [
  { header: 'Name', value: (r) => r.name },
  { header: 'Amount', value: (r) => r.amount },
  { header: 'Date', value: (r) => r.at },
];
const ROWS: Row[] = [
  { name: '=1+1 <b> & "x"', amount: -12.5, at: new Date(2026, 11, 24) },
  { name: 'Meera, Iyer', amount: 3, at: new Date(2026, 0, 1, 12) },
];

test('Excel export is a readable workbook with typed cells', () => {
  const files = unzip(toXlsx(ROWS, COLUMNS, 'Orders: 2026/27'));
  assert.deepEqual([...files.keys()].sort(), ['[Content_Types].xml', '_rels/.rels', 'xl/_rels/workbook.xml.rels', 'xl/styles.xml', 'xl/workbook.xml', 'xl/worksheets/sheet1.xml']);
  assert.match(files.get('xl/workbook.xml')!, /name="Orders  2026 27"/);
  const sheet = files.get('xl/worksheets/sheet1.xml')!;
  assert.match(sheet, /<t xml:space="preserve">=1\+1 &lt;b&gt; &amp; &quot;x&quot;<\/t>/);
  assert.match(sheet, /<c r="B2"><v>-12\.5<\/v><\/c>/);
  assert.match(sheet, /<c r="C2" s="2"><v>46380<\/v><\/c>/);
  assert.doesNotMatch(sheet, /<f>/);
});

test('CSV escapes text and leaves negative numbers alone', () => {
  const lines = toCsv(ROWS, COLUMNS).split('\r\n');
  assert.ok(lines[1]!.startsWith(`"'=1+1 <b> & ""x""",-12.5,`));
  assert.ok(lines[2]!.startsWith('"Meera, Iyer",3,'));
  assert.equal(JSON.parse(toJson(ROWS, COLUMNS))[0].Amount, -12.5);
});

test('records API filters by name and amount, and combines filters', async () => {
  const expected = records.filter((r) => r.status === 'active' && r.amount >= 20000 && r.amount <= 90000 && r.created_at.slice(0, 10) >= '2026-01-01');
  const body = await get('?status=active&amount_min=20000&amount_max=90000&date_from=2026-01-01&per_page=200');
  assert.ok(expected.length > 0);
  assert.equal(body.meta.total, expected.length);
  const named = await get('?name=IYER&per_page=200');
  assert.ok(named.meta.total > 0 && named.data.every((r) => r.name.includes('Iyer')));
  assert.equal((await mockFetch('/api/records?amount_min=lots')).status, 422);
});

const CHAT: Conv = {
  id: 'c', name: 'Meera Iyer', online: true, unread: 0,
  messages: [
    { id: '1', from: 'Meera Iyer', text: 'Is the banner ready?', at: new Date(2026, 11, 16, 9, 12) },
    { id: '2', from: currentUser.name, text: '=yes, "almost"', at: new Date(2026, 11, 16, 9, 20) },
    { id: '3', from: 'Meera Iyer', text: '', file: 'banner.png', at: new Date(2026, 11, 16, 9, 21) },
    { id: '4', from: currentUser.name, text: 'Demo voice call about the banner, 0:12', at: new Date(2026, 11, 16, 9, 30), system: true },
  ],
};

test('chat search looks in texts and file names, not in system lines', () => {
  assert.deepEqual(findMessages(CHAT.messages, ' BANNER '), ['1', '3']);
  assert.deepEqual(findMessages(CHAT.messages, '  '), []);
});

test('chat exports hold every message and the right identity', () => {
  const json = exportConversation(CHAT, 'json');
  const data = JSON.parse(json.content);
  assert.equal(json.name, 'chat-meera-iyer.json');
  assert.equal(data.messages.length, 4);
  assert.equal(data.exported_by.email, 'gopi@yourdomain.com');
  const txt = exportConversation(CHAT, 'txt').content;
  assert.match(txt, /Exported by Gopi Ram <gopi@yourdomain\.com>/);
  assert.match(txt, /Meera Iyer: \[File: banner\.png\]/);
  const csv = exportConversation(CHAT, 'csv').content.split('\r\n');
  assert.equal(csv.length, 5);
  assert.ok(csv[2]!.includes(`"'=yes, ""almost"""`));
});

test('the signed-in person has one email everywhere', () => {
  assert.equal(currentUser.email, 'gopi@yourdomain.com');
  assert.equal(EMPLOYEES.find((e) => e.name === currentUser.name)?.email, currentUser.email);
  assert.equal(EMPLOYEES.filter((e) => e.email === currentUser.email).length, 1);
});
