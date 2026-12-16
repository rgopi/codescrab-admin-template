import { useMemo, useState } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface NotificationItem {
  id: string;
  title: string;
  body?: string;
  date: Date;
  icon?: string;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  read?: boolean;
  /** Used by the category tabs, e.g. "mentions" or "system". */
  category?: string;
  /** Actor shown as initials instead of an icon. */
  actor?: string;
  actions?: { label: string; primary?: boolean; onClick: () => void }[];
}

export interface NotificationCenterProps {
  items: NotificationItem[];
  onChange: (items: NotificationItem[]) => void;
  onOpen?: (item: NotificationItem) => void;
  /** Extra tabs after All and Unread: [{ id: 'mentions', label: 'Mentions' }]. */
  categories?: { id: string; label: string }[];
  title?: string;
  /** Max list height in px. */
  maxHeight?: number;
  className?: string;
}

const TONE: Record<NonNullable<NotificationItem['tone']>, string> = {
  primary: 'bg-primary-soft text-primary-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
  danger: 'bg-danger-soft text-danger-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
};

const rtf = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto' });
export function relativeTime(d: Date, now = new Date()) {
  const s = Math.round((d.getTime() - now.getTime()) / 1000);
  const abs = Math.abs(s);
  if (abs < 45) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  if (abs < 604800) return rtf.format(Math.round(s / 86400), 'day');
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function groupLabel(d: Date, now: Date) {
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86400000);
  return diff === 0 ? 'Today' : diff === 1 ? 'Yesterday' : diff < 7 ? 'This week' : 'Earlier';
}

/** Full notification panel: tabs (all, unread, categories), grouped by day, mark read or unread, mark all, dismiss, clear, inline actions and a live unread count. */
export function NotificationCenter({ items, onChange, onOpen, categories = [], title = 'Notifications', maxHeight = 480, className }: NotificationCenterProps) {
  const [tab, setTab] = useState('all');
  const now = new Date();
  const unread = items.filter((n) => !n.read).length;
  const tabs = [{ id: 'all', label: 'All' }, { id: 'unread', label: 'Unread' }, ...categories];
  const visible = items
    .filter((n) => (tab === 'all' ? true : tab === 'unread' ? !n.read : n.category === tab))
    .sort((a, b) => b.date.getTime() - a.date.getTime());
  const groups = useMemo(() => {
    const out: { label: string; list: NotificationItem[] }[] = [];
    for (const n of visible) {
      const label = groupLabel(n.date, now);
      const g = out.find((x) => x.label === label);
      if (g) g.list.push(n);
      else out.push({ label, list: [n] });
    }
    return out;
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (id: string, p: Partial<NotificationItem>) => onChange(items.map((n) => (n.id === id ? { ...n, ...p } : n)));

  return (
    <section aria-label={title} className={cn('overflow-hidden rounded-card border border-border bg-surface', className)}>
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        {unread > 0 && <span className="rounded-full bg-danger px-2 text-xs leading-5 font-semibold text-on-danger">{unread}</span>}
        <span className="sr-only" aria-live="polite">
          {unread} unread
        </span>
        <div className="ms-auto flex gap-1">
          <button type="button" disabled={!unread} onClick={() => onChange(items.map((n) => ({ ...n, read: true })))} className="rounded px-2 py-1 text-xs font-medium text-link hover:bg-surface-muted disabled:text-fg-subtle disabled:hover:bg-transparent">
            Mark all as read
          </button>
          <button type="button" disabled={!items.some((n) => n.read)} onClick={() => onChange(items.filter((n) => !n.read))} className="rounded px-2 py-1 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg disabled:text-fg-subtle disabled:hover:bg-transparent">
            Clear read
          </button>
        </div>
      </header>
      <div role="tablist" aria-label="Filter notifications" className="flex gap-1 overflow-x-auto overflow-y-hidden border-b border-border px-2">
        {tabs.map((t) => {
          const count = t.id === 'all' ? items.length : t.id === 'unread' ? unread : items.filter((n) => n.category === t.id).length;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={cn('-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm whitespace-nowrap', tab === t.id ? 'border-primary font-medium text-fg' : 'border-transparent text-fg-muted hover:text-fg')}>
              {t.label}
              <span className="rounded-full bg-surface-muted px-1.5 text-[11px] text-fg-muted">{count}</span>
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="overflow-y-auto" style={{ maxHeight }}>
        {groups.length === 0 ? (
          <div className="px-4 py-12 text-center">
            <Icon name="bell-off" size={32} className="mx-auto text-fg-subtle" />
            <p className="mt-2 text-sm text-fg-muted">{tab === 'unread' ? "You're all caught up." : 'No notifications here.'}</p>
          </div>
        ) : (
          groups.map((g) => (
            <div key={g.label}>
              <h3 className="sticky top-0 z-[1] bg-surface-muted/90 px-4 py-1 text-[11px] font-semibold tracking-wide text-fg-muted uppercase backdrop-blur">{g.label}</h3>
              <ul className="divide-y divide-border">
                {g.list.map((n) => (
                  <li key={n.id} className={cn('group relative flex gap-3 px-4 py-3', !n.read && 'bg-primary-soft/30')}>
                    {!n.read && <span aria-hidden="true" className="absolute start-1 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-primary" />}
                    {n.actor ? (
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface-muted text-xs font-semibold text-fg">
                        {n.actor
                          .split(/\s+/)
                          .map((w) => w[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                    ) : (
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', TONE[n.tone ?? 'primary'])}>
                        <Icon name={n.icon ?? 'bell'} size={18} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => {
                          patch(n.id, { read: true });
                          onOpen?.(n);
                        }}
                        className="block w-full text-start"
                      >
                        <span className={cn('block text-sm', n.read ? 'text-fg-muted' : 'font-medium text-fg')}>
                          {!n.read && <span className="sr-only">Unread: </span>}
                          {n.title}
                        </span>
                        {n.body && <span className="block text-xs text-fg-muted">{n.body}</span>}
                        <time dateTime={n.date.toISOString()} className="mt-0.5 block text-xs text-fg-subtle">
                          {relativeTime(n.date, now)}
                        </time>
                      </button>
                      {n.actions && n.actions.length > 0 && (
                        <div className="mt-2 flex gap-2">
                          {n.actions.map((a) => (
                            <button
                              key={a.label}
                              type="button"
                              onClick={() => {
                                a.onClick();
                                patch(n.id, { read: true });
                              }}
                              className={cn('h-7 rounded-control px-3 text-xs font-medium', a.primary ? 'bg-primary text-on-primary hover:bg-primary-hover' : 'border border-border text-fg hover:bg-surface-muted')}
                            >
                              {a.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col gap-1 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 max-md:opacity-100">
                      <button type="button" aria-label={n.read ? `Mark "${n.title}" as unread` : `Mark "${n.title}" as read`} onClick={() => patch(n.id, { read: !n.read })} className="grid size-7 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg">
                        <Icon name={n.read ? 'mail' : 'mail-open'} size={14} />
                      </button>
                      <button type="button" aria-label={`Dismiss "${n.title}"`} onClick={() => onChange(items.filter((x) => x.id !== n.id))} className="grid size-7 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg">
                        <Icon name="close" size={14} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
