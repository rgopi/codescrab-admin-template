import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { excelDate, parseCsv, parseXlsx } from '../src/plugins/import/parse.ts';
import { checkRows, guessMapping, mapRows, toIsoDate, type ImportField } from '../src/plugins/import/mapping.ts';
import { toXlsx } from '../src/plugins/datatable/xlsx.ts';
import { alignment, formatBits, qrCapacity, qrMatrix, QR_MASKS, versionBits, type QrLevel } from '../src/plugins/codes/qr.ts';
import { CODE128, code128Values, eanCheckDigit, encodeBarcode } from '../src/plugins/codes/barcode.ts';

test('CSV: quotes, line breaks, separators and short rows', () => {
  assert.deepEqual(parseCsv('\uFEFFName,Note\r\n"Rao, Asha","Said ""hi""\nTwice"\r\n\r\nRavi'), [['Name', 'Note'], ['Rao, Asha', 'Said "hi"\nTwice'], ['Ravi', '']]);
  assert.deepEqual(parseCsv('a;b\n1,5;2'), [['a', 'b'], ['1,5', '2']]);
  assert.deepEqual(parseCsv('a\tb\n1\t2\n'), [['a', 'b'], ['1', '2']]);
  assert.deepEqual(parseCsv(''), []);
});

test('Excel: reads back the workbook the template exports', async () => {
  const rows = [{ n: 'Asha <R&D>', q: 12.5, d: new Date(2026, 11, 24, 10, 30), ok: true }];
  const bytes = toXlsx(rows, [{ header: 'Name', value: (r) => r.n }, { header: 'Qty', value: (r) => r.q }, { header: 'Gap', value: () => '' }, { header: 'When', value: (r) => r.d }, { header: 'OK', value: (r) => r.ok }]);
  assert.deepEqual(await parseXlsx(bytes), [['Name', 'Qty', 'Gap', 'When', 'OK'], ['Asha <R&D>', '12.5', '', '2026-12-24 10:30', 'TRUE']]);
  assert.equal(excelDate(46380), '2026-12-24');
});

/** A compressed archive like the ones spreadsheet apps write. */
function zipDeflated(files: Record<string, string>) {
  const locals: Buffer[] = [];
  const dir: Buffer[] = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const data = deflateRawSync(Buffer.from(text));
    const local = Buffer.alloc(30 + name.length);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(8, 8); local.writeUInt16LE(name.length, 26); local.write(name, 30);
    const entry = Buffer.alloc(46 + name.length);
    entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(data.length, 20); entry.writeUInt16LE(name.length, 28); entry.writeUInt32LE(at, 42); entry.write(name, 46);
    locals.push(local, data);
    dir.push(entry);
    at += local.length + data.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(dir.length, 10); end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...locals, ...dir, end]));
}

test('Excel: compressed files, shared strings and sheet order', async () => {
  const bytes = zipDeflated({
    'xl/workbook.xml': '<workbook><sheets><sheet name="People" sheetId="3" r:id="rId7"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': '<Relationships><Relationship Id="rId7" Type="x" Target="worksheets/sheet3.xml"/></Relationships>',
    'xl/sharedStrings.xml': '<sst><si><t>Name</t></si><si><r><t>Pri</t></r><r><t xml:space="preserve">ya </t></r></si><si/></sst>',
    'xl/worksheets/sheet3.xml': '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="str"><f>1+1</f><v>Two</v></c></row><row r="2"><c r="A2" t="s"><v>1</v></c><c r="B2" s="1"/><c r="C2"><v>7</v></c></row></sheetData></worksheet>',
  });
  assert.deepEqual(await parseXlsx(bytes), [['Name', '', 'Two'], ['Priya', '', '7']]);
  await assert.rejects(parseXlsx(new Uint8Array(40)), /not a valid/);
});

test('import: matches columns, cleans values and reports errors', () => {
  const fields: ImportField[] = [
    { key: 'name', label: 'Name', required: true, aliases: ['customer'] },
    { key: 'email', label: 'Email', type: 'email', unique: true },
    { key: 'amount', label: 'Amount', type: 'number' },
    { key: 'due', label: 'Due date', type: 'date' },
    { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Paused'] },
  ];
  const mapping = guessMapping(['E-mail', 'Customer', 'Total amount', 'Colour', 'due_date', 'STATUS'], fields);
  assert.deepEqual(mapping, ['email', 'name', 'amount', '', 'due', 'status']);
  const rows = mapRows([['A@B.in', 'Asha', '₹1,250.50', 'x', '24/12/2026', 'active'], ['a@b.in', '', 'ten', '', '31/02/2026', 'Gone']], mapping, fields);
  assert.deepEqual(rows[0], { name: 'Asha', email: 'a@b.in', amount: '1250.5', due: '2026-12-24', status: 'Active' });
  assert.deepEqual(Object.keys(checkRows(rows, fields)[1]!).sort(), ['amount', 'due', 'email', 'name', 'status']);
  assert.equal(checkRows(rows, fields)[0], undefined);
  assert.equal(toIsoDate('2026-13-01'), undefined);
  assert.equal(mapRows([["'+91 9876XXXXXX"]], ['name'], fields)[0]!.name, '+91 9876XXXXXX');
});

/** Reads a QR matrix the way a scanner does: format, unmask, zigzag, blocks. */
function readQr(m: boolean[][], blocks: number, ecc: number) {
  const n = m.length;
  const version = (n - 17) / 4;
  let format = 0;
  for (const [x, y] of [[0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8], [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0]] as const) format = (format << 1) | Number(m[y]![x]);
  const mask = QR_MASKS[((format ^ 0x5412) >>> 10) & 7]!;
  const centres = alignment(version);
  const last = centres.at(-1);
  const isFixed = (x: number, y: number) =>
    x === 6 || y === 6 || (x < 9 && y < 9) || (x >= n - 8 && y < 9) || (x < 9 && y >= n - 8) ||
    (version >= 7 && ((x >= n - 11 && y < 6) || (y >= n - 11 && x < 6))) ||
    centres.some((cx) => centres.some((cy) => !((cx === 6 && cy === 6) || (cx === 6 && cy === last) || (cx === last && cy === 6)) && Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2));
  const bits: number[] = [];
  let up = true;
  for (let right = n - 1; right > 0; right -= 2) {
    if (right === 6) right--;
    for (let i = 0; i < n; i++) for (const x of [right, right - 1]) {
      const y = up ? n - 1 - i : i;
      if (!isFixed(x, y)) bits.push(Number(m[y]![x] !== mask(x, y)));
    }
    up = !up;
  }
  const words = Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  const dataTotal = words.length - blocks * ecc;
  const long = dataTotal % blocks;
  const parts = Array.from({ length: blocks }, () => [] as number[]);
  let at = 0;
  const short = Math.floor(dataTotal / blocks);
  for (let i = 0; i <= short; i++) for (let b = 0; b < blocks; b++) if (i < short || b >= blocks - long) parts[b]!.push(words[at++]!);
  const data = parts.flat();
  for (let i = 0; i < ecc; i++) for (let b = 0; b < blocks; b++) parts[b]!.push(words[at++]!);
  // A valid block has every syndrome equal to zero.
  const times = (a: number, b: number) => { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = (a << 1) ^ (a & 128 ? 0x11d : 0); } return r; };
  for (const p of parts) for (let i = 0, root = 1; i < ecc; i++, root = times(root, 2)) assert.equal(p.reduce((s, c) => times(s, root) ^ c, 0), 0, 'error correction');
  const wide = version >= 10;
  const all = data.map((b) => b.toString(2).padStart(8, '0')).join('');
  assert.equal(all.slice(0, 4), '0100');
  const start = wide ? 20 : 12;
  const length = parseInt(all.slice(4, start), 2);
  return new TextDecoder().decode(Uint8Array.from({ length }, (_, i) => parseInt(all.slice(start + i * 8, start + i * 8 + 8), 2)));
}

test('QR code: published constants', () => {
  assert.equal(formatBits('M', 0).toString(2).padStart(15, '0'), '101010000010010');
  assert.equal(formatBits('L', 4).toString(2).padStart(15, '0'), '110011000101111');
  assert.equal(versionBits(7).toString(2).padStart(18, '0'), '000111110010010100');
  assert.deepEqual(alignment(7), [6, 22, 38]);
  assert.deepEqual(alignment(32), [6, 34, 60, 86, 112, 138]);
  assert.deepEqual(alignment(40), [6, 30, 58, 86, 114, 142, 170]);
  const capacity: [number, QrLevel, number][] = [[1, 'L', 17], [1, 'H', 7], [5, 'Q', 60], [10, 'L', 271], [10, 'M', 213], [10, 'Q', 151], [10, 'H', 119], [40, 'L', 2953], [40, 'M', 2331], [40, 'Q', 1663], [40, 'H', 1273]];
  for (const [v, l, n] of capacity) assert.equal(qrCapacity(v, l), n, `${v}-${l}`);
});

test('QR code: reads back text at several sizes, levels and masks', () => {
  const cases: [string, QrLevel, number, number][] = [
    ['https://yourdomain.com', 'M', 1, 16],
    ['வணக்கம் नमस्ते', 'L', 1, 15],
    ['x'.repeat(60), 'Q', 4, 18],
    ['invoice '.repeat(14), 'H', 8, 28],
    ['y'.repeat(150), 'M', 4, 22],
  ];
  for (const [text, level, blocks, ecc] of cases) assert.equal(readQr(qrMatrix(text, level), blocks, ecc), text, `${level} ${text.slice(0, 12)}`);
  for (let mask = 0; mask < 8; mask++) assert.equal(readQr(qrMatrix('mask', 'L', mask), 1, 7), 'mask');
  assert.throws(() => qrMatrix('z'.repeat(3000)), /too long/);
});

test('barcodes: symbol table, check digits and known values', () => {
  assert.equal(CODE128.length, 107);
  assert.equal(new Set(CODE128).size, 107);
  CODE128.slice(0, 106).forEach((w) => assert.equal([...w].reduce((n, d) => n + Number(d), 0), 11, w));
  // Bars (odd positions) always add up to an even number.
  CODE128.slice(0, 106).forEach((w) => assert.equal((Number(w[0]) + Number(w[2]) + Number(w[4])) % 2, 0, w));
  assert.deepEqual(code128Values('PJJ123C'), [104, 48, 42, 42, 17, 18, 19, 35, 55, 106]);
  assert.deepEqual(code128Values('123456').slice(0, 4), [105, 12, 34, 56]);
  assert.deepEqual(code128Values('AB12345').slice(0, 6), [104, 33, 34, 17, 99, 23]);
  assert.equal(eanCheckDigit('400638133393'), 1);
  assert.equal(encodeBarcode('4006381333931', 'ean13').modules.length, 95);
  assert.equal(encodeBarcode('4006381333931', 'ean13').modules, '10100011010100111010111101111010001001011001101010100001010000101000010111010010000101100110101');
  assert.equal(encodeBarcode('03600029145', 'upca').text, '036000291452');
  assert.throws(() => encodeBarcode('4006381333930', 'ean13'), /should be 1/);
  assert.throws(() => encodeBarcode('नमस्ते'), /English/);
});
