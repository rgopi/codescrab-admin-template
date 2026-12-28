import { createContext, useContext, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { NavLink } from 'react-router-dom';
import { activeMenuPath, containsPath, type BadgeTone, type NavItem, type NavSection } from '@/configuration/navigation';
import { useLayout } from '@/hooks/useLayout';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const BADGE: Record<BadgeTone, string> = {
  primary: 'bg-primary text-on-primary',
  success: 'bg-success text-on-success',
  danger: 'bg-danger text-on-danger',
  warning: 'bg-warning text-on-warning',
  info: 'bg-info text-on-info',
};

export function NavBadge({ badge }: { badge: NonNullable<NavItem['badge']> }) {
  return (
    <span className={cn('ms-auto shrink-0 rounded-full px-1.5 py-px text-[0.6875rem] leading-4 font-semibold', BADGE[badge.tone])}>
      {badge.text}
    </span>
  );
}

interface SidebarNavProps {
  sections: NavSection[];
  pathname: string;
  /** Icon-only rail with hover flyouts. */
  compact: boolean;
}

interface NavState {
  /** Path of the highlighted link; see `activeMenuPath`. */
  activePath: string;
  open: ReadonlySet<string>;
  toggle: (id: string) => void;
}

const NavStateContext = createContext<NavState>({ activePath: '', open: new Set(), toggle: () => undefined });

/** Ids of the menus around the link to `path`. */
function branchOf(sections: NavSection[], path: string): Set<string> {
  const ids = new Set<string>();
  const walk = (items: NavItem[]) => {
    for (const item of items) {
      if (!item.children || !containsPath(item, path)) continue;
      ids.add(item.id);
      walk(item.children);
    }
  };
  if (path) sections.forEach((s) => walk(s.items));
  return ids;
}

/** Scrolls only the menu area, so the page itself never moves. */
function revealActive(nav: HTMLElement, smooth: boolean) {
  const area = nav.parentElement;
  const link = nav.querySelector<HTMLElement>('[data-nav-active]');
  if (!area || !link || area.scrollHeight <= area.clientHeight) return;
  const a = area.getBoundingClientRect();
  const l = link.getBoundingClientRect();
  const margin = 24;
  if (l.top >= a.top + margin && l.bottom <= a.bottom - margin) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  area.scrollTo({ top: area.scrollTop + l.top - a.top - (a.height - l.height) / 2, behavior: smooth && !reduced ? 'smooth' : 'auto' });
}

/** Arrow keys, Home and End move between rows; the start and end arrows close and open menus. */
function onNavKeyDown(e: KeyboardEvent<HTMLElement>) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  const row = (e.target as HTMLElement).closest<HTMLElement>('[data-nav-row]');
  if (!row) return;
  const flyout = row.closest('[data-nav-flyout]');
  const rows = [...(flyout ?? e.currentTarget).querySelectorAll<HTMLElement>('[data-nav-row]')].filter(
    (r) => r.closest('[data-nav-flyout]') === flyout && !r.closest('[inert]'),
  );
  const at = rows.indexOf(row);
  const rtl = document.documentElement.dir === 'rtl';
  const expanded = row.getAttribute('aria-expanded');
  const submenu = row.parentElement?.querySelector<HTMLElement>('[data-nav-flyout], [data-nav-group]');
  let next: HTMLElement | null | undefined;
  switch (e.key) {
    case 'ArrowDown':
      next = rows[at + 1];
      break;
    case 'ArrowUp':
      next = rows[at - 1];
      break;
    case 'Home':
      next = rows[0];
      break;
    case 'End':
      next = rows.at(-1);
      break;
    case rtl ? 'ArrowLeft' : 'ArrowRight':
      if (expanded === 'false') row.click();
      else if (expanded === 'true') next = submenu?.querySelector<HTMLElement>('[data-nav-row]');
      break;
    case rtl ? 'ArrowRight' : 'ArrowLeft':
      if (expanded === 'true' && !row.hasAttribute('data-nav-rail')) row.click();
      else next = row.closest('[data-nav-group], [data-nav-flyout]')?.parentElement?.querySelector<HTMLElement>('[data-nav-row]');
      break;
    default:
      return;
  }
  e.preventDefault();
  next?.focus();
}

/** Vertical navigation tree: sections, nested groups, active states. */
export function SidebarNav({ sections, pathname, compact }: SidebarNavProps) {
  const { mobileOpen } = useLayout();
  const activePath = activeMenuPath(sections, pathname);
  const [open, setOpen] = useState<ReadonlySet<string>>(() => branchOf(sections, activePath));
  const [shownPath, setShownPath] = useState(activePath);
  const navRef = useRef<HTMLElement>(null);
  const mounted = useRef(false);

  // A new page opens its own branch and closes the others.
  if (shownPath !== activePath) {
    setShownPath(activePath);
    if (activePath) setOpen(branchOf(sections, activePath));
  }

  const toggle = (id: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  // Keep the active link in view: at once on load, after the submenus have moved on navigation.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    if (!mounted.current) {
      mounted.current = true;
      revealActive(nav, false);
      return;
    }
    let current = true;
    const frame = requestAnimationFrame(async () => {
      // Rows move while submenus open and close; measure once they are still.
      const still = Promise.allSettled(nav.getAnimations({ subtree: true }).map((a) => a.finished));
      await Promise.race([still, new Promise((done) => window.setTimeout(done, 1000))]);
      if (current) revealActive(nav, true);
    });
    return () => {
      current = false;
      cancelAnimationFrame(frame);
    };
  }, [activePath, compact, mobileOpen]);

  return (
    <NavStateContext.Provider value={{ activePath, open, toggle }}>
      <nav ref={navRef} aria-label="Main navigation" className="space-y-5" onKeyDown={onNavKeyDown}>
        {sections.map((section) => (
          <div key={section.id}>
            {compact ? (
              <div className="mx-auto mb-2 h-px w-6 bg-sidebar-border" aria-hidden="true" />
            ) : (
              <p className="mb-1.5 px-3 text-[0.6875rem] font-semibold tracking-wider text-sidebar-fg-muted uppercase">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) =>
                compact ? <CompactItem key={item.id} item={item} pathname={pathname} /> : <TreeItem key={item.id} item={item} depth={0} />,
              )}
            </ul>
          </div>
        ))}
      </nav>
    </NavStateContext.Provider>
  );
}

/** `parent` is an open menu that holds the current page. */
const rowClass = (state: 'active' | 'parent' | 'idle', depth: number) =>
  cn(
    'group flex w-full items-center gap-3 rounded-control px-3 text-start text-sm transition-colors focus-visible:-outline-offset-2',
    depth === 0 ? 'py-2' : 'py-1.5',
    state === 'active' && 'bg-sidebar-active font-semibold text-sidebar-active-fg',
    state === 'parent' && 'font-semibold text-sidebar-active-fg hover:bg-sidebar-hover',
    state === 'idle' && cn('text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-active-fg', depth === 0 && 'font-medium'),
  );

/** Space before a row, in rem. Every level moves in by the same step. */
const indentOf = (depth: number) => 0.75 + depth * 0.9;

function ItemIcon({ item, depth, active }: { item: NavItem; depth: number; active: boolean }) {
  if (item.icon) return <Icon name={item.icon} size={depth === 0 ? 19 : 17} className="shrink-0" />;
  return (
    <span className="grid size-[17px] shrink-0 place-items-center" aria-hidden="true">
      <span className={cn('size-1.5 rounded-full transition-colors', active ? 'bg-sidebar-active-fg' : 'bg-sidebar-fg-muted/60')} />
    </span>
  );
}

function TreeItem({ item, depth }: { item: NavItem; depth: number }) {
  const { activePath, open: openIds, toggle } = useContext(NavStateContext);
  const groupId = useId();
  const indent = { paddingInlineStart: `${indentOf(depth)}rem` };

  if (!item.children) {
    const active = item.path === activePath;
    return (
      <li>
        <NavLink to={item.path!} end data-nav-row="" data-nav-active={active ? '' : undefined} className={rowClass(active ? 'active' : 'idle', depth)} style={indent}>
          <ItemIcon item={item} depth={depth} active={active} />
          <span className="min-w-0 break-words">{item.label}</span>
          {item.badge && <NavBadge badge={item.badge} />}
        </NavLink>
      </li>
    );
  }

  const hasActive = containsPath(item, activePath);
  const open = openIds.has(item.id);
  return (
    <li>
      <button
        type="button"
        data-nav-row=""
        aria-expanded={open}
        aria-controls={groupId}
        onClick={() => toggle(item.id)}
        className={rowClass(!hasActive ? 'idle' : open ? 'parent' : 'active', depth)}
        style={indent}
      >
        <ItemIcon item={item} depth={depth} active={hasActive} />
        <span className="min-w-0 break-words">{item.label}</span>
        {item.badge && <NavBadge badge={item.badge} />}
        <Icon
          name="chevron-right"
          size={16}
          className={cn('shrink-0 opacity-60 transition-transform duration-200', !item.badge && 'ms-auto', open ? 'rotate-90' : 'rtl:rotate-180')}
        />
      </button>
      <div
        id={groupId}
        data-nav-group=""
        className={cn('grid transition-[grid-template-rows] duration-200 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <div className="relative min-h-0 overflow-hidden" inert={!open}>
          {/* Guide line from the parent's icon down its children */}
          <span
            aria-hidden="true"
            className="absolute inset-y-1 w-px bg-sidebar-border"
            style={{ insetInlineStart: `${indentOf(depth) + 0.55}rem` }}
          />
          <ul className="space-y-0.5 pt-0.5">
            {item.children.map((child) => (
              <TreeItem key={child.id} item={child} depth={depth + 1} />
            ))}
          </ul>
        </div>
      </div>
    </li>
  );
}

/** Rows a flyout shows: its links plus those of the submenus that are open. */
const rowCount = (item: NavItem, open: ReadonlySet<string>): number =>
  (item.children ?? []).reduce((n, c) => n + 1 + (c.children && open.has(c.id) ? rowCount(c, open) : 0), 0);

/** Icon button in the compact rail; shows a flyout with the label or sub-menu. */
function CompactItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const { activePath, open } = useContext(NavStateContext);
  const [pos, setPos] = useState<{ top: number; inlineStart: number } | null>(null);
  const ref = useRef<HTMLLIElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const shownAt = useRef(0);
  const active = containsPath(item, activePath);
  const flyoutId = useId();

  const show = () => {
    window.clearTimeout(closeTimer.current);
    // Stay in place while open, so rows do not move under the pointer.
    if (pos) return;
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = document.documentElement.dir === 'rtl';
    // Move long menus up so they fit on screen; anything taller scrolls.
    // Menus with submenus keep some room for opening them.
    const nested = item.children?.some((c) => c.children) ?? false;
    const height = Math.max(40 + rowCount(item, open) * 36, nested ? 420 : 0);
    const top = Math.max(16, Math.min(rect.top, window.innerHeight - 16 - height));
    shownAt.current = Date.now();
    setPos({ top, inlineStart: rtl ? window.innerWidth - rect.left + 8 : rect.right + 8 });
  };
  const hide = () => {
    closeTimer.current = window.setTimeout(() => setPos(null), 120);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useEffect(() => setPos(null), [pathname]);

  // The flyout is placed beside its icon, so close it when the rail scrolls.
  const shown = pos !== null;
  useEffect(() => {
    if (!shown) return;
    const area = ref.current?.closest('nav')?.parentElement;
    const close = () => setPos(null);
    area?.addEventListener('scroll', close, { passive: true });
    return () => area?.removeEventListener('scroll', close);
  }, [shown]);

  const iconClass = cn(
    'mx-auto grid size-10 place-items-center rounded-control transition-colors focus-visible:-outline-offset-2',
    active ? 'bg-sidebar-active text-sidebar-active-fg' : 'text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-active-fg',
  );

  return (
    <li
      ref={ref}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) hide();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !pos) return;
        triggerRef.current?.focus();
        setPos(null);
      }}
    >
      {item.children ? (
        <button
          ref={triggerRef}
          type="button"
          data-nav-row=""
          data-nav-rail=""
          data-nav-active={active ? '' : undefined}
          aria-label={item.label}
          aria-expanded={shown}
          aria-controls={flyoutId}
          // A tap also fires hover and focus, which have just opened the flyout.
          onClick={() => (!pos ? show() : Date.now() - shownAt.current > 400 && setPos(null))}
          className={iconClass}
        >
          {item.icon && <Icon name={item.icon} size={20} />}
        </button>
      ) : (
        <NavLink to={item.path!} end data-nav-row="" data-nav-active={active ? '' : undefined} aria-label={item.label} className={iconClass}>
          {item.icon && <Icon name={item.icon} size={20} />}
        </NavLink>
      )}

      {pos && (
        <div
          id={flyoutId}
          data-nav-flyout=""
          role={item.children ? undefined : 'tooltip'}
          style={{ top: pos.top, insetInlineStart: pos.inlineStart, maxHeight: `calc(100vh - ${pos.top + 16}px)` }}
          className={cn(
            'fixed z-50 overflow-y-auto overscroll-contain rounded-card border border-sidebar-border bg-sidebar p-1.5 text-sidebar-fg shadow-popover [scrollbar-color:var(--color-sidebar-border)_transparent] [scrollbar-width:thin]',
            item.children && 'w-64',
          )}
        >
          {item.children ? (
            <>
              <p className="px-3 pt-1 pb-1.5 text-xs font-semibold tracking-wide text-sidebar-fg-muted uppercase">{item.label}</p>
              <ul className="space-y-0.5">
                {item.children.map((child) => (
                  <TreeItem key={child.id} item={child} depth={0} />
                ))}
              </ul>
            </>
          ) : (
            <p className="px-3 py-1.5 text-sm font-medium whitespace-nowrap">{item.label}</p>
          )}
        </div>
      )}
    </li>
  );
}
