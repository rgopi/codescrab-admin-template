import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import type { NavItem, NavSection } from '@/configuration/navigation';
import { useLayout } from '@/hooks/useLayout';
import { useNavigation } from '@/hooks/useNavigation';
import { useI18n } from '@/i18n';
import { Icon } from '@/icons/Icon';
import { Logo } from '@/components/navigation/Logo';
import { roleById, useRole } from '@/services/access';
import { currentUser } from '@/services/session';
import { cn } from '@/utilities/cn';
import { SidebarNav } from './SidebarNav';

interface FlatLink {
  item: NavItem;
  trail: string;
}

function flatten(sections: NavSection[]): FlatLink[] {
  const out: FlatLink[] = [];
  const walk = (items: NavItem[], trail: string[]) => {
    for (const item of items) {
      if (item.children) walk(item.children, [...trail, item.label]);
      else out.push({ item, trail: trail.join(' / ') });
    }
  };
  sections.forEach((s) => walk(s.items, [s.title]));
  return out;
}

/**
 * Sidebar body, used by the desktop sidebar and the mobile drawer:
 * logo, menu search, navigation tree, user profile and footer.
 */
export function Sidebar({ compact, onClose }: { compact: boolean; onClose?: () => void }) {
  const { sections, pathname } = useNavigation();
  const { settings, update, setCustomizerOpen } = useLayout();
  const { t } = useI18n();
  const role = t(roleById(useRole()).name);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const searchRef = useRef<HTMLInputElement>(null);

  const links = useMemo(() => flatten(sections), [sections]);
  const q = query.trim().toLowerCase();
  const results = q ? links.filter(({ item, trail }) => `${item.label} ${trail}`.toLowerCase().includes(q)) : [];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className={cn('flex h-navbar shrink-0 items-center gap-2 border-b border-sidebar-border', compact ? 'justify-center px-2' : 'px-4')}>
        <Logo compact={compact} className="text-sidebar-active-fg" />
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Close menu')}
            className="ms-auto grid size-9 place-items-center rounded-control text-sidebar-fg hover:bg-sidebar-hover"
          >
            <Icon name="close" />
          </button>
        ) : (
          !compact && (
            <button
              type="button"
              onClick={() => update({ sidebarCompact: true })}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="ms-auto grid size-8 place-items-center rounded-control text-sidebar-fg-muted hover:bg-sidebar-hover hover:text-sidebar-fg"
            >
              <Icon name="sidebar-collapse" size={18} className="rtl:-scale-x-100" />
            </button>
          )
        )}
      </div>

      {/* Search */}
      {compact ? (
        <div className="px-2 pt-3">
          <button
            type="button"
            aria-label={t('Search menu')}
            title={t('Search menu')}
            onClick={() => update({ sidebarCompact: false })}
            className="mx-auto grid size-10 place-items-center rounded-control text-sidebar-fg hover:bg-sidebar-hover"
          >
            <Icon name="search" />
          </button>
        </div>
      ) : (
        <div className="px-3 pt-3">
          <label className="relative block">
            <span className="sr-only">{t('Search menu')}</span>
            <Icon name="search" size={16} className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-sidebar-fg-muted" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results[0]) {
                  navigate(results[0].item.path!);
                  setQuery('');
                } else if (e.key === 'Escape') {
                  setQuery('');
                }
              }}
              placeholder={t('Search menu…')}
              className="h-9 w-full rounded-control border border-sidebar-border bg-transparent ps-8 pe-3 text-sm text-sidebar-fg placeholder:text-sidebar-fg-muted focus:border-sidebar-active-fg focus:outline-none"
            />
          </label>
        </div>
      )}

      {/* Navigation: the only part that scrolls */}
      <div
        className={cn(
          'mt-3 min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain pt-1 pb-4',
          // The rail is too narrow for a scrollbar; it still scrolls by wheel, touch and keyboard.
          compact ? 'px-2 [scrollbar-width:none]' : 'px-3 [scrollbar-color:var(--color-sidebar-border)_transparent] [scrollbar-width:thin]',
        )}
      >
        {q ? (
          results.length ? (
            <ul aria-label="Menu search results" className="space-y-0.5">
              {results.map(({ item, trail }) => (
                <li key={item.id}>
                  <Link
                    to={item.path!}
                    onClick={() => setQuery('')}
                    className="block rounded-control px-3 py-2 text-sm text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-active-fg"
                  >
                    <span className="block font-medium">{item.label}</span>
                    <span className="block text-xs text-sidebar-fg-muted">{trail}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-3 py-6 text-center text-sm text-sidebar-fg-muted">{t('No menu items match “{query}”.', { query })}</p>
          )
        ) : (
          <SidebarNav sections={sections} pathname={pathname} compact={compact} />
        )}
      </div>

      {/* User profile */}
      <div className={cn('shrink-0 border-t border-sidebar-border', compact ? 'p-2' : 'p-3')}>
        <div className={cn('flex items-center gap-3', compact && 'justify-center')}>
          <span
            className="grid size-9 shrink-0 place-items-center rounded-full bg-sidebar-active text-sm font-semibold text-sidebar-active-fg"
            title={compact ? `${currentUser.name}, ${role}` : undefined}
          >
            {currentUser.initials}
          </span>
          {!compact && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-sidebar-fg">{currentUser.name}</p>
              <p className="truncate text-xs text-sidebar-fg-muted">{role}</p>
            </div>
          )}
          {!compact && (
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              aria-label="Open layout customizer"
              title="Customize layout"
              className="grid size-8 place-items-center rounded-control text-sidebar-fg-muted hover:bg-sidebar-hover hover:text-sidebar-fg"
            >
              <Icon name="settings" size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      {compact ? (
        <div className="shrink-0 border-t border-sidebar-border p-2">
          <button
            type="button"
            onClick={() => update({ sidebarCompact: false })}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="mx-auto grid size-10 place-items-center rounded-control text-sidebar-fg hover:bg-sidebar-hover"
          >
            <Icon name="sidebar-expand" className="rtl:-scale-x-100" />
          </button>
        </div>
      ) : (
        <div className="flex shrink-0 items-center justify-between border-t border-sidebar-border px-4 py-2.5 text-xs text-sidebar-fg-muted">
          <span>v0.2 · {settings.direction.toUpperCase()}</span>
          <kbd className="rounded border border-sidebar-border px-1.5 py-0.5 font-mono text-[0.6875rem]">Ctrl K</kbd>
        </div>
      )}
    </div>
  );
}
