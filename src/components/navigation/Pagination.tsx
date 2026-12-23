import { Select } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

/** Page numbers with ellipses, e.g. [1, '…', 4, 5, 6, '…', 20]. */
export function pageRange(page: number, total: number, siblings = 1): (number | '…')[] {
  const size = siblings * 2 + 5;
  if (total <= size) return Array.from({ length: total }, (_, i) => i + 1);
  const left = Math.max(page - siblings, 2);
  const right = Math.min(page + siblings, total - 1);
  const out: (number | '…')[] = [1];
  if (left > 2) out.push('…');
  else for (let i = 2; i < left; i++) out.push(i);
  for (let i = left; i <= right; i++) out.push(i);
  if (right < total - 1) out.push('…');
  else for (let i = right + 1; i < total; i++) out.push(i);
  out.push(total);
  return out;
}

export interface PaginationProps {
  page: number;
  total: number;
  onChange: (page: number) => void;
  siblings?: number;
  size?: 'sm' | 'md' | 'lg';
  /** "simple" is Previous/Next with text; "compact" is arrows with a page picker. */
  variant?: 'default' | 'simple' | 'rounded' | 'outline' | 'compact';
  showEdges?: boolean;
  /** Horizontal position in the container. */
  align?: 'start' | 'center' | 'end';
  /** Swap the page numbers for "3 / 20" below the sm breakpoint. */
  responsive?: boolean;
  /** Accessible name; set it when a page has several paginations. */
  label?: string;
  className?: string;
}

const ALIGN = { start: 'justify-start', center: 'justify-center', end: 'justify-end' };

/** Page navigation: numbered (default, rounded, outline), simple (previous/next) or compact (page picker). */
export function Pagination({ page, total, onChange, siblings = 1, size = 'md', variant = 'default', showEdges = false, align = 'start', responsive, label = 'Pagination', className }: PaginationProps) {
  const btn = cn(
    'inline-flex items-center justify-center font-medium transition-colors disabled:pointer-events-none disabled:opacity-40',
    size === 'sm' ? 'h-8 min-w-8 px-2 text-xs' : size === 'lg' ? 'h-11 min-w-11 px-4 text-base' : 'h-9 min-w-9 px-3 text-sm',
    variant === 'outline' && 'border border-border',
    variant === 'rounded' ? 'rounded-full' : 'rounded-control',
  );
  const idle = 'text-fg-muted hover:bg-surface-muted hover:text-fg';
  const go = (p: number) => onChange(Math.min(Math.max(1, p), total));

  if (variant === 'simple') {
    return (
      <nav aria-label={label} className={cn('flex flex-wrap items-center gap-3', ALIGN[align], className)}>
        <button type="button" className={cn(btn, 'border border-border', idle)} disabled={page <= 1} onClick={() => go(page - 1)}>
          <Icon name="chevron-left" size={16} className="rtl:rotate-180" /> Previous
        </button>
        <span className="text-sm text-fg-muted" aria-live="polite">
          Page <span className="font-medium text-fg">{page}</span> of {total}
        </span>
        <button type="button" className={cn(btn, 'border border-border', idle)} disabled={page >= total} onClick={() => go(page + 1)}>
          Next <Icon name="chevron-right" size={16} className="rtl:rotate-180" />
        </button>
      </nav>
    );
  }

  if (variant === 'compact') {
    const arrow = (icon: string, text: string, to: number, off: boolean) => (
      <button type="button" className={cn(btn, 'border border-border px-0', idle)} disabled={off} onClick={() => go(to)} aria-label={text}>
        <Icon name={icon} size={16} className="rtl:rotate-180" />
      </button>
    );
    return (
      <nav aria-label={label} className={cn('flex items-center gap-1.5', ALIGN[align], className)}>
        {showEdges && arrow('chevrons-left', 'First page', 1, page <= 1)}
        {arrow('chevron-left', 'Previous page', page - 1, page <= 1)}
        <Select size={size} aria-label="Go to page" value={String(page)} onChange={(e) => go(Number(e.target.value))} className="w-20">
          {Array.from({ length: total }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </Select>
        <span className="px-1 text-sm whitespace-nowrap text-fg-muted">of {total}</span>
        {arrow('chevron-right', 'Next page', page + 1, page >= total)}
        {showEdges && arrow('chevrons-right', 'Last page', total, page >= total)}
      </nav>
    );
  }

  return (
    <nav aria-label={label} className={className}>
      <ul className={cn('flex flex-wrap items-center gap-1', ALIGN[align])}>
        {showEdges && (
          <li>
            <button type="button" className={cn(btn, idle)} disabled={page <= 1} onClick={() => go(1)} aria-label="First page">
              <Icon name="chevrons-left" size={16} className="rtl:rotate-180" />
            </button>
          </li>
        )}
        <li>
          <button type="button" className={cn(btn, idle)} disabled={page <= 1} onClick={() => go(page - 1)} aria-label="Previous page">
            <Icon name="chevron-left" size={16} className="rtl:rotate-180" />
          </button>
        </li>
        {responsive && (
          <li className="px-2 text-sm whitespace-nowrap text-fg-muted sm:hidden">
            <span className="font-medium text-fg">{page}</span> / {total}
          </li>
        )}
        {pageRange(page, total, siblings).map((p, i) =>
          p === '…' ? (
            <li key={`gap-${i}`} className={cn('px-1 text-fg-subtle', responsive && 'max-sm:hidden')} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p} className={cn(responsive && 'max-sm:hidden')}>
              <button
                type="button"
                className={cn(btn, p === page ? cn('bg-primary text-on-primary', variant === 'outline' && 'border-primary') : idle)}
                aria-current={p === page ? 'page' : undefined}
                aria-label={`Page ${p}`}
                onClick={() => go(p)}
              >
                {p}
              </button>
            </li>
          ),
        )}
        <li>
          <button type="button" className={cn(btn, idle)} disabled={page >= total} onClick={() => go(page + 1)} aria-label="Next page">
            <Icon name="chevron-right" size={16} className="rtl:rotate-180" />
          </button>
        </li>
        {showEdges && (
          <li>
            <button type="button" className={cn(btn, idle)} disabled={page >= total} onClick={() => go(total)} aria-label="Last page">
              <Icon name="chevrons-right" size={16} className="rtl:rotate-180" />
            </button>
          </li>
        )}
      </ul>
    </nav>
  );
}

/** Number of pages for a record count; never less than 1. */
export const pageCount = (records: number, pageSize: number) => Math.max(1, Math.ceil(records / pageSize));

export interface PaginationBarProps extends Omit<PaginationProps, 'total' | 'align'> {
  /** Total number of records (not pages). */
  records: number;
  pageSize: number;
  onPageSizeChange?: (size: number) => void;
  pageSizes?: number[];
}

/** Table footer: rows-per-page picker, "Showing 11–20 of 200 records" and page buttons. */
export function PaginationBar({ records, pageSize, onPageSizeChange, pageSizes = [10, 25, 50, 100], page, className, ...rest }: PaginationBarProps) {
  const from = records ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(page * pageSize, records);
  return (
    <div className={cn('flex flex-wrap items-center justify-between gap-3 text-sm text-fg-muted', className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {onPageSizeChange && (
          <span className="flex items-center gap-2">
            Rows per page
            <Select size="sm" aria-label="Rows per page" value={String(pageSize)} onChange={(e) => onPageSizeChange(Number(e.target.value))} options={pageSizes.map((n) => ({ value: String(n), label: String(n) }))} className="w-20" />
          </span>
        )}
        <span aria-live="polite">
          Showing <span className="font-medium text-fg">{from}–{to}</span> of <span className="font-medium text-fg">{records.toLocaleString('en-IN')}</span> records
        </span>
      </div>
      <Pagination page={page} total={pageCount(records, pageSize)} responsive {...rest} />
    </div>
  );
}
