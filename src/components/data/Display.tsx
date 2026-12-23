import { useState, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { initials as getInitials } from '@/utilities/format';
import { bgTone, softStatic, type Tone } from '@/utilities/tones';

/* ------------------------------------------------------------------ Avatar */

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
const AVATAR: Record<AvatarSize, string> = {
  xs: 'size-6 text-[0.625rem]',
  sm: 'size-8 text-xs',
  md: 'size-10 text-sm',
  lg: 'size-12 text-base',
  xl: 'size-16 text-lg',
  '2xl': 'size-28 text-3xl',
};
const STATUS_DOT: Record<AvatarSize, string> = { xs: 'size-1.5', sm: 'size-2', md: 'size-2.5', lg: 'size-3', xl: 'size-3.5', '2xl': 'size-5' };
const AVATAR_TONES: Tone[] = ['primary', 'success', 'warning', 'info', 'danger', 'secondary'];

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  shape?: 'circle' | 'rounded';
  status?: 'online' | 'away' | 'busy' | 'offline';
  /** Color for initials; defaults to one derived from the name. */
  tone?: Tone;
  className?: string;
}

const STATUS_CLASS = { online: 'bg-success', away: 'bg-warning', busy: 'bg-danger', offline: 'bg-fg-subtle' };

/** Picture or initials, with an optional presence dot. Falls back to initials if the image fails. */
export function Avatar({ name, src, size = 'md', shape = 'circle', status, tone, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const t = tone ?? AVATAR_TONES[hash % AVATAR_TONES.length]!;
  return (
    <span className={cn('relative inline-flex shrink-0', className)}>
      {src && !failed ? (
        <img src={src} alt={name} onError={() => setFailed(true)} className={cn('object-cover', AVATAR[size], shape === 'circle' ? 'rounded-full' : 'rounded-control')} />
      ) : (
        <span
          role="img"
          aria-label={name}
          className={cn('grid place-items-center font-semibold', AVATAR[size], shape === 'circle' ? 'rounded-full' : 'rounded-control', softStatic[t])}
        >
          {getInitials(name)}
        </span>
      )}
      {status && (
        <span
          aria-label={status}
          className={cn('absolute end-0 bottom-0 rounded-full ring-2 ring-surface', STATUS_DOT[size], STATUS_CLASS[status])}
        />
      )}
    </span>
  );
}

/** Overlapping avatars with a "+n" counter. */
export function AvatarGroup({ people, max = 4, size = 'sm' }: { people: { name: string; src?: string }[]; max?: number; size?: AvatarSize }) {
  const shown = people.slice(0, max);
  const rest = people.length - shown.length;
  return (
    <div className="flex -space-x-2 rtl:space-x-reverse" aria-label={`${people.length} people`}>
      {shown.map((p) => (
        <Avatar key={p.name} name={p.name} src={p.src} size={size} className="rounded-full ring-2 ring-surface" />
      ))}
      {rest > 0 && (
        <span className={cn('grid place-items-center rounded-full bg-surface-muted font-semibold text-fg-muted ring-2 ring-surface', AVATAR[size])} title={people.slice(max).map((p) => p.name).join(', ')}>
          +{rest}
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Rating */

export interface RatingProps {
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: number;
  /** Allow half stars when interactive. */
  allowHalf?: boolean;
  readOnly?: boolean;
  label?: string;
  showValue?: boolean;
}

/** Star rating: read-only display (with fractions) or keyboard-accessible input. */
export function Rating({ value, onChange, max = 5, size = 20, allowHalf, readOnly, label = 'Rating', showValue }: RatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const interactive = !readOnly && !!onChange;
  const shown = hover ?? value;
  const step = allowHalf ? 0.5 : 1;

  const star = (i: number) => {
    const fill = Math.max(0, Math.min(1, shown - i));
    return (
      <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
        <Icon name="star" size={size} className="absolute inset-0 text-border-strong" />
        <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
          <Icon name="star" size={size} className="fill-warning text-warning" />
        </span>
        {interactive && (
          <>
            {allowHalf && (
              <span
                className="absolute inset-y-0 start-0 w-1/2 cursor-pointer"
                onMouseEnter={() => setHover(i + 0.5)}
                onClick={() => onChange!(i + 0.5)}
              />
            )}
            <span
              className={cn('absolute inset-y-0 end-0 cursor-pointer', allowHalf ? 'w-1/2' : 'w-full')}
              onMouseEnter={() => setHover(i + 1)}
              onClick={() => onChange!(i + 1)}
            />
          </>
        )}
      </span>
    );
  };

  return (
    <span className="inline-flex items-center gap-2">
      <span
        role={interactive ? 'slider' : 'img'}
        aria-label={interactive ? label : `${label}: ${value} out of ${max}`}
        aria-valuemin={interactive ? 0 : undefined}
        aria-valuemax={interactive ? max : undefined}
        aria-valuenow={interactive ? value : undefined}
        tabIndex={interactive ? 0 : undefined}
        onMouseLeave={() => setHover(null)}
        onKeyDown={(e) => {
          if (!interactive) return;
          const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
          const inc = e.key === 'ArrowUp' || e.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
          const dec = e.key === 'ArrowDown' || e.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
          if (inc || dec) {
            e.preventDefault();
            onChange!(Math.max(0, Math.min(max, value + (inc ? step : -step))));
          }
        }}
        className="inline-flex gap-0.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {Array.from({ length: max }, (_, i) => star(i))}
      </span>
      {showValue && <span className="text-sm font-medium text-fg">{value.toFixed(1)}</span>}
    </span>
  );
}

/* ------------------------------------------------------------------ Timeline */

export interface TimelineEvent {
  id: string;
  title: ReactNode;
  time: ReactNode;
  description?: ReactNode;
  icon?: string;
  tone?: Tone;
}

/** Vertical list of events with icons or dots on a connecting line. */
export function Timeline({ events, className }: { events: TimelineEvent[]; className?: string }) {
  return (
    <ol className={cn('relative', className)}>
      {events.map((e, i) => (
        <li key={e.id} className="relative flex gap-4 pb-7 last:pb-0">
          {i < events.length - 1 && <span aria-hidden="true" className="absolute start-[0.9375rem] top-8 bottom-0 w-px bg-border" />}
          <span
            className={cn(
              'relative z-10 grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-surface',
              e.icon ? softStatic[e.tone ?? 'primary'] : 'bg-transparent',
            )}
          >
            {e.icon ? <Icon name={e.icon} size={16} /> : <span className={cn('size-2.5 rounded-full', bgTone[e.tone ?? 'primary'])} />}
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <p className="text-sm font-medium text-fg">{e.title}</p>
              <time className="text-xs text-fg-subtle">{e.time}</time>
            </div>
            {e.description && <div className="mt-1 text-sm text-fg-muted">{e.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ List group */

export function ListGroup({
  items,
  className,
}: {
  items: { id: string; title: ReactNode; description?: ReactNode; icon?: string; meta?: ReactNode; onClick?: () => void; active?: boolean }[];
  className?: string;
}) {
  return (
    <ul className={cn('divide-y divide-border overflow-hidden rounded-card border border-border bg-surface', className)}>
      {items.map((it) => {
        const body = (
          <>
            {it.icon && (
              <span className="grid size-9 shrink-0 place-items-center rounded-control bg-surface-muted text-fg-muted">
                <Icon name={it.icon} size={18} />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className={cn('block truncate text-sm font-medium', it.active ? 'text-link' : 'text-fg')}>{it.title}</span>
              {it.description && <span className="block truncate text-xs text-fg-muted">{it.description}</span>}
            </span>
            {it.meta && <span className="shrink-0 text-xs text-fg-subtle">{it.meta}</span>}
          </>
        );
        return (
          <li key={it.id}>
            {it.onClick ? (
              <button type="button" onClick={it.onClick} aria-current={it.active || undefined} className={cn('flex w-full items-center gap-3 px-4 py-3 text-start hover:bg-surface-muted', it.active && 'bg-primary-soft/50')}>
                {body}
              </button>
            ) : (
              <div className="flex items-center gap-3 px-4 py-3">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Keyboard key. */
export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded border border-border-strong bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-fg shadow-[0_1px_0_var(--color-border-strong)]">{children}</kbd>;
}
