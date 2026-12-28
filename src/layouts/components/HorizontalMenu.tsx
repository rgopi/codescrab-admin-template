import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { activeMenuPath, containsPath, unwrapMenus, type NavItem, type NavSection } from '@/configuration/navigation';
import { useDismiss } from '@/hooks/useDismiss';
import { useLayout } from '@/hooks/useLayout';
import { useNavigation } from '@/hooks/useNavigation';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { NavBadge } from './SidebarNav';

interface Column {
  id: string;
  title: string;
  icon?: string;
  links: NavItem[];
}

/** Turns a section into menu columns; nested groups become their own columns. */
function toColumns(section: NavSection): Column[] {
  const columns: Column[] = [];
  const loose: NavItem[] = [];
  const leaves = (item: NavItem): NavItem[] => (item.children ? item.children.flatMap(leaves) : [item]);
  for (const item of unwrapMenus(section.items)) {
    if (!item.children) loose.push(item);
    else if (item.children.some((c) => c.children)) {
      const links = item.children.filter((c) => !c.children);
      if (links.length) columns.push({ id: item.id, title: item.label, icon: item.icon, links });
      for (const group of item.children) if (group.children) columns.push({ id: group.id, title: group.label, icon: group.icon ?? item.icon, links: leaves(group) });
    } else columns.push({ id: item.id, title: item.label, icon: item.icon, links: item.children });
  }
  if (loose.length) columns.unshift({ id: `${section.id}-links`, title: section.title, links: loose });
  return columns;
}

/** Entries of the bar: one per section, or one per menu for a `split` section. */
const toEntries = (sections: NavSection[]): (NavSection & { path?: string })[] =>
  sections.flatMap((s) => (s.split ? s.items.map((i) => ({ id: i.id, title: i.label, path: i.path, items: i.children ?? [i] })) : [s]));

/** Horizontal navigation bar with dropdowns and mega menus. */
export function HorizontalMenu() {
  const { sections, pathname } = useNavigation();
  const activePath = activeMenuPath(sections, pathname);
  const { settings } = useLayout();
  const [openId, setOpenId] = useState<string | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const close = useCallback(() => setOpenId(null), []);
  const refs = useRef([barRef]).current;
  useDismiss(refs, openId !== null, close);
  useEffect(close, [pathname, close]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const openSoon = (id: string) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenId(id), 80);
  };
  const closeSoon = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpenId(null), 160);
  };

  return (
    <div
      ref={barRef}
      data-bar={settings.navbarColor !== 'default' ? settings.navbarColor : undefined}
      className="relative hidden border-b border-navbar-border bg-navbar text-navbar-fg lg:block"
    >
      <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-x-0.5 px-5">
        {toEntries(sections).map((section) => {
          const columns = toColumns(section);
          const mega = columns.length > 1;
          const active = section.items.some((i) => containsPath(i, activePath));
          const open = openId === section.id;
          const entryClass = cn(
            'my-1.5 flex items-center gap-1 rounded-control px-1.5 py-2 text-sm font-medium transition-colors hover:bg-navbar-hover xl:gap-1.5 xl:px-2.5',
            (active || open) && 'bg-navbar-hover',
            active && 'text-sidebar-active-fg',
          );
          if (section.path)
            return (
              <NavLink key={section.id} to={section.path} end className={entryClass}>
                {section.title}
              </NavLink>
            );
          return (
            <div
              key={section.id}
              className={cn(!mega && 'relative')}
              onMouseEnter={() => openSoon(section.id)}
              onMouseLeave={closeSoon}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenId(open ? null : section.id)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setOpenId(section.id);
                  }
                }}
                className={entryClass}
              >
                {section.title}
                <Icon name="chevron-down" size={15} className={cn('opacity-60 transition-transform', open && 'rotate-180')} />
              </button>

              {open && (
                <div
                  className={cn(
                    'absolute top-full z-40 rounded-card border border-border bg-surface-raised p-3 text-fg shadow-popover',
                    mega ? 'inset-x-5' : 'start-0 w-64',
                  )}
                >
                  <div className={cn(mega && 'grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5')}>
                    {columns.map((col) => (
                      <div key={col.id} className="min-w-0">
                        {mega && (
                          <p className="mb-1.5 flex items-center gap-2 px-2 text-xs font-semibold tracking-wide text-fg-subtle uppercase">
                            {col.icon && <Icon name={col.icon} size={15} />}
                            {col.title}
                          </p>
                        )}
                        <ul className="space-y-0.5">
                          {col.links.map((link) => (
                            <li key={link.id}>
                              <NavLink
                                to={link.path!}
                                end
                                className={({ isActive }) =>
                                  cn(
                                    'flex items-center gap-2.5 rounded-control px-2 py-1.5 text-sm transition-colors',
                                    isActive ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg',
                                  )
                                }
                              >
                                {link.icon && <Icon name={link.icon} size={17} className="shrink-0" />}
                                <span className="truncate">{link.label}</span>
                                {link.badge && <NavBadge badge={link.badge} />}
                              </NavLink>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
