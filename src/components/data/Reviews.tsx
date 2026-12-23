import { useId, type ReactNode } from 'react';
import { Badge } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { formatDate } from '@/utilities/format';
import { Avatar, Rating } from './Display';

/* ------------------------------------------------------------- rating input */

export const RATING_WORDS = ['Very poor', 'Poor', 'Average', 'Good', 'Excellent'];
const FACES = ['angry', 'frown', 'meh', 'smile', 'laugh'];

export interface RatingChoiceProps {
  /** 0 means nothing chosen yet. */
  value: number;
  onChange: (value: number) => void;
  /** Accessible name of the group. */
  label: string;
  /** stars, hearts and faces go from 1 to 5; scale goes from 1 to 10. */
  variant?: 'stars' | 'hearts' | 'faces' | 'scale';
  invalid?: boolean;
  /** Id of the hint or error text. */
  describedBy?: string;
  className?: string;
}

/** Rating question built on native radio buttons: arrow keys move, and every option has a spoken name. */
export function RatingChoice({ value, onChange, label, variant = 'stars', invalid, describedBy, className }: RatingChoiceProps) {
  const name = useId();
  const max = variant === 'scale' ? 10 : 5;
  const fills = variant === 'stars' || variant === 'hearts';
  return (
    <div role="radiogroup" aria-label={label} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={cn('flex flex-wrap items-center', fills ? 'gap-0.5' : 'gap-1.5', className)}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
        const on = fills ? n <= value : n === value;
        return (
          <label key={n} className="cursor-pointer" title={max === 5 ? RATING_WORDS[n - 1] : undefined}>
            <input type="radio" name={name} value={n} checked={value === n} onChange={() => onChange(n)} aria-label={max === 5 ? `${n} of 5, ${RATING_WORDS[n - 1]}` : `${n} of 10`} className="peer sr-only" />
            <span
              className={cn(
                'grid place-items-center rounded-control outline-offset-2 transition peer-focus-visible:outline-2 peer-focus-visible:outline-ring',
                fills ? 'size-9 hover:scale-110' : 'size-10 border text-sm font-medium',
                fills && (on ? (variant === 'hearts' ? 'text-danger' : 'text-warning') : invalid ? 'text-danger' : 'text-border-strong'),
                !fills && (on ? 'border-primary bg-primary text-on-primary' : cn('text-fg-muted hover:bg-surface-muted hover:text-fg', invalid ? 'border-danger' : 'border-border')),
              )}
            >
              {variant === 'scale' ? n : <Icon name={variant === 'faces' ? FACES[n - 1]! : variant === 'hearts' ? 'heart' : 'star'} size={variant === 'faces' ? 22 : 26} className={cn(fills && on && (variant === 'hearts' ? 'fill-danger' : 'fill-warning'))} />}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ summary */

export interface Review {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  /** ISO date. */
  date: string;
  /** What was reviewed: a product or a service. */
  subject?: string;
  kind?: 'product' | 'service';
  verified?: boolean;
  helpful?: number;
  reply?: string;
}

export interface RatingStats {
  count: number;
  average: number;
  /** Reviews per star, five stars first. */
  distribution: { stars: number; count: number; percent: number }[];
}

/** Average, total and distribution of a list of reviews. Safe for an empty list. */
export function ratingStats(reviews: Pick<Review, 'rating'>[]): RatingStats {
  const count = reviews.length;
  return {
    count,
    average: count ? reviews.reduce((a, r) => a + r.rating, 0) / count : 0,
    distribution: [5, 4, 3, 2, 1].map((stars) => {
      const n = reviews.filter((r) => Math.round(r.rating) === stars).length;
      return { stars, count: n, percent: count ? Math.round((n / count) * 100) : 0 };
    }),
  };
}

export interface RatingSummaryProps {
  stats: RatingStats;
  /** Selected star filter (0 = all). With `onFilter`, the bars become buttons. */
  filter?: number;
  onFilter?: (stars: number) => void;
  /** inline: one line of text. stacked: number above the bars. row: number beside the bars. */
  layout?: 'row' | 'stacked' | 'inline';
  className?: string;
}

/** Average score, review count and rating distribution. */
export function RatingSummary({ stats, filter = 0, onFilter, layout = 'row', className }: RatingSummaryProps) {
  const total = `${stats.count.toLocaleString('en-IN')} ${stats.count === 1 ? 'review' : 'reviews'}`;
  if (layout === 'inline')
    return (
      <p className={cn('flex flex-wrap items-center gap-2 text-sm text-fg-muted', className)}>
        <Rating value={Number(stats.average.toFixed(1))} size={16} readOnly showValue />
        <span>({total})</span>
      </p>
    );
  return (
    <div className={cn('grid items-center gap-6', layout === 'row' && 'sm:grid-cols-[auto_minmax(0,1fr)]', className)}>
      <div className="text-center">
        <p className="text-5xl font-bold tabular-nums text-fg">{stats.average.toFixed(1)}</p>
        <div className="mt-2 flex justify-center">
          <Rating value={Number(stats.average.toFixed(1))} readOnly />
        </div>
        <p className="mt-1 text-sm text-fg-muted">{total}</p>
      </div>
      <ul className="grid gap-1">
        {stats.distribution.map((d) => {
          const row = (
            <>
              <span className="w-12 shrink-0 text-start text-fg-muted">{d.stars} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
                <span className="block h-full rounded-full bg-warning transition-[width] duration-300" style={{ width: `${d.percent}%` }} />
              </span>
              <span className="w-16 shrink-0 text-end tabular-nums text-fg-muted">
                {d.count} ({d.percent}%)
              </span>
            </>
          );
          const cls = 'flex w-full items-center gap-3 rounded-control px-2 py-1 text-sm';
          return (
            <li key={d.stars}>
              {onFilter ? (
                <button type="button" aria-pressed={filter === d.stars} onClick={() => onFilter(filter === d.stars ? 0 : d.stars)} className={cn(cls, filter === d.stars ? 'bg-primary-soft' : 'hover:bg-surface-muted')}>
                  {row}
                </button>
              ) : (
                <div className={cls}>{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------- review card */

export interface ReviewCardProps {
  review: Review;
  /** compact: small, text clamped. detailed: full text, badges, reply and actions. quote: large quotation. */
  variant?: 'compact' | 'detailed' | 'quote';
  /** Buttons under the text, such as "Helpful". */
  actions?: ReactNode;
  className?: string;
}

/** One review in a compact, detailed or quote style. */
export function ReviewCard({ review: r, variant = 'detailed', actions, className }: ReviewCardProps) {
  const box = cn('rounded-card border border-border bg-surface', className);
  const date = formatDate(r.date);
  if (variant === 'compact')
    return (
      <article className={cn(box, 'flex gap-3 p-4')}>
        <Avatar name={r.author} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center justify-between gap-x-3">
            <span className="text-sm font-medium text-fg">{r.author}</span>
            <time dateTime={r.date} className="text-xs text-fg-subtle">{date}</time>
          </p>
          <Rating value={r.rating} size={14} readOnly />
          <p className="mt-1 line-clamp-2 text-sm text-fg-muted">{r.body}</p>
          {actions}
        </div>
      </article>
    );
  if (variant === 'quote')
    return (
      <figure className={cn(box, 'flex flex-col p-6')}>
        <Icon name="quote" size={28} className="text-primary" />
        <blockquote className="mt-3 flex-1 text-lg text-fg">{r.body}</blockquote>
        <figcaption className="mt-5 flex items-center gap-3">
          <Avatar name={r.author} />
          <span className="min-w-0 flex-1">
            <span className="block font-medium text-fg">{r.author}</span>
            <span className="block truncate text-sm text-fg-muted">{r.subject}</span>
          </span>
          <Rating value={r.rating} size={16} readOnly />
        </figcaption>
        {actions}
      </figure>
    );
  return (
    <article className={cn(box, 'p-5')}>
      <header className="flex items-start gap-3">
        <Avatar name={r.author} />
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-medium text-fg">{r.author}</span>
            {r.verified && (
              <Badge tone="success" size="sm">
                {r.kind === 'service' ? 'Verified customer' : 'Verified purchase'}
              </Badge>
            )}
          </p>
          <p className="text-xs text-fg-muted">
            <time dateTime={r.date}>{date}</time>
            {r.subject && ` · ${r.subject}`}
          </p>
        </div>
        <Rating value={r.rating} size={16} readOnly />
      </header>
      <h3 className="mt-3 font-semibold text-fg">{r.title}</h3>
      <p className="mt-1 text-sm break-words whitespace-pre-line text-fg-muted">{r.body}</p>
      {r.reply && (
        <div className="mt-4 rounded-control border-s-2 border-primary bg-surface-muted p-3 text-sm">
          <p className="font-medium text-fg">Reply from the team</p>
          <p className="mt-0.5 text-fg-muted">{r.reply}</p>
        </div>
      )}
      {actions && <footer className="mt-4 flex flex-wrap items-center gap-2">{actions}</footer>}
    </article>
  );
}
