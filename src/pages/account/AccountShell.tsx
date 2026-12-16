import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

/** The signed-in user, shared by the account pages. */
export const ME = {
  name: 'Gopi Ram',
  username: 'gopi',
  email: 'gopi@yourdomain.com',
  phone: '+91 9876XXXXXX',
  title: 'Head of Operations',
  company: 'Your Company/Business Name',
  city: 'Bengaluru, Karnataka',
  website: 'https://yourdomain.com',
  bio: 'I run operations for our online store: warehouses, delivery partners and customer support. Big fan of clean dashboards, filter coffee and weekend treks in the Western Ghats.',
  joined: 'March 2021',
  dob: new Date(1990, 7, 14),
  language: 'en-IN',
  timezone: 'Asia/Kolkata',
};

const LINKS = [
  ['/account/profile', 'Profile', 'user'],
  ['/account/profile/edit', 'Edit profile', 'edit'],
  ['/account/settings', 'Account settings', 'settings'],
  ['/account/security', 'Security', 'shield-lock'],
  ['/account/password', 'Change password', 'key'],
  ['/account/notifications', 'Notifications', 'bell'],
  ['/account/privacy', 'Privacy', 'eye-off'],
  ['/account/connections', 'Connected accounts', 'plug'],
  ['/account/activity', 'Activity history', 'clock-history'],
] as const;

/** Page header plus a side menu shared by every "My account" page. */
export function AccountShell({ title, description, actions, children }: { title: string; description?: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <PageHeader title={title} description={description} actions={actions} />
      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="My account" className="-mx-1 overflow-x-auto lg:mx-0 lg:overflow-visible">
          <ul className="flex gap-1 px-1 lg:sticky lg:top-20 lg:flex-col lg:px-0">
            {LINKS.map(([to, label, icon]) => (
              <li key={to} className="shrink-0">
                <NavLink
                  to={to}
                  end
                  className={({ isActive }) =>
                    cn('flex items-center gap-2.5 rounded-control px-3 py-2 text-sm whitespace-nowrap transition', isActive ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg')
                  }
                >
                  <Icon name={icon} size={17} />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="grid min-w-0 content-start gap-6">{children}</div>
      </div>
    </>
  );
}

/** A settings section: title and help on the left, controls on the right (stacked on small screens). */
export function Section({ title, description, children, footer }: { title: string; description?: ReactNode; children: ReactNode; footer?: ReactNode }) {
  return (
    <section className="rounded-card border border-border bg-surface shadow-card">
      <div className="grid gap-5 p-5 xl:grid-cols-[16rem_minmax(0,1fr)] xl:gap-8">
        <div>
          <h2 className="font-semibold text-fg">{title}</h2>
          {description && <p className="mt-1 text-sm text-fg-muted">{description}</p>}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
      {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-border px-5 py-3">{footer}</div>}
    </section>
  );
}
