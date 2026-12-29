import { Link } from 'react-router-dom';
import { REPOSITORY_URL } from '@/configuration/links';
import { isRegistered } from '@/configuration/pages';
import { useLayout } from '@/hooks/useLayout';
import { Icon } from '@/icons/Icon';
import { LANGUAGES, useI18n, type Lang } from '@/i18n';
import { ROLES, setRole, useCanOpen, useRole, type RoleId } from '@/services/access';
import { currentUser } from '@/services/session';
import { Select } from '@/components/forms/Input';
import { cn } from '@/utilities/cn';
import { useSwitchLanguage } from './LanguageMenu';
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
  const { t, lang } = useI18n();
  const canOpen = useCanOpen();
  const role = useRole();
  const changeLanguage = useSwitchLanguage();
  const links = LINKS.filter((l) => isRegistered(l.path) && canOpen(l.path));
  const itemClass = 'flex w-full items-center gap-3 rounded-control px-3 py-2 text-sm text-fg hover:bg-surface-muted';

  return (
    <NavbarPopover
      label={t('Account menu')}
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
                {t(l.label)}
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
              {t('Customize layout')}
            </button>
            {/* The navbar shows this link from the sm breakpoint up. */}
            <a href={REPOSITORY_URL} target="_blank" rel="noreferrer noopener" onClick={close} className={cn(itemClass, 'sm:hidden')}>
              <Icon name="github" size={18} className="text-fg-subtle" />
              {t('View on GitHub')}
            </a>
          </div>
          <div className="grid gap-2 border-t border-border p-3">
            <label className="grid gap-1 text-xs font-medium text-fg-muted">
              {t('Preview as role')}
              <Select size="sm" value={role} onChange={(e) => setRole(e.target.value as RoleId)}>
                {ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {t(r.name)}
                  </option>
                ))}
              </Select>
            </label>
            <label className="grid gap-1 text-xs font-medium text-fg-muted sm:hidden">
              {t('Language')}
              <Select size="sm" value={lang} onChange={(e) => void changeLanguage(e.target.value as Lang)}>
                {LANGUAGES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </Select>
            </label>
          </div>
          {isRegistered('/auth/login') && (
            <div className="border-t border-border p-1.5">
              <Link to="/auth/login" onClick={close} className={itemClass.replace('text-fg ', 'text-danger ')}>
                <Icon name="log-out" size={18} />
                {t('Sign out')}
              </Link>
            </div>
          )}
        </>
      )}
    </NavbarPopover>
  );
}
