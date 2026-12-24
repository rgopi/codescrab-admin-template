import { useState, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { bgTone, borderTone, softStatic, solidStatic, textTone, type Tone } from '@/utilities/tones';

/* ------------------------------------------------------------------ Alert */

const ALERT_ICON: Record<Tone, string> = {
  primary: 'info',
  secondary: 'info',
  success: 'check-circle',
  danger: 'x-circle',
  warning: 'alert-triangle',
  info: 'info',
  light: 'info',
  dark: 'info',
};

export interface AlertProps {
  tone?: Tone;
  variant?: 'soft' | 'solid' | 'outline' | 'accent';
  title?: ReactNode;
  children?: ReactNode;
  icon?: string | false;
  /** Shows a close button; the alert hides itself when dismissed. */
  dismissible?: boolean;
  onDismiss?: () => void;
  actions?: ReactNode;
  className?: string;
}

/** Contextual message with optional title, icon, actions and dismiss button. */
export function Alert({ tone = 'info', variant = 'soft', title, children, icon, dismissible, onDismiss, actions, className }: AlertProps) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  const iconName = icon === false ? null : (icon ?? ALERT_ICON[tone]);
  return (
    <div
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex gap-3 rounded-card p-4 text-sm',
        variant === 'soft' && softStatic[tone],
        variant === 'solid' && solidStatic[tone],
        variant === 'outline' && cn('border bg-surface text-fg', borderTone[tone]),
        variant === 'accent' && cn('border-s-4 bg-surface text-fg shadow-card', borderTone[tone]),
        className,
      )}
    >
      {iconName && <Icon name={iconName} size={20} className={cn('mt-px shrink-0', (variant === 'outline' || variant === 'accent') && textTone[tone])} />}
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-1', 'opacity-90')}>{children}</div>}
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => {
            setOpen(false);
            onDismiss?.();
          }}
          className="-m-1 grid size-7 shrink-0 place-items-center rounded-md opacity-70 hover:bg-black/10 hover:opacity-100"
        >
          <Icon name="close" size={16} />
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Badge */

export interface BadgeProps {
  tone?: Tone;
  variant?: 'soft' | 'solid' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  shape?: 'rounded' | 'pill';
  dot?: boolean;
  icon?: string;
  onRemove?: () => void;
  children: ReactNode;
  className?: string;
}

/** Small status label, optionally with a dot, icon or remove button. */
export function Badge({ tone = 'primary', variant = 'soft', size = 'md', shape = 'pill', dot, icon, onRemove, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-medium whitespace-nowrap',
        size === 'sm' && 'px-1.5 py-px text-[0.6875rem]',
        size === 'md' && 'px-2 py-0.5 text-xs',
        size === 'lg' && 'px-2.5 py-1 text-sm',
        shape === 'pill' ? 'rounded-full' : 'rounded-md',
        variant === 'soft' && softStatic[tone],
        variant === 'solid' && solidStatic[tone],
        variant === 'outline' && cn('border bg-transparent', borderTone[tone], textTone[tone]),
        className,
      )}
    >
      {dot && <span className={cn('size-1.5 rounded-full', variant === 'solid' ? 'bg-current' : bgTone[tone])} aria-hidden="true" />}
      {icon && <Icon name={icon} size={size === 'lg' ? 15 : 13} />}
      {children}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${typeof children === 'string' ? children : ''}`} className="-me-0.5 rounded-full opacity-70 hover:opacity-100">
          <Icon name="close" size={12} />
        </button>
      )}
    </span>
  );
}

/** Small count or status dot positioned on the corner of its child (avatar, icon button). */
export function Indicator({ children, count, tone = 'danger', dot }: { children: ReactNode; count?: number; tone?: Tone; dot?: boolean }) {
  return (
    <span className="relative inline-flex">
      {children}
      {(dot || (count !== undefined && count > 0)) && (
        <span
          className={cn(
            'absolute -end-1 -top-1 grid place-items-center rounded-full ring-2 ring-surface',
            solidStatic[tone],
            dot ? 'size-2.5' : 'h-4.5 min-w-4.5 px-1 text-[0.625rem] font-semibold',
          )}
        >
          {!dot && (count! > 99 ? '99+' : count)}
        </span>
      )}
    </span>
  );
}

/* ------------------------------------------------------------------ Progress */

export interface ProgressProps {
  value: number;
  max?: number;
  tone?: Tone;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  label?: string;
  /** Keep the label for screen readers only, when the text is already next to the bar. */
  hideLabel?: boolean;
  showValue?: boolean;
  striped?: boolean;
  animated?: boolean;
  /** Unknown duration: a moving bar. */
  indeterminate?: boolean;
  className?: string;
}

const BAR_H = { xs: 'h-1', sm: 'h-1.5', md: 'h-2.5', lg: 'h-4' };

/** Linear progress bar (determinate, striped, animated or indeterminate). */
export function Progress({ value, max = 100, tone = 'primary', size = 'md', label, hideLabel, showValue, striped, animated, indeterminate, className }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={className}>
      {((label && !hideLabel) || showValue) && (
        <div className="mb-1.5 flex justify-between text-sm">
          {label && !hideLabel && <span className="font-medium text-fg">{label}</span>}
          {showValue && !indeterminate && <span className="text-fg-muted">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={cn('relative overflow-hidden rounded-full bg-surface-muted', BAR_H[size])}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500',
            bgTone[tone],
            striped && 'bg-[linear-gradient(45deg,rgb(255_255_255/0.22)_25%,transparent_25%,transparent_50%,rgb(255_255_255/0.22)_50%,rgb(255_255_255/0.22)_75%,transparent_75%)] bg-size-[1rem_1rem]',
            animated && 'animate-stripes',
            indeterminate && 'absolute w-1/3 animate-indeterminate',
          )}
          style={indeterminate ? undefined : { width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/** Circular progress ring with the value in the middle. */
export function ProgressRing({ value, max = 100, size = 64, stroke = 6, tone = 'primary', label, children }: { value: number; max?: number; size?: number; stroke?: number; tone?: Tone; label?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value / max));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-surface-muted" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          className={cn('transition-[stroke-dashoffset] duration-500', textTone[tone])}
          stroke="currentColor"
        />
      </svg>
      <span className="absolute text-sm font-semibold text-fg">{children ?? `${Math.round(pct * 100)}%`}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ Skeleton */

/** Placeholder shimmer while content loads. */
export function Skeleton({ className, circle, lines }: { className?: string; circle?: boolean; lines?: number }) {
  if (lines) {
    return (
      <div className={cn('space-y-2', className)} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={cn('h-3 animate-pulse rounded bg-surface-muted', i === lines - 1 && 'w-2/3')} />
        ))}
      </div>
    );
  }
  return <div aria-hidden="true" className={cn('animate-pulse bg-surface-muted', circle ? 'rounded-full' : 'rounded-md', className)} />;
}

/* ------------------------------------------------------------------ Empty state */

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  actions,
  compact,
  heading: Heading = 'h3',
  className,
}: {
  icon?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  compact?: boolean;
  /** Use h1 when this is the whole page. */
  heading?: 'h1' | 'h2' | 'h3';
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'px-4 py-8' : 'px-6 py-14', className)}>
      <span className={cn('grid place-items-center rounded-full bg-primary-soft text-primary-soft-fg', compact ? 'size-11' : 'size-14')}>
        <Icon name={icon} size={compact ? 22 : 28} />
      </span>
      <Heading className={cn('mt-4 font-semibold text-fg', !compact && 'text-lg')}>{title}</Heading>
      {description && <p className="mt-1 max-w-sm text-sm text-fg-muted">{description}</p>}
      {actions && <div className="mt-5 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}
