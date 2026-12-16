/**
 * Shared building blocks for the 15 dashboards: header with period switch,
 * panels, ranked lists, status badges, formatters and seeded sample data.
 */
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { Flag } from '@/plugins/flags/Flag';
import { cn } from '@/utilities/cn';
import type { Tone } from '@/utilities/tones';

/* ---------------------------------------------------------------- formatters */

/** ₹ with Indian digit grouping: ₹12,34,567. */
export const inr = (v: number, digits = 0) => `₹${v.toLocaleString('en-IN', { maximumFractionDigits: digits, minimumFractionDigits: digits })}`;
/** Short Indian units: ₹4.2K, ₹12.5L, ₹3.1Cr. */
export function inrShort(v: number) {
  const a = Math.abs(v);
  if (a >= 1e7) return `₹${(v / 1e7).toFixed(a >= 1e8 ? 0 : 1)}Cr`;
  if (a >= 1e5) return `₹${(v / 1e5).toFixed(1)}L`;
  if (a >= 1e3) return `₹${(v / 1e3).toFixed(1)}K`;
  return `₹${Math.round(v)}`;
}
export const num = (v: number) => v.toLocaleString('en-IN');
export const pct = (v: number, d = 1) => `${v.toFixed(d)}%`;

/* ---------------------------------------------------------------- sample data */

/** Deterministic pseudo-random numbers, so sample data is the same on every load. */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** A trending series: base, growth per step and noise. */
export function trend(seed: number, n: number, base: number, growth = 0.03, noise = 0.12) {
  const r = seeded(seed);
  return Array.from({ length: n }, (_, i) => Math.round(base * (1 + growth) ** i * (1 + (r() - 0.5) * 2 * noise)));
}

/** Indian financial year months, April to March. */
export const FY_MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
export const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const last = <T,>(a: T[], n: number) => a.slice(a.length - n);

export type Period = '7d' | '30d' | '90d' | '12m';
export const PERIODS: { value: Period; label: string }[] = [
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: 'Quarter' },
  { value: '12m', label: 'Year' },
];
/** Multiplier so totals change sensibly with the period. */
export const periodScale: Record<Period, number> = { '7d': 0.23, '30d': 1, '90d': 3.05, '12m': 12.4 };

/* ---------------------------------------------------------------- layout */

/** Page header with a period switch, export and an optional primary action. */
export function DashboardHeader({
  title,
  description,
  period,
  onPeriod,
  action,
}: {
  title: string;
  description: string;
  period?: Period;
  onPeriod?: (p: Period) => void;
  action?: ReactNode;
}) {
  const toast = useToast();
  return (
    <PageHeader
      title={title}
      description={description}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {period && onPeriod && <SegmentedControl label="Period" options={PERIODS} value={period} onChange={onPeriod} />}
          <Dropdown
            placement="bottom-end"
            items={[
              { id: 'pdf', label: 'Export as PDF', icon: 'file-pdf', onSelect: () => window.print() },
              { id: 'csv', label: 'Export as CSV', icon: 'file-csv', onSelect: () => toast.info('CSV export starts in your app code', 'Wire this to your API.') },
              { type: 'divider', id: 'd' },
              { id: 'share', label: 'Share dashboard', icon: 'share', onSelect: () => toast.success('Link copied') },
            ]}
            trigger={(p) => (
              <Button variant="outline" icon="download" {...p}>
                Export
              </Button>
            )}
          />
          {action}
        </div>
      }
    />
  );
}

export function usePeriod(initial: Period = '30d') {
  return useState<Period>(initial);
}

/** Card with a title, optional subtitle and a "more" menu. */
export function Panel({
  title,
  subtitle,
  menu,
  actions,
  children,
  className,
  flush,
  footer,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  menu?: MenuEntry[];
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
  footer?: ReactNode;
}) {
  return (
    <Card
      title={title}
      subtitle={subtitle}
      flush={flush}
      footer={footer}
      className={cn('min-w-0', className)}
      actions={
        <div className="flex items-center gap-1">
          {actions}
          {menu && (
            <Dropdown
              placement="bottom-end"
              items={menu}
              trigger={(p) => (
                <button type="button" aria-label={`More options for ${typeof title === 'string' ? title : 'this panel'}`} {...p} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                  <Icon name="dots-vertical" size={16} />
                </button>
              )}
            />
          )}
        </div>
      }
    >
      {children}
    </Card>
  );
}

export const panelMenu = (onRefresh?: () => void): MenuEntry[] => [
  { id: 'refresh', label: 'Refresh', icon: 'refresh', onSelect: onRefresh },
  { id: 'full', label: 'View full report', icon: 'external-link' },
  { id: 'hide', label: 'Hide this card', icon: 'eye-off' },
];

export interface RankItem {
  id: string;
  label: ReactNode;
  sub?: ReactNode;
  value: ReactNode;
  /** 0–100 bar under the row. */
  progress?: number;
  tone?: Tone;
  avatar?: string;
  flag?: string;
  icon?: string;
  change?: number;
}

const BAR: Partial<Record<Tone, string>> = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', danger: 'bg-danger', info: 'bg-info', secondary: 'bg-secondary' };
const ICON_BG: Partial<Record<Tone, string>> = {
  primary: 'bg-primary-soft text-primary-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
  danger: 'bg-danger-soft text-danger-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
  secondary: 'bg-surface-muted text-fg-muted',
};

/** Ranked list with optional avatar, flag or icon, value, change and progress bar. */
export function RankList({ items, className }: { items: RankItem[]; className?: string }) {
  return (
    <ul className={cn('space-y-3.5', className)}>
      {items.map((it) => (
        <li key={it.id} className="min-w-0">
          <div className="flex items-center gap-3">
            {it.avatar && <Avatar name={it.avatar} size="sm" />}
            {it.flag && <Flag code={it.flag} size={14} label="" />}
            {it.icon && (
              <span className={cn('grid size-9 shrink-0 place-items-center rounded-control', ICON_BG[it.tone ?? 'primary'])}>
                <Icon name={it.icon} size={18} />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-fg">{it.label}</p>
              {it.sub && <p className="truncate text-xs text-fg-muted">{it.sub}</p>}
            </div>
            <div className="text-end">
              <p className="text-sm font-semibold text-fg tabular-nums">{it.value}</p>
              {it.change !== undefined && <Change value={it.change} />}
            </div>
          </div>
          {it.progress !== undefined && (
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted" role="presentation">
              <div className={cn('h-full rounded-full', BAR[it.tone ?? 'primary'])} style={{ width: `${Math.min(100, it.progress)}%` }} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Up or down change with arrow and screen-reader wording. */
export function Change({ value, invert, className }: { value: number; invert?: boolean; className?: string }) {
  const good = invert ? value <= 0 : value >= 0;
  return (
    <span className={cn('inline-flex items-center gap-0.5 text-xs font-medium', good ? 'text-success' : 'text-danger', className)}>
      <Icon name={value >= 0 ? 'trending-up' : 'trending-down'} size={13} />
      <span className="sr-only">{value >= 0 ? 'up' : 'down'}</span>
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

const STATUS: Record<string, Tone> = {
  paid: 'success', delivered: 'success', completed: 'success', active: 'success', won: 'success', resolved: 'success', 'on track': 'success', present: 'success', available: 'success', closed: 'secondary', sold: 'success',
  pending: 'warning', processing: 'info', shipped: 'info', 'in transit': 'info', open: 'info', 'in progress': 'info', negotiation: 'warning', 'at risk': 'warning', 'on leave': 'warning', review: 'warning', scheduled: 'info', 'out for delivery': 'primary', proposal: 'primary', qualified: 'primary', new: 'primary', admitted: 'primary', 'under offer': 'warning', trial: 'info',
  overdue: 'danger', failed: 'danger', cancelled: 'danger', lost: 'danger', delayed: 'danger', urgent: 'danger', critical: 'danger', churned: 'danger', absent: 'danger', escalated: 'danger', refunded: 'secondary',
};
export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge tone={STATUS[status.toLowerCase()] ?? 'secondary'} dot>
      {status}
    </Badge>
  );
}

/** Simple key figure used inside panels. */
export function Figure({ label, value, sub, className }: { label: ReactNode; value: ReactNode; sub?: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <p className="text-xs text-fg-muted">{label}</p>
      <p className="mt-0.5 text-xl font-semibold text-fg tabular-nums">{value}</p>
      {sub && <div className="mt-0.5 text-xs text-fg-muted">{sub}</div>}
    </div>
  );
}

/** Grid helpers so every dashboard has the same rhythm. */
export const kpiGrid = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-4';
export const row = 'mt-4 grid gap-4';
