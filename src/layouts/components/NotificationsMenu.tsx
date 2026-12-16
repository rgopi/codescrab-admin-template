import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isRegistered } from '@/configuration/pages';
import { Icon } from '@/icons/Icon';
import { initialNotifications, type AppNotification } from '@/services/session';
import { cn } from '@/utilities/cn';
import { NavbarPopover } from './NavbarPopover';

const TONE: Record<AppNotification['tone'], string> = {
  primary: 'bg-primary-soft text-primary-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
  danger: 'bg-danger-soft text-danger-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
};

/** Navbar notification center: unread count, mark one or all as read, dismiss. */
export function NotificationsMenu() {
  const [items, setItems] = useState(initialNotifications);
  const unread = items.filter((n) => !n.read).length;

  return (
    <NavbarPopover
      label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
      trigger={
        <>
          <Icon name="bell" />
          {unread > 0 && (
            <span className="absolute end-1 top-1 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[0.625rem] leading-4 font-semibold text-on-danger ring-2 ring-navbar">
              {unread}
            </span>
          )}
        </>
      }
    >
      {() => (
        <>
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="font-semibold">Notifications</p>
            <button
              type="button"
              disabled={!unread}
              onClick={() => setItems((list) => list.map((n) => ({ ...n, read: true })))}
              className="text-xs font-medium text-link hover:text-link-hover disabled:text-fg-subtle"
            >
              Mark all as read
            </button>
          </div>
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <Icon name="check-circle" size={28} className="mx-auto text-success" />
              <p className="mt-2 text-sm text-fg-muted">You're all caught up.</p>
            </div>
          ) : (
            <ul className="max-h-96 divide-y divide-border overflow-y-auto">
              {items.map((n) => (
                <li key={n.id} className={cn('group flex gap-3 px-4 py-3', !n.read && 'bg-primary-soft/40')}>
                  <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', TONE[n.tone])}>
                    <Icon name={n.icon} size={18} />
                  </span>
                  <button
                    type="button"
                    onClick={() => setItems((list) => list.map((x) => (x.id === n.id ? { ...x, read: true } : x)))}
                    className="min-w-0 flex-1 text-start"
                  >
                    <span className={cn('block text-sm', n.read ? 'text-fg-muted' : 'font-medium text-fg')}>{n.title}</span>
                    <span className="block text-xs text-fg-muted">{n.body}</span>
                    <span className="mt-0.5 block text-xs text-fg-subtle">{n.time}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Dismiss "${n.title}"`}
                    onClick={() => setItems((list) => list.filter((x) => x.id !== n.id))}
                    className="grid size-7 shrink-0 place-items-center rounded-control text-fg-subtle opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-surface-muted hover:text-fg"
                  >
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {isRegistered('/apps/notifications') && (
            <Link to="/apps/notifications" className="block border-t border-border px-4 py-2.5 text-center text-sm font-medium text-link hover:bg-surface-muted">
              View all notifications
            </Link>
          )}
        </>
      )}
    </NavbarPopover>
  );
}
