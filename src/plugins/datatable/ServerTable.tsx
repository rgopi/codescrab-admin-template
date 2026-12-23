import type { ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Alert, EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { PaginationBar } from '@/components/navigation/Pagination';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import type { ServerTableState } from './useServerTable';

export interface ServerColumn<T> {
  /** Field name, also sent as `sort`. */
  key: string;
  header: string;
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  align?: 'start' | 'end';
  /** On small screens rows become cards; the primary column is the card title. */
  primary?: boolean;
  className?: string;
}

export interface ServerTableProps<T> {
  /** State from useServerTable(). */
  table: ServerTableState<T>;
  columns: ServerColumn<T>[];
  rowKey: (row: T) => string | number;
  /** Accessible name of the table. */
  caption: string;
  pageSizes?: number[];
  /** Adds a checkbox to each row. The choice stays when the page, sort or filters change. */
  selected?: ReadonlyMap<string | number, T>;
  onSelectedChange?: (selected: Map<string | number, T>) => void;
  /** Reads the name of a row for its checkbox. Defaults to the row key. */
  rowLabel?: (row: T) => string;
  className?: string;
}

/**
 * Table for server-side data: sortable headers, skeleton rows while loading,
 * an error with Retry, an empty state, and cards instead of rows on phones.
 */
export function ServerTable<T>({ table: t, columns, rowKey, caption, pageSizes = [10, 25, 50, 100], selected, onSelectedChange, rowLabel, className }: ServerTableProps<T>) {
  const value = (c: ServerColumn<T>, row: T): ReactNode => (c.cell ? c.cell(row) : String((row as Record<string, unknown>)[c.key] ?? ''));
  const loading = t.status === 'loading';
  const firstLoad = loading && !t.rows.length;
  const primary = columns.find((c) => c.primary) ?? columns[0]!;
  const sortable = columns.filter((c) => c.sortable);
  const onPage = selected ? t.rows.filter((r) => selected.has(rowKey(r))).length : 0;
  const choose = (rows: T[], on: boolean) => {
    const next = new Map(selected);
    for (const r of rows) {
      if (on) next.set(rowKey(r), r);
      else next.delete(rowKey(r));
    }
    onSelectedChange?.(next);
  };
  const pageBox = (label?: string) => (
    <Checkbox label={label} aria-label={label ? undefined : 'Select all rows on this page'} checked={onPage > 0 && onPage === t.rows.length} indeterminate={onPage > 0 && onPage < t.rows.length} disabled={!t.rows.length} onChange={() => choose(t.rows, onPage < t.rows.length)} />
  );
  const rowBox = (r: T) => <Checkbox aria-label={`Select ${rowLabel?.(r) ?? rowKey(r)}`} checked={selected!.has(rowKey(r))} onChange={() => choose([r], !selected!.has(rowKey(r)))} />;

  if (t.status === 'error')
    return (
      <div className={cn('p-5', className)}>
        <Alert tone="danger" title="The records could not be loaded" actions={<Button size="sm" tone="danger" icon="refresh" onClick={t.reload}>Try again</Button>}>
          {t.error}
        </Alert>
      </div>
    );
  if (!loading && !t.rows.length)
    return (
      <EmptyState
        className={className}
        icon="search"
        title={t.filtered ? 'No matching records' : 'No records yet'}
        description={t.filtered ? 'No record matches the search and filters.' : 'Records appear here once the first one is added.'}
        actions={t.filtered && <Button variant="outline" tone="secondary" onClick={t.reset}>Clear search and filters</Button>}
      />
    );

  return (
    <div className={className} aria-busy={loading}>
      <p role="status" className="sr-only">
        {loading ? 'Loading records' : `${t.total} records`}
      </p>
      {selected && selected.size > 0 && (
        <p className="flex flex-wrap items-center gap-3 border-b border-border bg-primary-soft px-4 py-2 text-sm font-medium text-primary-soft-fg">
          {selected.size} selected{selected.size > onPage && `, ${selected.size - onPage} not on this page`}
          <button type="button" className="rounded-sm underline underline-offset-2" onClick={() => onSelectedChange?.(new Map())}>
            Clear selection
          </button>
        </p>
      )}
      {/* Phones: one card per record. */}
      <div className="md:hidden">
        <div className="flex items-center gap-2 border-b border-border p-3 text-sm">
          <label className="flex min-w-0 flex-1 items-center gap-2 text-fg-muted">
            Sort by
            <select value={t.sort} onChange={(e) => t.setSort(e.target.value, t.direction)} className="h-9 min-w-0 flex-1 rounded-control border border-border-strong bg-surface px-2 text-fg">
              {!sortable.some((c) => c.key === t.sort) && <option value={t.sort}>Default</option>}
              {sortable.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.header}
                </option>
              ))}
            </select>
          </label>
          <Button size="sm" variant="outline" tone="secondary" icon={t.direction === 'asc' ? 'arrow-up' : 'arrow-down'} aria-label={t.direction === 'asc' ? 'Ascending, change to descending' : 'Descending, change to ascending'} onClick={() => t.setSort(t.sort, t.direction === 'asc' ? 'desc' : 'asc')} />
        </div>
        {selected && <div className="border-b border-border px-4 py-3">{pageBox('Select all on this page')}</div>}
        <ul className={cn('divide-y divide-border', loading && !firstLoad && 'opacity-60')}>
          {firstLoad
            ? Array.from({ length: 4 }, (_, i) => (
                <li key={i} className="p-4">
                  <Skeleton lines={3} />
                </li>
              ))
            : t.rows.map((r) => (
                <li key={rowKey(r)} className="p-4">
                  <div className="flex items-start gap-3 font-medium text-fg">
                    {selected && <span className="pt-0.5">{rowBox(r)}</span>}
                    <div className="min-w-0">{value(primary, r)}</div>
                  </div>
                  <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
                    {columns
                      .filter((c) => c !== primary)
                      .map((c) => (
                        <div key={c.key} className="contents">
                          <dt className="text-fg-muted">{c.header}</dt>
                          <dd className="min-w-0 text-end break-words text-fg">{value(c, r)}</dd>
                        </div>
                      ))}
                  </dl>
                </li>
              ))}
        </ul>
      </div>
      {/* Wider screens: a table that scrolls sideways inside its card when needed. */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b border-border bg-surface-muted">
            <tr>
              {selected && <th scope="col" className="w-10 ps-4">{pageBox()}</th>}
              {columns.map((c) => {
                const on = t.sort === c.key;
                return (
                  <th key={c.key} scope="col" aria-sort={on ? (t.direction === 'asc' ? 'ascending' : 'descending') : undefined} className={cn('px-4 py-3 font-semibold whitespace-nowrap text-fg', c.align === 'end' ? 'text-end' : 'text-start')}>
                    {c.sortable ? (
                      <button type="button" onClick={() => t.setSort(c.key, on && t.direction === 'asc' ? 'desc' : 'asc')} className="inline-flex items-center gap-1 rounded-sm hover:text-link">
                        {c.header}
                        <Icon name={on ? (t.direction === 'asc' ? 'arrow-up' : 'arrow-down') : 'chevrons-up-down'} size={14} className={on ? 'text-link' : 'text-fg-subtle'} />
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className={cn('divide-y divide-border transition-opacity', loading && !firstLoad && 'opacity-60')}>
            {firstLoad
              ? Array.from({ length: Math.min(t.pageSize, 10) }, (_, i) => (
                  <tr key={i}>
                    {selected && <td />}
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-3.5">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              : t.rows.map((r) => (
                  <tr key={rowKey(r)} aria-selected={selected ? selected.has(rowKey(r)) : undefined} className={selected?.has(rowKey(r)) ? 'bg-primary-soft/60' : 'hover:bg-surface-muted/60'}>
                    {selected && <td className="w-10 ps-4">{rowBox(r)}</td>}
                    {columns.map((c) => (
                      <td key={c.key} className={cn('px-4 py-3 text-fg', c.align === 'end' && 'text-end tabular-nums', c.className)}>
                        {value(c, r)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <PaginationBar className="border-t border-border p-4" records={t.total} page={t.page} pageSize={t.pageSize} pageSizes={pageSizes} onPageSizeChange={t.setPageSize} onChange={t.setPage} />
    </div>
  );
}
