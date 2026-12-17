import { cn } from '@/utilities/cn';

export interface GalleryFilterProps {
  categories: string[];
  value: string;
  onChange: (category: string) => void;
  /** Number of pictures per category; "All" uses `total`. */
  counts?: Record<string, number>;
  total?: number;
  /** Label for the "show everything" chip. Default "All". */
  allLabel?: string;
  className?: string;
}

/** Category chips. The first chip shows every picture. */
export function GalleryFilter({ categories, value, onChange, counts, total, allLabel = 'All', className }: GalleryFilterProps) {
  return (
    <div className={cn('flex flex-wrap gap-2', className)} role="group" aria-label="Filter by category">
      {[allLabel, ...categories].map((c) => {
        const active = value === c;
        const n = c === allLabel ? total : counts?.[c];
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(c)}
            className={cn(
              'rounded-full border px-3 py-1 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              active ? 'border-primary bg-primary text-on-primary' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg',
            )}
          >
            {c}
            {n !== undefined && <span className="ms-1.5 tabular-nums opacity-75">{n}</span>}
          </button>
        );
      })}
    </div>
  );
}
