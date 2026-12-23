import { useRef } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface FilterChip {
  key: string;
  /** Field name, e.g. "Status". */
  label: string;
  /** Chosen value, e.g. "Active". */
  value: string;
  onRemove: () => void;
}

/** "12 to 40", "from 12" or "up to 40". Empty when neither end is set. */
export function rangeText(min?: string, max?: string, show: (v: string) => string = (v) => v): string {
  return min && max ? `${show(min)} to ${show(max)}` : min ? `from ${show(min)}` : max ? `up to ${show(max)}` : '';
}

/** Active filters as removable chips, with one button that clears them all. Renders nothing without filters. */
export function FilterChips({ chips, onClearAll, className }: { chips: FilterChip[]; onClearAll: () => void; className?: string }) {
  const group = useRef<HTMLDivElement>(null);
  if (!chips.length) return null;
  return (
    <div ref={group} role="group" aria-label="Active filters" tabIndex={-1} className={cn('flex flex-wrap items-center gap-2 outline-none', className)}>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          aria-label={`Remove filter ${c.label}: ${c.value}`}
          onClick={() => {
            c.onRemove();
            // The pressed chip disappears, so keep the keyboard position in the group.
            group.current?.focus({ preventScroll: true });
          }}
          className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary-soft py-1 ps-3 pe-2 text-xs font-medium text-primary-soft-fg hover:brightness-95"
        >
          <span className="truncate">
            {c.label}: {c.value}
          </span>
          <Icon name="close" size={12} />
        </button>
      ))}
      <button type="button" onClick={onClearAll} className="rounded-sm px-1 text-xs font-medium text-link hover:underline">
        Clear all filters
      </button>
    </div>
  );
}
