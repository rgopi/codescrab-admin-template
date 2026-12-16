import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Input, Select } from '@/components/forms/Input';
import { Pagination } from '@/components/navigation/Pagination';
import { Dropdown } from '@/components/overlays/Menu';
import { Popover } from '@/components/overlays/Tooltip';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { downloadFile, printRows, toCsv, toJson, type ExportColumn } from './exporters';

export type FilterKind = 'text' | 'select' | 'range';

export interface DataColumn<T> {
  key: string;
  header: string;
  /** Raw value for sorting, filtering, search and export. Defaults to row[key]. */
  accessor?: (row: T) => unknown;
  /** Custom cell rendering. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  /** Adds a filter control for this column. */
  filter?: FilterKind;
  /** Choices for a select filter. Defaults to the distinct values. */
  options?: string[];
  align?: 'start' | 'center' | 'end';
  /** Can the user hide it? Default true. */
  hideable?: boolean;
  /** Hidden at first. */
  defaultHidden?: boolean;
  /** Include in CSV/JSON/print. Default true. */
  exportable?: boolean;
  className?: string;
  /** Text-wrapping width, e.g. "16rem". */
  width?: string;
}

type SortRule = { key: string; dir: 'asc' | 'desc' };
type FilterValue = string | { min?: string; max?: string };

export interface DataTableProps<T> {
  data: T[];
  columns: DataColumn<T>[];
  rowKey: (row: T) => string;
  title?: string;
  /** Show the global search box. Default true. */
  searchable?: boolean;
  pageSizes?: number[];
  defaultPageSize?: number;
  defaultSort?: SortRule[];
  selectable?: boolean;
  /** Rendered in the toolbar when rows are selected. */
  bulkActions?: (selected: T[], clear: () => void) => ReactNode;
  onSelectionChange?: (rows: T[]) => void;
  exportFileName?: string;
  /** Extra toolbar content (e.g. an "Add" button). */
  toolbar?: ReactNode;
  emptyMessage?: ReactNode;
  striped?: boolean;
  stickyHeader?: boolean;
  /** Called when a row is clicked (not on checkbox clicks). */
  onRowClick?: (row: T) => void;
  className?: string;
}

const valueOf = <T,>(c: DataColumn<T>, row: T) => (c.accessor ? c.accessor(row) : (row as Record<string, unknown>)[c.key]);
const text = (v: unknown) => (v instanceof Date ? v.toLocaleDateString('en-IN') : v === null || v === undefined ? '' : String(v));

function compare(a: unknown, b: unknown) {
  if (a === b) return 0;
  if (a === null || a === undefined || a === '') return 1;
  if (b === null || b === undefined || b === '') return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  return String(a).localeCompare(String(b), 'en-IN', { numeric: true, sensitivity: 'base' });
}

/**
 * Data table plugin: global search, per-column filters, multi-column sort
 * (Shift+click), pagination with page size, column visibility, row
 * selection with bulk actions, CSV/JSON export and print.
 */
export function DataTable<T>({
  data,
  columns,
  rowKey,
  title = 'Table',
  searchable = true,
  pageSizes = [10, 25, 50, 100],
  defaultPageSize = 10,
  defaultSort = [],
  selectable,
  bulkActions,
  onSelectionChange,
  exportFileName = 'export',
  toolbar,
  emptyMessage = 'No matching records',
  striped,
  stickyHeader,
  onRowClick,
  className,
}: DataTableProps<T>) {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, FilterValue>>({});
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState<SortRule[]>(defaultSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(columns.filter((c) => c.defaultHidden).map((c) => c.key)));
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dense, setDense] = useState(false);

  const visibleCols = columns.filter((c) => !hidden.has(c.key));
  const hasFilters = columns.some((c) => c.filter);
  const activeFilters = Object.entries(filters).filter(([, v]) => (typeof v === 'string' ? v !== '' : v.min || v.max)).length;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((row) => {
      if (q && !columns.some((c) => text(valueOf(c, row)).toLowerCase().includes(q))) return false;
      return columns.every((c) => {
        const f = filters[c.key];
        if (!f) return true;
        const v = valueOf(c, row);
        if (typeof f === 'string') return f === '' || (c.filter === 'select' ? text(v) === f : text(v).toLowerCase().includes(f.toLowerCase()));
        const n = v instanceof Date ? v.getTime() : Number(v);
        const min = f.min ? (v instanceof Date ? new Date(f.min).getTime() : Number(f.min)) : -Infinity;
        const max = f.max ? (v instanceof Date ? new Date(f.max).getTime() + 86399999 : Number(f.max)) : Infinity;
        return n >= min && n <= max;
      });
    });
  }, [data, columns, query, filters]);

  const sorted = useMemo(() => {
    if (!sort.length) return filtered;
    const cols = sort.map((s) => ({ ...s, col: columns.find((c) => c.key === s.key)! })).filter((s) => s.col);
    return [...filtered].sort((a, b) => {
      for (const s of cols) {
        const r = compare(valueOf(s.col, a), valueOf(s.col, b));
        if (r) return s.dir === 'asc' ? r : -r;
      }
      return 0;
    });
  }, [filtered, sort, columns]);

  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  useEffect(() => setPage(1), [query, filters, pageSize]);
  useEffect(() => setPage((p) => Math.min(p, pages)), [pages]);
  const rows = sorted.slice((page - 1) * pageSize, page * pageSize);

  const selectedRows = useMemo(() => data.filter((r) => selected.has(rowKey(r))), [data, selected, rowKey]);
  useEffect(() => onSelectionChange?.(selectedRows), [selectedRows, onSelectionChange]);
  const pageKeys = rows.map(rowKey);
  const allOnPage = pageKeys.length > 0 && pageKeys.every((k) => selected.has(k));
  const someOnPage = pageKeys.some((k) => selected.has(k));

  const toggleSort = (key: string, multi: boolean) =>
    setSort((cur) => {
      const existing = cur.find((s) => s.key === key);
      const next: SortRule | null = !existing ? { key, dir: 'asc' } : existing.dir === 'asc' ? { key, dir: 'desc' } : null;
      const rest = multi ? cur.filter((s) => s.key !== key) : [];
      return next ? (multi && existing ? cur.map((s) => (s.key === key ? next : s)) : [...rest, next]) : rest;
    });

  const exportCols: ExportColumn<T>[] = visibleCols.filter((c) => c.exportable !== false).map((c) => ({ header: c.header, value: (r: T) => valueOf(c, r) }));
  const exportRows = selectedRows.length ? sorted.filter((r) => selected.has(rowKey(r))) : sorted;
  const scope = selectedRows.length ? `${selectedRows.length} selected` : `${sorted.length} rows`;
  const clearSelection = () => setSelected(new Set());

  return (
    <div className={cn('overflow-hidden rounded-card border border-border bg-surface shadow-card', className)}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        {selectedRows.length > 0 && bulkActions ? (
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-fg">{selectedRows.length} selected</span>
            {bulkActions(selectedRows, clearSelection)}
            <Button size="sm" variant="ghost" onClick={clearSelection}>
              Clear selection
            </Button>
          </div>
        ) : (
          <div className="flex flex-1 flex-wrap items-center gap-2">
            {searchable && (
              <Input size="sm" icon="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search…" aria-label={`Search ${title}`} className="w-full sm:w-64" />
            )}
            {hasFilters && (
              <Button size="sm" variant={showFilters || activeFilters ? 'soft' : 'outline'} icon="filter" aria-expanded={showFilters} onClick={() => setShowFilters((s) => !s)}>
                Filters{activeFilters ? ` (${activeFilters})` : ''}
              </Button>
            )}
            {(activeFilters > 0 || query) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFilters({});
                  setQuery('');
                }}
              >
                Reset
              </Button>
            )}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {toolbar}
          <Popover
            placement="bottom-end"
            title="Columns"
            content={
              <div className="w-52 space-y-2">
                {columns.map((c) => (
                  <Checkbox
                    key={c.key}
                    label={c.header}
                    checked={!hidden.has(c.key)}
                    disabled={c.hideable === false || (!hidden.has(c.key) && visibleCols.length === 1)}
                    onChange={() =>
                      setHidden((h) => {
                        const n = new Set(h);
                        if (n.has(c.key)) n.delete(c.key);
                        else n.add(c.key);
                        return n;
                      })
                    }
                  />
                ))}
              </div>
            }
          >
            <Button size="sm" variant="outline" icon="layout-columns" aria-label="Choose columns">
              <span className="max-sm:hidden">Columns</span>
            </Button>
          </Popover>
          <Button size="sm" variant="outline" iconOnly icon={dense ? 'layout-rows' : 'list'} aria-label={dense ? 'Comfortable rows' : 'Compact rows'} aria-pressed={dense} onClick={() => setDense((d) => !d)} />
          <Dropdown
            placement="bottom-end"
            items={[
              { id: 'csv', label: `Export CSV (${scope})`, icon: 'file-csv', onSelect: () => downloadFile(`${exportFileName}.csv`, toCsv(exportRows, exportCols), 'text/csv;charset=utf-8') },
              { id: 'json', label: `Export JSON (${scope})`, icon: 'file-json', onSelect: () => downloadFile(`${exportFileName}.json`, toJson(exportRows, exportCols), 'application/json') },
              { type: 'divider', id: 'd' },
              { id: 'print', label: `Print (${scope})`, icon: 'printer', onSelect: () => printRows(title, exportRows, exportCols) },
            ]}
            trigger={(p) => (
              <Button size="sm" variant="outline" icon="download" aria-label="Export" {...p}>
                <span className="max-sm:hidden">Export</span>
              </Button>
            )}
          />
        </div>
      </div>

      {/* Filter row */}
      {showFilters && hasFilters && (
        <div className="grid gap-3 border-b border-border bg-surface-muted/50 p-3 sm:grid-cols-2 lg:grid-cols-4">
          {columns
            .filter((c) => c.filter)
            .map((c) => (
              <ColumnFilter key={c.key} column={c} data={data} value={filters[c.key]} onChange={(v) => setFilters((f) => ({ ...f, [c.key]: v }))} />
            ))}
        </div>
      )}

      {/* Table */}
      <div className={cn('overflow-x-auto', stickyHeader && 'max-h-[32rem]')}>
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">
            {title}, {sorted.length} rows. Sortable column headers are buttons; hold Shift to sort by several columns{sort.length ? `. Sorted by ${sort.map((s) => `${columns.find((c) => c.key === s.key)?.header} ${s.dir === 'asc' ? 'ascending' : 'descending'}`).join(', then ')}` : ''}
          </caption>
          <thead className={cn('bg-surface-muted text-start text-xs font-semibold uppercase tracking-wide text-fg-muted', stickyHeader && 'sticky top-0 z-[1]')}>
            <tr>
              {selectable && (
                <th scope="col" className="w-10 px-3 py-2.5">
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={allOnPage}
                    indeterminate={!allOnPage && someOnPage}
                    onChange={() =>
                      setSelected((s) => {
                        const n = new Set(s);
                        pageKeys.forEach((k) => (allOnPage ? n.delete(k) : n.add(k)));
                        return n;
                      })
                    }
                  />
                </th>
              )}
              {visibleCols.map((c) => {
                const s = sort.find((x) => x.key === c.key);
                const order = sort.length > 1 && s ? sort.indexOf(s) + 1 : null;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={s ? (s.dir === 'asc' ? 'ascending' : 'descending') : c.sortable ? 'none' : undefined}
                    className={cn('whitespace-nowrap px-3 py-2.5', c.align === 'end' ? 'text-end' : c.align === 'center' ? 'text-center' : 'text-start')}
                    style={c.width ? { width: c.width } : undefined}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        onClick={(e) => toggleSort(c.key, e.shiftKey)}
                        className={cn('inline-flex items-center gap-1 uppercase hover:text-fg', s && 'text-fg')}
                      >
                        {c.header}
                        <Icon name={s ? (s.dir === 'asc' ? 'arrow-up' : 'arrow-down') : 'chevrons-up-down'} size={14} className={s ? '' : 'opacity-40'} />
                        {order && <span className="text-[10px] text-primary">{order}</span>}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={visibleCols.length + (selectable ? 1 : 0)} className="px-3 py-12 text-center text-fg-muted">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const k = rowKey(row);
                const isSel = selected.has(k);
                return (
                  <tr
                    key={k}
                    aria-selected={selectable ? isSel : undefined}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(
                      'border-t border-border transition-colors',
                      striped && 'even:bg-surface-muted/40',
                      isSel ? 'bg-primary-soft/60' : 'hover:bg-surface-muted/60',
                      onRowClick && 'cursor-pointer',
                    )}
                  >
                    {selectable && (
                      <td className={cn('px-3', dense ? 'py-1.5' : 'py-2.5')} onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          aria-label={`Select row ${k}`}
                          checked={isSel}
                          onChange={() =>
                            setSelected((s) => {
                              const n = new Set(s);
                              if (n.has(k)) n.delete(k);
                              else n.add(k);
                              return n;
                            })
                          }
                        />
                      </td>
                    )}
                    {visibleCols.map((c) => (
                      <td
                        key={c.key}
                        className={cn(
                          'px-3 text-fg',
                          dense ? 'py-1.5' : 'py-2.5',
                          c.width ? 'whitespace-normal' : 'whitespace-nowrap',
                          c.align === 'end' ? 'text-end tabular-nums' : c.align === 'center' ? 'text-center' : 'text-start',
                          c.className,
                        )}
                      >
                        {c.cell ? c.cell(row) : text(valueOf(c, row))}
                      </td>
                    ))}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-2.5 text-sm text-fg-muted">
        <div className="flex items-center gap-2">
          <span>Rows per page</span>
          <Select size="sm" aria-label="Rows per page" value={String(pageSize)} onChange={(e) => setPageSize(+e.target.value)} options={pageSizes.map((n) => ({ value: String(n), label: String(n) }))} className="w-20" />
          <span aria-live="polite">
            {sorted.length ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, sorted.length)} of ${sorted.length.toLocaleString('en-IN')}` : '0 of 0'}
            {sorted.length !== data.length && ` (filtered from ${data.length.toLocaleString('en-IN')})`}
          </span>
        </div>
        <Pagination page={page} total={pages} onChange={setPage} size="sm" />
      </div>
    </div>
  );
}

function ColumnFilter<T>({ column, data, value, onChange }: { column: DataColumn<T>; data: T[]; value?: FilterValue; onChange: (v: FilterValue) => void }) {
  const label = <span className="mb-1 block text-xs font-medium text-fg-muted">{column.header}</span>;
  if (column.filter === 'select') {
    const opts = column.options ?? [...new Set(data.map((r) => text(valueOf(column, r))))].filter(Boolean).sort();
    return (
      <label className="block">
        {label}
        <Select size="sm" aria-label={column.header} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} options={[{ value: '', label: 'All' }, ...opts.map((o) => ({ value: o, label: o }))]} />
      </label>
    );
  }
  if (column.filter === 'range') {
    const v = (value as { min?: string; max?: string }) ?? {};
    const isDate = data.some((r) => valueOf(column, r) instanceof Date);
    return (
      <fieldset>
        <legend className="mb-1 text-xs font-medium text-fg-muted">{column.header}</legend>
        <div className="flex items-center gap-1.5">
          <Input size="sm" type={isDate ? 'date' : 'number'} aria-label={`${column.header} from`} placeholder="Min" value={v.min ?? ''} onChange={(e) => onChange({ ...v, min: e.target.value })} />
          <span className="text-fg-subtle">–</span>
          <Input size="sm" type={isDate ? 'date' : 'number'} aria-label={`${column.header} to`} placeholder="Max" value={v.max ?? ''} onChange={(e) => onChange({ ...v, max: e.target.value })} />
        </div>
      </fieldset>
    );
  }
  return (
    <label className="block">
      {label}
      <Input size="sm" aria-label={column.header} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={`Filter ${column.header.toLowerCase()}`} />
    </label>
  );
}
