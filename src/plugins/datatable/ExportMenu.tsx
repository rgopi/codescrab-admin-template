import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { downloadFile, printRows, toCsv, toJson, type ExportColumn } from './exporters';
import { toXlsx } from './xlsx';

export interface ExportMenuProps<T> {
  /** File name without the extension. */
  fileName: string;
  /** Heading of the printed page and name of the Excel sheet. */
  title: string;
  columns: ExportColumn<T>[];
  /** Number of rows that match the search and filters, on every page. */
  total: number;
  /** Returns those rows. May load them, e.g. `table.fetchAll`. */
  getRows: () => T[] | Promise<T[]>;
  /** True while a search or filter is on; changes the wording only. */
  filtered?: boolean;
  /** Chosen rows. Leave out when the table has no selection. */
  selected?: T[];
}

const FORMATS = [
  { id: 'csv', label: 'CSV', icon: 'file-csv' },
  { id: 'json', label: 'JSON', icon: 'file-json' },
  { id: 'xlsx', label: 'Excel', icon: 'file-excel' },
  { id: 'print', label: 'Print', icon: 'printer' },
] as const;
type Format = (typeof FORMATS)[number]['id'];

/** Export button of the tables: CSV, JSON, Excel and print, for the selected rows or for every filtered row. */
export function ExportMenu<T>({ fileName, title, columns, total, getRows, filtered, selected }: ExportMenuProps<T>) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  const run = async (format: Format, source: ExportMenuProps<T>['getRows']) => {
    setBusy(true);
    try {
      const rows = await source();
      if (format === 'print') return printRows(title, rows, columns);
      if (format === 'csv') downloadFile(`${fileName}.csv`, toCsv(rows, columns), 'text/csv;charset=utf-8');
      else if (format === 'json') downloadFile(`${fileName}.json`, toJson(rows, columns), 'application/json');
      else downloadFile(`${fileName}.xlsx`, toXlsx(rows, columns, title), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      toast.success(`${rows.length.toLocaleString('en-IN')} ${rows.length === 1 ? 'row' : 'rows'} exported`, `${fileName}.${format}`);
    } catch (e) {
      toast.error('The export failed', e instanceof Error ? e.message : 'Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };
  const group = (id: string, label: string, count: number, source: ExportMenuProps<T>['getRows']): MenuEntry[] => [
    { type: 'label', id, label: `${label} (${count.toLocaleString('en-IN')})` },
    ...FORMATS.map((f) => ({ id: `${id}-${f.id}`, label: f.label, icon: f.icon, disabled: !count, onSelect: () => void run(f.id, source) })),
  ];

  return (
    <Dropdown
      placement="bottom-end"
      items={[
        ...(selected ? [...group('selected', 'Selected rows', selected.length, () => selected), { type: 'divider', id: 'd' } as const] : []),
        ...group('all', filtered ? 'All filtered results' : 'All rows', total, getRows),
      ]}
      trigger={(p) => (
        <Button size="sm" variant="outline" icon="download" aria-label="Export" loading={busy} {...p}>
          <span className="max-sm:hidden">Export</span>
        </Button>
      )}
    />
  );
}
