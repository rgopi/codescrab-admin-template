import { Link } from 'react-router-dom';
import { isRegistered } from '@/configuration/pages';
import { useLayout } from '@/hooks/useLayout';
import { Icon } from '@/icons/Icon';
import { currentUser } from '@/services/session';
import { NavbarPopover } from './NavbarPopover';

/** Links that only appear once their page exists, so the menu has no dead links. */
const LINKS: { path: string; label: string; icon: string }[] = [
  { path: '/account/profile', label: 'My profile', icon: 'user' },
  { path: '/account/settings', label: 'Account settings', icon: 'settings' },
  { path: '/apps/email', label: 'Inbox', icon: 'inbox' },
  { path: '/settings/layout', label: 'Layout settings', icon: 'sliders' },
  { path: '/system/theme-preview', label: 'Theme preview', icon: 'palette' },
];

export function UserMenu() {
  const { setCustomizerOpen } = useLayout();
  const links = LINKS.filter((l) => isRegistered(l.path));
  const itemClass = 'flex w-full items-center gap-3 rounded-control px-3 py-2 text-sm text-fg hover:bg-surface-muted';

  return (
    <NavbarPopover
      label="Account menu"
      triggerClassName="size-auto p-0.5 rounded-full"
      panelClassName="w-64"
      trigger={
        <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-on-primary">
          {currentUser.initials}
        </span>
      }
    >
      {(close) => (
        <>
          <div className="border-b border-border px-4 py-3">
            <p className="truncate text-sm font-semibold">{currentUser.name}</p>
            <p className="truncate text-xs text-fg-muted">{currentUser.email}</p>
          </div>
          <div className="p-1.5">
            {links.map((l) => (
              <Link key={l.path} to={l.path} onClick={close} className={itemClass}>
                <Icon name={l.icon} size={18} className="text-fg-subtle" />
                {l.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => {
                close();
                setCustomizerOpen(true);
              }}
              className={itemClass}
            >
              <Icon name="sliders" size={18} className="text-fg-subtle" />
              Customize layout
            </button>
          </div>
          {isRegistered('/auth/login') && (
            <div className="border-t border-border p-1.5">
              <Link to="/auth/login" onClick={close} className={itemClass.replace('text-fg ', 'text-danger ')}>
                <Icon name="log-out" size={18} />
                Sign out
              </Link>
            </div>
          )}
        </>
      )}
    </NavbarPopover>
  );
}
