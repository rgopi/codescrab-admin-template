/** Reads CSV and Excel (.xlsx) files in the browser into rows of text. No library. */

/** The separator that splits the first line into the most cells. */
function guessSeparator(text: string): string {
  let line = '';
  let quoted = false;
  for (const c of text) {
    if (c === '"') quoted = !quoted;
    else if (c === '\n' && !quoted) break;
    if (!quoted) line += c;
  }
  return [',', ';', '\t', '|'].reduce((best, s) => (line.split(s).length > line.split(best).length ? s : best), ',');
}

/** CSV with quoted cells, doubled quotes and line breaks inside quotes. */
export function parseCsv(input: string, separator?: string): string[][] {
  const text = input.replace(/^\uFEFF/, '');
  const sep = separator ?? guessSeparator(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"' && cell === '') quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) rows.push([...row, cell]);
  return tidy(rows);
}

/** Trims cells, drops empty rows and gives every row the same number of cells. */
function tidy(rows: string[][]): string[][] {
  const kept = rows.map((r) => r.map((c) => c.trim())).filter((r) => r.some(Boolean));
  const width = kept.reduce((n, r) => Math.max(n, r.length), 0);
  return kept.map((r) => (r.length < width ? [...r, ...Array<string>(width - r.length).fill('')] : r));
}

/** Largest unpacked file we accept, so a damaged or hostile file can't fill the memory. */
const MAX_ENTRY = 60 * 1024 * 1024;

async function inflate(data: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  const reader = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const parts: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_ENTRY) {
      await reader.cancel();
      throw new Error('This workbook is too large to open in the browser. Save it as CSV and try again.');
    }
    parts.push(value);
  }
  const out = new Uint8Array(size);
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** Opens a ZIP archive. `read` unpacks one entry as text. */
function openZip(bytes: Uint8Array<ArrayBuffer>) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const bad = () => new Error('This is not a valid .xlsx file. Open it in your spreadsheet app and save it again.');
  let end = bytes.length - 22;
  // The end record can be followed by a comment of up to 65,535 bytes.
  const stop = Math.max(0, end - 65535);
  while (end >= stop && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < stop || end < 0) throw bad();
  const entries = new Map<string, { method: number; size: number; at: number }>();
  let at = view.getUint32(end + 16, true);
  try {
    for (let i = view.getUint16(end + 10, true); i > 0; i--) {
      if (view.getUint32(at, true) !== 0x02014b50) throw bad();
      const nameSize = view.getUint16(at + 28, true);
      const name = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + nameSize));
      entries.set(name, { method: view.getUint16(at + 10, true), size: view.getUint32(at + 20, true), at: view.getUint32(at + 42, true) });
      at += 46 + nameSize + view.getUint16(at + 30, true) + view.getUint16(at + 32, true);
    }
  } catch {
    throw bad();
  }
  return async (name: string): Promise<string | undefined> => {
    const e = entries.get(name);
    if (!e) return undefined;
    const from = e.at + 30 + view.getUint16(e.at + 26, true) + view.getUint16(e.at + 28, true);
    const data = bytes.slice(from, from + e.size);
    if (e.method !== 0 && e.method !== 8) throw bad();
    return new TextDecoder().decode(e.method === 8 ? await inflate(data) : data);
  };
}

const unescapeXml = (s: string) =>
  s.replace(/&(?:lt|gt|quot|apos|amp|#(\d+)|#x([\da-f]+));/gi, (all, dec?: string, hex?: string) =>
    dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : ({ '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&amp;': '&' })[all.toLowerCase()]!,
  );
/** Text of a cell or shared string. Phonetic hints (rPh) are not part of the text. */
const textOf = (xml: string) => [...xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '').matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => unescapeXml(m[1]!)).join('');
const attr = (tag: string, name: string) => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];

/** "AB12" is column 27. */
function columnOf(ref: string): number {
  let n = 0;
  for (const c of ref) {
    const code = c.charCodeAt(0);
    if (code < 65 || code > 90) break;
    n = n * 26 + code - 64;
  }
  return n - 1;
}

/** Excel day number as 2026-12-24, with the time when there is one. */
export function excelDate(serial: number, from1904 = false): string {
  const d = new Date(Math.round((serial - 25569 + (from1904 ? 1462 : 0)) * 86400) * 1000);
  if (Number.isNaN(+d)) return String(serial);
  const iso = d.toISOString();
  return serial % 1 ? iso.slice(0, 16).replace('T', ' ') : iso.slice(0, 10);
}

/** First sheet of an Excel workbook. Formulas give their last calculated value. */
export async function parseXlsx(bytes: Uint8Array<ArrayBuffer>): Promise<string[][]> {
  const read = openZip(bytes);
  const workbook = (await read('xl/workbook.xml')) ?? '';
  const rels = (await read('xl/_rels/workbook.xml.rels')) ?? '';
  const sheetId = workbook.match(/<sheet\s[^>]*?r:id="([^"]+)"/)?.[1];
  const rel = [...rels.matchAll(/<Relationship\s[^>]*>/g)].find((m) => attr(m[0], 'Id') === sheetId)?.[0];
  const target = (rel && attr(rel, 'Target')) ?? 'worksheets/sheet1.xml';
  const sheet = await read(target.startsWith('/') ? target.slice(1) : `xl/${target}`);
  if (sheet === undefined) throw new Error('No sheet was found in this workbook. Save it again as .xlsx and retry.');

  const shared = [...((await read('xl/sharedStrings.xml')) ?? '').matchAll(/<si>([\s\S]*?)<\/si>|<si\/>/g)].map((m) => textOf(m[1] ?? ''));
  const styles = (await read('xl/styles.xml')) ?? '';
  const formats = new Map([...styles.matchAll(/<numFmt\s[^>]*>/g)].map((m) => [attr(m[0], 'numFmtId'), attr(m[0], 'formatCode') ?? '']));
  // A number is a date only by its format: built-in 14 to 22, or a custom one with day or year letters.
  const isDate = [...(styles.match(/<cellXfs[\s\S]*?<\/cellXfs>/)?.[0] ?? '').matchAll(/<xf\s[^>]*>/g)].map((m) => {
    const id = attr(m[0], 'numFmtId') ?? '0';
    return (Number(id) >= 14 && Number(id) <= 22) || /[dy]/i.test((formats.get(id) ?? '').replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''));
  });
  const from1904 = /date1904="(1|true)"/.test(workbook);

  const rows: string[][] = [];
  for (const [, body = ''] of sheet.matchAll(/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const row: string[] = [];
    for (const [, head = '', inner = ''] of body.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const type = attr(head, 't');
      const raw = unescapeXml(inner.match(/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/)?.[1] ?? '');
      const at = attr(head, 'r') ? columnOf(attr(head, 'r')!) : row.length;
      if (at < 0 || at > 16383) continue;
      while (row.length < at) row.push('');
      row[at] =
        type === 's' ? (shared[Number(raw)] ?? '')
        : type === 'inlineStr' ? textOf(inner)
        : type === 'b' ? (raw === '1' ? 'TRUE' : 'FALSE')
        : raw !== '' && type === undefined && isDate[Number(attr(head, 's') ?? 0)] ? excelDate(Number(raw), from1904)
        : raw;
    }
    rows.push(row);
  }
  return tidy(rows);
}

/** Reads a picked file by its extension. The first row holds the column names. */
export async function readTableFile(file: File): Promise<string[][]> {
  if (/\.xlsx$/i.test(file.name)) return parseXlsx(new Uint8Array(await file.arrayBuffer()));
  if (/\.(csv|tsv|txt)$/i.test(file.name)) return parseCsv(await file.text());
  throw new Error('Choose a .csv or .xlsx file. For an older .xls file, save it as .xlsx first.');
}
