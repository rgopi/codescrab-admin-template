import { cn } from '@/utilities/cn';

export interface FilterPillsProps<V extends string> {
  /** Accessible name, such as "Status". */
  label: string;
  options: readonly (V | { value: V; label: string; count?: number })[];
  value: V;
  onChange: (value: V) => void;
  className?: string;
}

/** One choice from a short list, for filtering what is below. Wraps on small screens. */
export function FilterPills<V extends string>({ label, options, value, onChange, className }: FilterPillsProps<V>) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((raw) => {
        const o: { value: V; label: string; count?: number } = typeof raw === 'string' ? { value: raw, label: raw } : raw;
        const on = o.value === value;
        return (
          <button key={o.value} type="button" aria-pressed={on} onClick={() => onChange(o.value)} className={cn('inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm', on ? 'border-primary bg-primary text-on-primary' : 'border-border-strong bg-surface text-fg hover:border-primary')}>
            {o.label}
            {o.count !== undefined && <span className="text-xs tabular-nums opacity-80">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
