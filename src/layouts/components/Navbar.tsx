import type { ReactNode } from 'react';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { REPOSITORY_URL } from '@/configuration/links';
import { useLayout } from '@/hooks/useLayout';
import { useI18n } from '@/i18n';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { LanguageMenu } from './LanguageMenu';
import { NotificationsMenu } from './NotificationsMenu';
import { UserMenu } from './UserMenu';

const MODE_ICON = { light: 'sun', dark: 'moon', system: 'monitor' } as const;
const NEXT_MODE = { light: 'dark', dark: 'system', system: 'light' } as const;

/**
 * Top navbar. `brand` is shown at the start (horizontal layout); in the
 * vertical layout the hamburger toggles the compact sidebar (desktop) or the
 * off-canvas drawer (mobile).
 */
export function Navbar({ brand, className }: { brand?: ReactNode; className?: string }) {
  const { settings, update, setMobileOpen, setPaletteOpen, setCustomizerOpen } = useLayout();
  const { mode, setMode } = useTheme();
  const { t } = useI18n();
  const vertical = settings.layout === 'vertical';
  const iconButton = 'grid size-9 place-items-center rounded-control text-navbar-fg transition-colors hover:bg-navbar-hover';

  return (
    <header
      data-bar={settings.navbarColor !== 'default' ? settings.navbarColor : undefined}
      className={cn(
        'z-30 border-b border-navbar-border bg-navbar text-navbar-fg',
        settings.navbarFixed && 'sticky top-0',
        className,
      )}
    >
      <div className="flex h-navbar items-center gap-1.5 px-3 sm:gap-2 sm:px-5">
        <button type="button" aria-label={t('Open menu')} onClick={() => setMobileOpen(true)} className={cn(iconButton, 'lg:hidden')}>
          <Icon name="menu" />
        </button>
        {vertical && (
          <button
            type="button"
            aria-label={settings.sidebarCompact ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-pressed={settings.sidebarCompact}
            onClick={() => update({ sidebarCompact: !settings.sidebarCompact })}
            className={cn(iconButton, 'hidden lg:grid')}
          >
            <Icon name="menu" />
          </button>
        )}
        {brand}

        {/* Search: opens the command palette */}
        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="ms-1 hidden h-9 w-full max-w-xs items-center gap-2 rounded-control bg-navbar-hover px-3 text-sm opacity-90 transition hover:opacity-100 md:flex"
        >
          <Icon name="search" size={17} className="opacity-70" />
          <span className="flex-1 text-start opacity-70">{t('Search pages and actions…')}</span>
          <kbd className="rounded border border-navbar-border px-1.5 font-mono text-[0.6875rem] opacity-80">Ctrl K</kbd>
        </button>

        <div className="ms-auto flex items-center gap-0.5 sm:gap-1">
          <button type="button" aria-label={t('Search')} onClick={() => setPaletteOpen(true)} className={cn(iconButton, 'md:hidden')}>
            <Icon name="search" />
          </button>
          <button
            type="button"
            onClick={() => setMode(NEXT_MODE[mode])}
            aria-label={`Appearance: ${mode}. Switch to ${NEXT_MODE[mode]}`}
            title={`Appearance: ${mode}`}
            className={iconButton}
          >
            <Icon name={MODE_ICON[mode]} />
          </button>
          <button
            type="button"
            aria-label={settings.direction === 'rtl' ? 'Switch to left-to-right' : 'Switch to right-to-left'}
            title="Toggle RTL"
            onClick={() => update({ direction: settings.direction === 'rtl' ? 'ltr' : 'rtl' })}
            className={cn(iconButton, 'hidden sm:grid')}
          >
            <Icon name="text-direction" />
          </button>
          <div className="hidden sm:block">
            <LanguageMenu />
          </div>
          <ThemeSwitcher variant="bar" className="hidden sm:inline-block" />
          <a
            href={REPOSITORY_URL}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={t('View on GitHub')}
            title={t('View on GitHub')}
            className={cn(iconButton, 'hidden sm:grid')}
          >
            <Icon name="github" />
          </a>
          <NotificationsMenu />
          <button type="button" aria-label={t('Customize layout')} onClick={() => setCustomizerOpen(true)} className={iconButton}>
            <Icon name="settings" />
          </button>
          <span className="mx-1 hidden h-6 w-px bg-navbar-border sm:block" aria-hidden="true" />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
