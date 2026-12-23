import type { HTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { softStatic, type Tone } from '@/utilities/tones';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Header actions (buttons, menus). */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Image or media shown above the header. */
  media?: ReactNode;
  variant?: 'default' | 'outline' | 'elevated' | 'filled';
  /** Remove body padding (tables, lists). */
  flush?: boolean;
  /** Accent line on the top edge. */
  accent?: Tone;
  hoverable?: boolean;
}

const ACCENT: Record<Tone, string> = {
  primary: 'border-t-primary',
  secondary: 'border-t-secondary',
  success: 'border-t-success',
  danger: 'border-t-danger',
  warning: 'border-t-warning',
  info: 'border-t-info',
  light: 'border-t-border-strong',
  dark: 'border-t-dark',
};

/** Content container with optional header, actions, media and footer. */
export function Card({ title, subtitle, actions, footer, media, variant = 'default', flush, accent, hoverable, className, children, ...rest }: CardProps) {
  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-card text-fg',
        variant === 'default' && 'border border-border bg-surface shadow-card',
        variant === 'outline' && 'border border-border bg-transparent',
        variant === 'elevated' && 'bg-surface shadow-popover',
        variant === 'filled' && 'bg-surface-muted',
        accent && cn('border-t-4', ACCENT[accent]),
        hoverable && 'transition hover:-translate-y-0.5 hover:shadow-popover',
        className,
      )}
      {...rest}
    >
      {media}
      {(title || actions) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0 flex-[1_1_9rem]">
            {title && <h3 className="font-semibold text-fg">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-sm text-fg-muted">{subtitle}</p>}
          </div>
          {actions && <div className="flex max-w-full shrink-0 items-center gap-1">{actions}</div>}
        </div>
      )}
      {children !== undefined && <div className={cn('flex-1', !flush && 'p-5')}>{children}</div>}
      {footer && <div className="border-t border-border bg-surface-muted/40 px-5 py-3 text-sm">{footer}</div>}
    </div>
  );
}

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  /** Percentage change; positive is shown as up, zero as no change. */
  change?: number;
  /** Text after the change, or on its own when there is no change. Default "vs last month". */
  changeLabel?: ReactNode;
  icon?: string;
  tone?: Tone;
  /** Optional chart or sparkline under the value. */
  chart?: ReactNode;
  className?: string;
}

/** KPI card: label, value, trend and icon. */
export function StatCard({ label, value, change, changeLabel, icon, tone = 'primary', chart, className }: StatCardProps) {
  const up = (change ?? 0) >= 0;
  return (
    <div className={cn('rounded-card border border-border bg-surface p-5 shadow-card', className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-fg-muted">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-fg">{value}</p>
        </div>
        {icon && (
          <span className={cn('grid size-11 shrink-0 place-items-center rounded-control', softStatic[tone])}>
            <Icon name={icon} size={22} />
          </span>
        )}
      </div>
      {chart && <div className="mt-3">{chart}</div>}
      {change !== undefined && (
        <p className="mt-3 flex items-center gap-1.5 text-xs">
          <span className={cn('inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold', change === 0 ? 'bg-surface-muted text-fg-muted' : up ? 'bg-success-soft text-success-soft-fg' : 'bg-danger-soft text-danger-soft-fg')}>
            <Icon name={change === 0 ? 'trending-flat' : up ? 'trending-up' : 'trending-down'} size={13} />
            {Math.abs(change).toFixed(1)}%
          </span>
          <span className="text-fg-subtle">{changeLabel ?? 'vs last month'}</span>
        </p>
      )}
      {change === undefined && changeLabel !== undefined && <p className="mt-3 text-xs text-fg-subtle">{changeLabel}</p>}
    </div>
  );
}
