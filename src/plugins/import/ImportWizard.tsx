import { useMemo, useRef, useState, type DragEvent } from 'react';
import { Button } from '@/components/buttons/Button';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { Switch } from '@/components/forms/Choice';
import { Input, Select } from '@/components/forms/Input';
import { PaginationBar } from '@/components/navigation/Pagination';
import { Stepper } from '@/components/navigation/Stepper';
import { Icon } from '@/icons/Icon';
import { downloadFile, toCsv } from '@/plugins/datatable/exporters';
import { cn } from '@/utilities/cn';
import { checkRows, cleanValue, guessMapping, mapRows, type ImportField, type ImportRow } from './mapping';
import { readTableFile } from './parse';

export interface ImportWizardProps {
  /** Columns your app needs. */
  fields: ImportField[];
  /** Receives the checked rows. Send them to your API here. */
  onImport: (rows: ImportRow[]) => void | Promise<void>;
  /** Example rows for the downloadable template. */
  sample?: ImportRow[];
  /** Plural name of the records, such as "customers". */
  noun?: string;
  /** Largest file in bytes. Default 10 MB. */
  maxSize?: number;
  /** Most rows in one file. Default 20,000. */
  maxRows?: number;
  className?: string;
}

const STEPS = [
  { id: 'upload', title: 'Upload' },
  { id: 'match', title: 'Match columns' },
  { id: 'fix', title: 'Check and fix' },
  { id: 'done', title: 'Done' },
];

/** Upload a CSV or Excel file, match its columns, fix errors in place, then import. Everything runs in the browser. */
export function ImportWizard({ fields, onImport, sample = [], noun = 'records', maxSize = 10 * 1024 * 1024, maxRows = 20_000, className }: ImportWizardProps) {
  const [step, setStep] = useState(0);
  const [fileName, setFileName] = useState('');
  const [table, setTable] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<string[]>([]);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [onlyErrors, setOnlyErrors] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [imported, setImported] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  const headers = table[0] ?? [];
  const errors = useMemo(() => (step === 2 ? checkRows(rows, fields) : {}), [step, rows, fields]);
  const badRows = Object.keys(errors).length;
  const missing = fields.filter((f) => f.required && !mapping.includes(f.key));
  const shown = useMemo(() => rows.map((_, i) => i).filter((i) => !onlyErrors || errors[i]), [rows, onlyErrors, errors]);
  const lastPage = Math.max(1, Math.ceil(shown.length / pageSize));
  const current = Math.min(page, lastPage);

  const open = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    if (file.size > maxSize) return setError(`This file is larger than ${Math.round(maxSize / 1024 / 1024)} MB. Split it into smaller files.`);
    setBusy(true);
    try {
      const data = await readTableFile(file);
      if (data.length < 2) throw new Error('The file has no rows under the column names. Add at least one row and try again.');
      if (data.length - 1 > maxRows) throw new Error(`The file has more than ${maxRows.toLocaleString('en-IN')} rows. Split it into smaller files.`);
      setTable(data);
      setMapping(guessMapping(data[0]!, fields));
      setFileName(file.name);
      setStep(1);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The file could not be read. Save it again and retry.');
    } finally {
      setBusy(false);
    }
  };
  const restart = () => {
    setStep(0);
    setTable([]);
    setRows([]);
    setOnlyErrors(false);
    setPage(1);
  };
  const finish = async () => {
    setBusy(true);
    setError('');
    try {
      const good = rows.filter((_, i) => !errors[i]);
      await onImport(good);
      setImported(good.length);
      setStep(3);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The import failed. Try again.');
    } finally {
      setBusy(false);
    }
  };
  const setCell = (i: number, f: ImportField, value: string) => setRows((r) => r.map((x, n) => (n === i ? { ...x, [f.key]: value } : x)));

  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)] gap-6', className)}>
      <Stepper steps={STEPS} current={step} />
      {error && <Alert tone="danger">{error}</Alert>}

      {step === 0 && (
        <div className="grid gap-4">
          <div
            onDragOver={(e: DragEvent) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e: DragEvent) => {
              e.preventDefault();
              setOver(false);
              void open(e.dataTransfer.files[0]);
            }}
            className={cn('grid justify-items-center gap-3 rounded-card border-2 border-dashed p-10 text-center transition-colors', over ? 'border-primary bg-primary-soft' : 'border-border-strong bg-surface')}
          >
            <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-fg">
              <Icon name="upload" size={24} />
            </span>
            <p className="font-medium text-fg">Drop a CSV or Excel file here</p>
            <p className="text-sm text-fg-muted">The first row must hold the column names. The file stays in your browser.</p>
            <Button icon="folder" loading={busy} onClick={() => input.current?.click()}>
              Choose file
            </Button>
            <input
              ref={input}
              type="file"
              accept=".csv,.tsv,.txt,.xlsx"
              aria-label="Choose a CSV or Excel file"
              tabIndex={-1}
              className="sr-only"
              onChange={(e) => {
                void open(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-fg-muted">
              Needed: {fields.filter((f) => f.required).map((f) => f.label).join(', ')}
            </p>
            <Button variant="outline" icon="download" onClick={() => downloadFile(`${noun}-template.csv`, toCsv(sample, fields.map((f) => ({ header: f.label, value: (r: ImportRow) => r[f.key] ?? '' }))), 'text/csv')}>
              Download template
            </Button>
          </div>
        </div>
      )}

      {step === 1 && (
        <>
          <p className="text-sm text-fg-muted">
            <b className="text-fg">{fileName}</b> has {(table.length - 1).toLocaleString('en-IN')} rows. Choose where each column goes.
          </p>
          <ul className="divide-y divide-border rounded-card border border-border bg-surface">
            {headers.map((h, c) => (
              <li key={c} className="grid items-center gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_1.25rem_minmax(0,1fr)]">
                <div className="min-w-0">
                  <p className="truncate font-medium text-fg">{h || `Column ${c + 1}`}</p>
                  <p className="truncate text-sm text-fg-muted">{table.slice(1, 4).map((r) => r[c]).filter(Boolean).join(', ') || 'Empty'}</p>
                </div>
                <Icon name="arrow-right" size={18} className="hidden text-fg-subtle sm:block rtl:rotate-180" />
                <Select
                  aria-label={`Field for ${h || `column ${c + 1}`}`}
                  value={mapping[c]}
                  // A field takes one column, so picking it here frees it elsewhere.
                  onChange={(e) => setMapping((m) => m.map((x, i) => (i === c ? e.target.value : x === e.target.value ? '' : x)))}
                >
                  <option value="">Do not import</option>
                  {fields.map((f) => (
                    <option key={f.key} value={f.key}>
                      {f.label}
                      {f.required ? ' (required)' : ''}
                    </option>
                  ))}
                </Select>
              </li>
            ))}
          </ul>
          {missing.length > 0 && <Alert tone="warning">Match a column to: {missing.map((f) => f.label).join(', ')}.</Alert>}
          <div className="flex justify-between gap-2">
            <Button variant="ghost" tone="secondary" onClick={restart}>
              Choose another file
            </Button>
            <Button
              disabled={missing.length > 0}
              onClick={() => {
                const mapped = mapRows(table.slice(1), mapping, fields);
                setRows(mapped);
                setOnlyErrors(Object.keys(checkRows(mapped, fields)).length > 0);
                setPage(1);
                setStep(2);
              }}
            >
              Check rows
            </Button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="success">{(rows.length - badRows).toLocaleString('en-IN')} ready</Badge>
            <Badge tone={badRows ? 'danger' : 'secondary'}>{badRows.toLocaleString('en-IN')} to fix</Badge>
            <span className="ms-auto">
              <Switch checked={onlyErrors} onChange={(v) => { setOnlyErrors(v); setPage(1); }} label="Only rows to fix" size="sm" />
            </span>
          </div>
          <div className="overflow-hidden rounded-card border border-border bg-surface">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Rows to import. Edit a cell to correct it.</caption>
                <thead className="bg-surface-muted text-start text-xs text-fg-muted">
                  <tr>
                    <th scope="col" className="px-3 py-2.5 text-start font-medium">Row</th>
                    {fields.map((f) => (
                      <th key={f.key} scope="col" className="px-2 py-2.5 text-start font-medium whitespace-nowrap">
                        {f.label}
                        {f.required && <span className="text-danger"> *</span>}
                      </th>
                    ))}
                    <th scope="col" className="px-2"><span className="sr-only">Remove</span></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.slice((current - 1) * pageSize, current * pageSize).map((i) => (
                    <tr key={i} className="border-t border-border align-top">
                      <td className="px-3 py-3.5 text-fg-muted tabular-nums">{i + 1}</td>
                      {fields.map((f) => {
                        const e = errors[i]?.[f.key];
                        const label = `${f.label}, row ${i + 1}`;
                        return (
                          <td key={f.key} className="min-w-36 px-2 py-2">
                            {f.type === 'select' ? (
                              <Select size="sm" aria-label={label} invalid={!!e} value={rows[i]![f.key]} onChange={(ev) => setCell(i, f, ev.target.value)}>
                                {!f.options?.includes(rows[i]![f.key]!) && <option value={rows[i]![f.key]}>{rows[i]![f.key] || 'Choose'}</option>}
                                {f.options?.map((o) => <option key={o}>{o}</option>)}
                              </Select>
                            ) : (
                              <Input size="sm" aria-label={label} invalid={!!e} value={rows[i]![f.key]} onChange={(ev) => setCell(i, f, ev.target.value)} onBlur={(ev) => setCell(i, f, cleanValue(ev.target.value, f))} />
                            )}
                            {e && <p className="mt-1 text-xs text-danger-soft-fg">{e}</p>}
                          </td>
                        );
                      })}
                      <td className="px-2 py-2">
                        <Button size="sm" variant="ghost" tone="secondary" icon="trash" iconOnly aria-label={`Remove row ${i + 1}`} onClick={() => setRows((r) => r.filter((_, n) => n !== i))} />
                      </td>
                    </tr>
                  ))}
                  {!shown.length && (
                    <tr>
                      <td colSpan={fields.length + 2} className="p-8 text-center text-fg-muted">
                        {rows.length ? 'Every row is ready to import.' : 'All rows were removed.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {shown.length > 10 && (
              <div className="border-t border-border p-3">
                <PaginationBar page={current} onChange={setPage} records={shown.length} pageSize={pageSize} onPageSizeChange={(n) => { setPageSize(n); setPage(1); }} />
              </div>
            )}
          </div>
          {badRows > 0 && <Alert tone="info">Rows with errors are skipped. Fix them here to include them.</Alert>}
          <div className="flex justify-between gap-2">
            <Button variant="ghost" tone="secondary" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button icon="check" loading={busy} disabled={rows.length === badRows} onClick={() => void finish()}>
              Import {(rows.length - badRows).toLocaleString('en-IN')} {rows.length - badRows === 1 ? 'row' : noun}
            </Button>
          </div>
        </>
      )}

      {step === 3 && (
        <div role="status" className="grid justify-items-center gap-3 rounded-card border border-border bg-surface p-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success-soft-fg">
            <Icon name="check" size={28} />
          </span>
          <p className="text-lg font-semibold text-fg">
            {imported.toLocaleString('en-IN')} {noun} imported
          </p>
          {rows.length > imported && <p className="text-sm text-fg-muted">{rows.length - imported} rows with errors were skipped.</p>}
          <Button variant="outline" onClick={restart}>
            Import another file
          </Button>
        </div>
      )}
    </div>
  );
}

