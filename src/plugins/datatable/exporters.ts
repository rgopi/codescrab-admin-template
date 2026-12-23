/** CSV, JSON and print helpers for the data table (and any list of rows). */

export interface ExportColumn<T> {
  header: string;
  value: (row: T) => unknown;
}

const cellText = (v: unknown) => (v instanceof Date ? v.toISOString() : v === null || v === undefined ? '' : String(v));

/** RFC 4180 CSV. Cells that look like formulas are prefixed to stop spreadsheet injection. */
export function toCsv<T>(rows: T[], columns: ExportColumn<T>[]): string {
  const esc = (raw: unknown) => {
    let s = cellText(raw);
    if (typeof raw !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.map((c) => esc(c.header)).join(','), ...rows.map((r) => columns.map((c) => esc(c.value(r))).join(','))].join('\r\n');
}

export function toJson<T>(rows: T[], columns: ExportColumn<T>[]): string {
  return JSON.stringify(
    rows.map((r) => Object.fromEntries(columns.map((c) => [c.header, c.value(r)]))),
    null,
    2,
  );
}

export function downloadFile(name: string, content: string | Uint8Array<ArrayBuffer>, type: string) {
  // The BOM lets Excel open UTF-8 CSV (₹, Indian names) correctly.
  const blob = new Blob([typeof content === 'string' && type.startsWith('text/csv') ? '﻿' + content : content], { type });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Prints rows as a plain table in a hidden frame, leaving the app as it is. */
export function printRows<T>(title: string, rows: T[], columns: ExportColumn<T>[]) {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<style>
body{font:12px system-ui,sans-serif;color:#111;margin:24px}
h1{font-size:16px;margin:0 0 4px} p{color:#555;margin:0 0 12px}
table{border-collapse:collapse;width:100%} th,td{border:1px solid #ccc;padding:4px 6px;text-align:left;vertical-align:top}
th{background:#f2f2f2} tr:nth-child(even) td{background:#fafafa}
</style></head><body>
<h1>${escapeHtml(title)}</h1><p>${rows.length} rows · printed ${escapeHtml(new Date().toLocaleString('en-IN'))}</p>
<table><thead><tr>${columns.map((c) => `<th>${escapeHtml(c.header)}</th>`).join('')}</tr></thead>
<tbody>${rows.map((r) => `<tr>${columns.map((c) => `<td>${escapeHtml(cellText(c.value(r)))}</td>`).join('')}</tr>`).join('')}</tbody></table>
</body></html>`;
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  Object.assign(frame.style, { position: 'fixed', width: '0', height: '0', border: '0', right: '0', bottom: '0' });
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  doc.open();
  doc.write(html);
  doc.close();
  frame.contentWindow!.focus();
  frame.contentWindow!.print();
  setTimeout(() => frame.remove(), 1000);
}
