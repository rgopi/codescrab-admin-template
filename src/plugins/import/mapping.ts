/** Column matching and value checks for the import wizard. */

export interface ImportField {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'email' | 'phone' | 'date' | 'select';
  required?: boolean;
  /** Two rows may not share the same value. */
  unique?: boolean;
  /** Allowed values of a select. */
  options?: string[];
  /** Other names this column has in people's files. */
  aliases?: string[];
}
export type ImportRow = Record<string, string>;
export type ImportErrors = Record<number, Record<string, string>>;

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** Field key for each file column, or '' to skip it. Exact names win over partial ones. */
export function guessMapping(headers: string[], fields: ImportField[]): string[] {
  const names = fields.map((f) => [f.key, f.label, ...(f.aliases ?? [])].map(plain));
  const out = headers.map(() => '');
  const free = new Set(fields.map((_, i) => i));
  const pass = (test: (header: string, name: string) => boolean) =>
    headers.forEach((h, i) => {
      const header = plain(h);
      if (out[i] || !header) return;
      for (const f of free)
        if (names[f]!.some((n) => test(header, n))) {
          out[i] = fields[f]!.key;
          free.delete(f);
          return;
        }
    });
  pass((h, n) => h === n);
  pass((h, n) => n.length > 2 && h.length > 2 && (h.includes(n) || n.includes(h)));
  return out;
}

/** 24/12/2026, 24-12-2026 and 2026-12-24 as 2026-12-24. Undefined when it is not a real date. */
export function toIsoDate(value: string): string | undefined {
  const v = value.trim();
  const iso = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T].*)?$/);
  const day = v.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  const [y, m, d] = iso ? [iso[1], iso[2], iso[3]] : day ? [day[3], day[2], day[1]] : [];
  if (!y) return undefined;
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d)));
  return date.getUTCMonth() === Number(m) - 1 && date.getUTCDate() === Number(d) ? date.toISOString().slice(0, 10) : undefined;
}

/** Tidies a value: plain numbers, ISO dates, lower-case emails, the spelling of a select option. */
export function cleanValue(value: string, field: ImportField): string {
  // Exports put an apostrophe before +, =, - and @ so spreadsheets don't run them as formulas.
  const v = value.trim().replace(/^'(?=[=+\-@])/, '');
  if (!v) return '';
  if (field.type === 'number') {
    const n = v.replace(/[₹$€£,\s]/g, '');
    return n !== '' && Number.isFinite(Number(n)) ? String(Number(n)) : v;
  }
  if (field.type === 'email') return v.toLowerCase();
  if (field.type === 'date') return toIsoDate(v) ?? v;
  if (field.type === 'select') return field.options?.find((o) => plain(o) === plain(v)) ?? v;
  return v;
}

export function valueError(value: string, field: ImportField): string | undefined {
  if (!value) return field.required ? `Enter the ${field.label.toLowerCase()}.` : undefined;
  switch (field.type) {
    case 'number':
      return Number.isFinite(Number(value)) ? undefined : 'Enter a number.';
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? undefined : 'Enter a valid email address.';
    case 'phone':
      return /^\+?[\dXx\s()-]{8,18}$/.test(value) ? undefined : 'Enter a valid phone number.';
    case 'date':
      return toIsoDate(value) ? undefined : 'Enter a date as DD/MM/YYYY.';
    case 'select':
      return field.options?.includes(value) ? undefined : `Choose ${field.options?.join(', ')}.`;
    default:
      return undefined;
  }
}

/** Turns file rows into records using the chosen columns. */
export function mapRows(rows: string[][], mapping: string[], fields: ImportField[]): ImportRow[] {
  return rows.map((r) => Object.fromEntries(fields.map((f) => [f.key, cleanValue(r[mapping.indexOf(f.key)] ?? '', f)])));
}

/** Errors by row number and field key. */
export function checkRows(rows: ImportRow[], fields: ImportField[]): ImportErrors {
  const errors: ImportErrors = {};
  for (const f of fields) {
    const seen = new Map<string, number>();
    rows.forEach((r, i) => {
      const v = r[f.key] ?? '';
      let e = valueError(v, f);
      if (!e && f.unique && v) {
        const first = seen.get(plain(v) || v);
        if (first !== undefined) e = `Same as row ${first + 1}.`;
        else seen.set(plain(v) || v, i);
      }
      if (e) (errors[i] ??= {})[f.key] = e;
    });
  }
  return errors;
}
