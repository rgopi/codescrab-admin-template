import { useMemo, useState, type ReactNode } from 'react';
import { Checkbox } from '@/components/forms/Choice';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Cell renderer; defaults to `row[key]`. */
  cell?: (row: T) => ReactNode;
  /** Value used for sorting; enables sorting when given (or when `sortable`). */
  sortValue?: (row: T) => string | number;
  sortable?: boolean;
  align?: 'start' | 'center' | 'end';
  className?: string;
  /** Hide below this breakpoint in the responsive table. */
  hideBelow?: 'sm' | 'md' | 'lg';
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  striped?: boolean;
  hover?: boolean;
  bordered?: boolean;
  dense?: boolean;
  /** Sticky header inside a scroll container (set a max height with className). */
  stickyHeader?: boolean;
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (keys: string[]) => void;
  /** Render rows as stacked cards on small screens. */
  stackOnMobile?: boolean;
  empty?: ReactNode;
  caption?: ReactNode;
  className?: string;
}

const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };
const ALIGN = { start: 'text-start', center: 'text-center', end: 'text-end' };

/** Responsive table with sorting, selection, striping and card layout on phones. */
export function Table<T>({
  columns,
  rows,
  rowKey,
  striped,
  hover = true,
  bordered,
  dense,
  stickyHeader,
  selectable,
  selected = [],
  onSelectedChange,
  stackOnMobile,
  empty = 'No records found.',
  caption,
  className,
}: TableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 'asc' | 'desc' } | null>(null);

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col) return rows;
    const get = col.sortValue ?? ((r: T) => (r as Record<string, unknown>)[col.key] as string | number);
    return [...rows].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
      return sort.dir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sort, columns]);

  const allKeys = rows.map(rowKey);
  const allSelected = allKeys.length > 0 && allKeys.every((k) => selected.includes(k));
  const someSelected = !allSelected && allKeys.some((k) => selected.includes(k));
  const toggle = (k: string) => onSelectedChange?.(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k]);

  const pad = dense ? 'px-3 py-2' : 'px-4 py-3';
  const cellValue = (col: Column<T>, row: T) => (col.cell ? col.cell(row) : String((row as Record<string, unknown>)[col.key] ?? ''));

  return (
    <div className={cn('overflow-auto rounded-card border border-border bg-surface', className)}>
      <table className={cn('w-full text-sm', stackOnMobile && 'max-sm:block')}>
        {caption && <caption className="px-4 py-3 text-start text-sm text-fg-muted">{caption}</caption>}
        <thead className={cn('bg-surface-muted text-xs font-semibold tracking-wide text-fg-muted uppercase', stickyHeader && 'sticky top-0 z-10', stackOnMobile && 'max-sm:hidden')}>
          <tr>
            {selectable && (
              <th scope="col" className={cn(pad, 'w-10')}>
                <Checkbox
                  aria-label="Select all rows"
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={() => onSelectedChange?.(allSelected ? [] : allKeys)}
                />
              </th>
            )}
            {columns.map((col) => {
              const canSort = col.sortable || !!col.sortValue;
              const dir = sort?.key === col.key ? sort.dir : undefined;
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={dir ? (dir === 'asc' ? 'ascending' : 'descending') : undefined}
                  className={cn(pad, ALIGN[col.align ?? 'start'], 'whitespace-nowrap', col.hideBelow && HIDE[col.hideBelow], bordered && 'border-e border-border last:border-e-0')}
                >
                  {canSort ? (
                    <button
                      type="button"
                      onClick={() => setSort((s) => (s?.key !== col.key ? { key: col.key, dir: 'asc' } : s.dir === 'asc' ? { key: col.key, dir: 'desc' } : null))}
                      className="inline-flex items-center gap-1 uppercase hover:text-fg"
                    >
                      {col.header}
                      <Icon name={dir === 'asc' ? 'chevron-up' : dir === 'desc' ? 'chevron-down' : 'chevrons-up-down'} size={14} className={cn(!dir && 'opacity-40')} />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className={cn('divide-y divide-border', stackOnMobile && 'max-sm:block max-sm:divide-y-0')}>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-4 py-10 text-center text-fg-muted">
                {empty}
              </td>
            </tr>
          ) : (
            sorted.map((row, i) => {
              const k = rowKey(row);
              const isSel = selected.includes(k);
              return (
                <tr
                  key={k}
                  aria-selected={selectable ? isSel : undefined}
                  className={cn(
                    'transition-colors',
                    striped && i % 2 === 1 && 'bg-surface-muted/40',
                    hover && 'hover:bg-surface-muted/60',
                    isSel && 'bg-primary-soft/50 hover:bg-primary-soft/70',
                    stackOnMobile && 'max-sm:block max-sm:border-b max-sm:border-border max-sm:p-3',
                  )}
                >
                  {selectable && (
                    <td className={cn(pad, stackOnMobile && 'max-sm:block max-sm:p-0 max-sm:pb-2')}>
                      <Checkbox aria-label={`Select row ${i + 1}`} checked={isSel} onChange={() => toggle(k)} />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      data-label={typeof col.header === 'string' ? col.header : undefined}
                      className={cn(
                        pad,
                        ALIGN[col.align ?? 'start'],
                        'whitespace-nowrap text-fg',
                        col.hideBelow && !stackOnMobile && HIDE[col.hideBelow],
                        bordered && 'border-e border-border last:border-e-0',
                        stackOnMobile && 'max-sm:flex max-sm:whitespace-normal max-sm:justify-between max-sm:gap-4 max-sm:px-0 max-sm:py-1 max-sm:text-end max-sm:before:font-medium max-sm:before:text-fg-muted max-sm:before:content-[attr(data-label)]',
                        col.className,
                      )}
                    >
                      {cellValue(col, row)}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
