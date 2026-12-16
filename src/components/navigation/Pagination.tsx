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
  size?: 'sm' | 'md';
  variant?: 'default' | 'simple' | 'rounded';
  showEdges?: boolean;
  className?: string;
}

/** Page navigation: numbered, compact "simple" (prev/next with x of y) or rounded. */
export function Pagination({ page, total, onChange, siblings = 1, size = 'md', variant = 'default', showEdges = false, className }: PaginationProps) {
  const btn = cn(
    'inline-flex items-center justify-center font-medium transition-colors disabled:pointer-events-none disabled:opacity-40',
    size === 'sm' ? 'h-8 min-w-8 px-2 text-xs' : 'h-9 min-w-9 px-3 text-sm',
    variant === 'rounded' ? 'rounded-full' : 'rounded-control',
  );
  const idle = 'text-fg-muted hover:bg-surface-muted hover:text-fg';
  const go = (p: number) => onChange(Math.min(Math.max(1, p), total));

  if (variant === 'simple') {
    return (
      <nav aria-label="Pagination" className={cn('flex items-center gap-3', className)}>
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

  return (
    <nav aria-label="Pagination" className={className}>
      <ul className="flex flex-wrap items-center gap-1">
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
        {pageRange(page, total, siblings).map((p, i) =>
          p === '…' ? (
            <li key={`gap-${i}`} className="px-1 text-fg-subtle" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>
              <button
                type="button"
                className={cn(btn, p === page ? 'bg-primary text-on-primary' : idle)}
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
