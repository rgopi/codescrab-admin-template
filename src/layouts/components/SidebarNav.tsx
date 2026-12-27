import { useEffect, useId, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { containsPath, type BadgeTone, type NavItem, type NavSection } from '@/configuration/navigation';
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
    <span className={cn('ms-auto rounded-full px-1.5 py-px text-[0.6875rem] leading-4 font-semibold', BADGE[badge.tone])}>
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

/** Vertical navigation tree: sections, nested groups, active states. */
export function SidebarNav({ sections, pathname, compact }: SidebarNavProps) {
  return (
    <nav aria-label="Main navigation" className="space-y-5">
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
              compact ? (
                <CompactItem key={item.id} item={item} pathname={pathname} />
              ) : (
                <TreeItem key={item.id} item={item} pathname={pathname} depth={0} />
              ),
            )}
          </ul>
        </div>
      ))}
    </nav>
  );
}

const rowClass = (active: boolean, depth: number) =>
  cn(
    'group flex w-full items-center gap-3 rounded-control px-3 text-start text-sm transition-colors',
    depth === 0 ? 'py-2' : 'py-1.5',
    active
      ? 'bg-sidebar-active font-medium text-sidebar-active-fg'
      : 'text-sidebar-fg hover:bg-sidebar-hover hover:text-sidebar-active-fg',
  );

function ItemIcon({ item, depth, active }: { item: NavItem; depth: number; active: boolean }) {
  if (item.icon) return <Icon name={item.icon} size={depth === 0 ? 19 : 17} className="shrink-0" />;
  return (
    <span className="grid size-[19px] shrink-0 place-items-center" aria-hidden="true">
      <span className={cn('size-1.5 rounded-full transition-colors', active ? 'bg-sidebar-active-fg' : 'bg-sidebar-fg-muted/60')} />
    </span>
  );
}

function TreeItem({ item, pathname, depth }: { item: NavItem; pathname: string; depth: number }) {
  const hasActive = containsPath(item, pathname);
  const [open, setOpen] = useState(hasActive);
  const groupId = useId();

  // Open the branch that holds the current page after navigation.
  useEffect(() => {
    if (hasActive) setOpen(true);
  }, [hasActive]);

  const indent = depth > 0 ? { paddingInlineStart: `${0.75 + depth * 0.9}rem` } : undefined;

  if (!item.children) {
    return (
      <li>
        <NavLink to={item.path!} end className={({ isActive }) => rowClass(isActive, depth)} style={indent}>
          {({ isActive }) => (
            <>
              <ItemIcon item={item} depth={depth} active={isActive} />
              <span className="truncate">{item.label}</span>
              {item.badge && <NavBadge badge={item.badge} />}
            </>
          )}
        </NavLink>
      </li>
    );
  }

  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={groupId}
        onClick={() => setOpen((o) => !o)}
        className={cn(rowClass(false, depth), hasActive && 'font-medium text-sidebar-active-fg')}
        style={indent}
      >
        <ItemIcon item={item} depth={depth} active={hasActive} />
        <span className="truncate">{item.label}</span>
        {item.badge && <NavBadge badge={item.badge} />}
        <Icon
          name="chevron-right"
          size={16}
          className={cn('shrink-0 opacity-60 transition-transform duration-200 rtl:rotate-180', !item.badge && 'ms-auto', open && 'rotate-90 rtl:rotate-90')}
        />
      </button>
      <div
        id={groupId}
        className={cn('grid transition-[grid-template-rows] duration-200 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
      >
        <ul className="mt-0.5 space-y-0.5 overflow-hidden" inert={!open}>
          {item.children.map((child) => (
            <TreeItem key={child.id} item={child} pathname={pathname} depth={depth + 1} />
          ))}
        </ul>
      </div>
    </li>
  );
}

/** Icon button in the compact rail; shows a flyout with the label or sub-menu. */
function CompactItem({ item, pathname }: { item: NavItem; pathname: string }) {
  const [pos, setPos] = useState<{ top: number; inlineStart: number } | null>(null);
  const ref = useRef<HTMLLIElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const active = containsPath(item, pathname);
  const flyoutId = useId();

  const show = () => {
    window.clearTimeout(closeTimer.current);
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const rtl = document.documentElement.dir === 'rtl';
    // Move long menus up so they fit on screen; anything taller scrolls.
    const height = 40 + (item.children?.length ?? 0) * 36;
    const top = Math.max(16, Math.min(rect.top, window.innerHeight - 16 - height));
    setPos({ top, inlineStart: rtl ? window.innerWidth - rect.left + 8 : rect.right + 8 });
  };
  const hide = () => {
    closeTimer.current = window.setTimeout(() => setPos(null), 120);
  };

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useEffect(() => setPos(null), [pathname]);

  const iconClass = cn(
    'mx-auto grid size-10 place-items-center rounded-control transition-colors',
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
        if (e.key === 'Escape') setPos(null);
      }}
    >
      {item.children ? (
        <button
          type="button"
          aria-label={item.label}
          aria-expanded={!!pos}
          aria-controls={flyoutId}
          onClick={() => (pos ? setPos(null) : show())}
          className={iconClass}
        >
          {item.icon && <Icon name={item.icon} size={20} />}
        </button>
      ) : (
        <NavLink to={item.path!} end aria-label={item.label} className={iconClass}>
          {item.icon && <Icon name={item.icon} size={20} />}
        </NavLink>
      )}

      {pos && (
        <div
          id={flyoutId}
          style={{ top: pos.top, insetInlineStart: pos.inlineStart, maxHeight: `calc(100vh - ${pos.top + 16}px)` }}
          className="fixed z-50 min-w-52 overflow-y-auto rounded-card border border-sidebar-border bg-sidebar p-1.5 text-sidebar-fg shadow-popover"
        >
          {item.children ? (
            <>
              <p className="px-3 pt-1 pb-1.5 text-xs font-semibold tracking-wide text-sidebar-fg-muted uppercase">{item.label}</p>
              <ul className="space-y-0.5">
                {item.children.map((child) => (
                  <TreeItem key={child.id} item={child} pathname={pathname} depth={1} />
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
