import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { computePosition, useFloating, type FloatingPosition, type Placement } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { Portal } from './Portal';

export type MenuEntry =
  | {
      type?: 'item';
      id: string;
      label: string;
      icon?: string;
      shortcut?: string;
      description?: string;
      danger?: boolean;
      disabled?: boolean;
      /** Makes the item a checkable menu item. */
      checked?: boolean;
      /** Opens a submenu, to any depth. On phones it replaces the list and gets a "Back" row. */
      children?: MenuEntry[];
      /** Runs onSelect without closing the menu. */
      keepOpen?: boolean;
      onSelect?: () => void;
    }
  | { type: 'divider'; id: string }
  | { type: 'label'; id: string; label: string };

type ItemEntry = Extract<MenuEntry, { label: string; type?: 'item' }>;
const isItem = (e: MenuEntry): e is ItemEntry => e.type === undefined || e.type === 'item';

interface MenuListProps {
  items: MenuEntry[];
  onClose: (reason: 'select' | 'escape' | 'tab') => void;
  id?: string;
  labelledBy?: string;
  label?: string;
  className?: string;
  style?: React.CSSProperties;
  menuRef?: Ref<HTMLDivElement>;
}

/** Keyboard-accessible list of menu items (role="menu"), with submenus. Right arrow opens a submenu and Left arrow leaves it. */
export function MenuList({ items: allItems, onClose, id, labelledBy, label, className, style, menuRef }: MenuListProps) {
  const [trail, setTrail] = useState<string[]>([]);
  const [sub, setSub] = useState<number | null>(null);
  // Phones have no room for a menu beside the menu, so the submenu takes its place.
  const narrow = typeof window !== 'undefined' && window.innerWidth < 640;
  let items = allItems;
  let parent: ItemEntry | undefined;
  for (const step of trail) {
    const found = items.find((e): e is ItemEntry => isItem(e) && e.id === step);
    if (!found?.children) break;
    parent = found;
    items = found.children;
  }
  if (parent) items = [{ id: 'menu-back', label: 'Back', description: parent.label, icon: 'arrow-left', keepOpen: true, onSelect: () => setTrail((t) => t.slice(0, -1)) }, { type: 'divider', id: 'menu-back-line' }, ...items];
  const listRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(-1);
  const enabled = items.map((e, i) => (isItem(e) && !e.disabled ? i : -1)).filter((i) => i >= 0);

  useEffect(() => {
    // Focus the first enabled item when the menu opens.
    setActive(enabled[0] ?? -1);
    listRef.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trail]);

  useEffect(() => {
    if (active >= 0) listRef.current?.querySelector<HTMLElement>(`[data-menu-index="${active}"]`)?.focus();
  }, [active]);

  const move = (dir: 1 | -1) => {
    const pos = enabled.indexOf(active);
    const next = enabled[(pos + dir + enabled.length) % enabled.length];
    if (next !== undefined) setActive(next);
  };

  const openSub = (i: number) => {
    const entry = items[i] as ItemEntry;
    if (entry.disabled) return;
    if (narrow) setTrail((t) => [...t, entry.id]);
    else setSub(i);
  };
  const closeSub = () => {
    const i = sub;
    setSub(null);
    if (i !== null) listRef.current?.querySelector<HTMLElement>(`[data-menu-index="${i}"]`)?.focus();
  };

  const select = (entry: ItemEntry, i: number) => {
    if (entry.disabled) return;
    if (entry.children) return openSub(i);
    if (!entry.keepOpen) onClose('select');
    entry.onSelect?.();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        move(-1);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        const forward = (e.key === 'ArrowRight') !== (document.documentElement.dir === 'rtl');
        const entry = items[active];
        if (forward && entry && isItem(entry) && entry.children) {
          e.preventDefault();
          openSub(active);
        } else if (!forward && trail.length) {
          e.preventDefault();
          setTrail((t) => t.slice(0, -1));
        }
        break;
      }
      case 'Home':
        e.preventDefault();
        setActive(enabled[0] ?? -1);
        break;
      case 'End':
        e.preventDefault();
        setActive(enabled[enabled.length - 1] ?? -1);
        break;
      case 'Escape':
        e.preventDefault();
        e.stopPropagation();
        onClose('escape');
        break;
      case 'Tab':
        onClose('tab');
        break;
      default:
        // Type-ahead: jump to the next item starting with the typed letter.
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const ch = e.key.toLowerCase();
          const order = [...enabled.filter((i) => i > active), ...enabled.filter((i) => i <= active)];
          const hit = order.find((i) => (items[i] as ItemEntry).label.toLowerCase().startsWith(ch));
          if (hit !== undefined) setActive(hit);
        }
    }
  };

  return (
    <div
      ref={(el) => {
        listRef.current = el;
        if (typeof menuRef === 'function') menuRef(el);
        else if (menuRef) (menuRef as React.MutableRefObject<HTMLDivElement | null>).current = el;
      }}
      id={id}
      role="menu"
      aria-labelledby={labelledBy}
      aria-label={label}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      style={style}
      className={cn(
        'z-[80] min-w-48 rounded-card border border-border bg-surface-raised p-1.5 text-fg shadow-popover focus:outline-none',
        className,
      )}
    >
      {items.map((entry, i) => {
        if (entry.type === 'divider') return <div key={entry.id} role="separator" className="-mx-1.5 my-1.5 h-px bg-border" />;
        if (entry.type === 'label')
          return (
            <p key={entry.id} className="px-2.5 pt-1.5 pb-1 text-xs font-semibold tracking-wide text-fg-subtle uppercase">
              {entry.label}
            </p>
          );
        const checkable = entry.checked !== undefined;
        return (
          <div
            key={entry.id}
            role={checkable ? 'menuitemcheckbox' : 'menuitem'}
            aria-checked={checkable ? entry.checked : undefined}
            aria-disabled={entry.disabled || undefined}
            aria-haspopup={entry.children ? 'menu' : undefined}
            aria-expanded={entry.children ? sub === i : undefined}
            tabIndex={-1}
            data-menu-index={i}
            onClick={() => select(entry, i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                select(entry, i);
              }
            }}
            onMouseMove={() => {
              if (entry.disabled) return;
              if (sub !== null && sub !== i) setSub(null);
              if (active !== i && sub !== i) setActive(i);
            }}
            className={cn(
              'flex cursor-pointer items-center gap-2.5 rounded-control px-2.5 py-1.5 text-sm outline-none',
              entry.disabled && 'cursor-not-allowed opacity-50',
              entry.danger ? 'text-danger-soft-fg focus:bg-danger-soft' : 'focus:bg-surface-muted',
            )}
          >
            {checkable ? (
              <span className="grid size-4 shrink-0 place-items-center">{entry.checked && <Icon name="check" size={15} />}</span>
            ) : (
              entry.icon && <Icon name={entry.icon} size={17} className={cn('shrink-0', !entry.danger && 'text-fg-subtle')} />
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate">{entry.label}</span>
              {entry.description && <span className="block truncate text-xs text-fg-subtle">{entry.description}</span>}
            </span>
            {entry.shortcut && <kbd className="ms-4 font-mono text-xs text-fg-subtle">{entry.shortcut}</kbd>}
            {entry.children && <Icon name="chevron-right" size={15} className="ms-2 shrink-0 text-fg-subtle rtl:rotate-180" />}
          </div>
        );
      })}
      {sub !== null && (items[sub] as ItemEntry | undefined)?.children && (
        <SubMenu key={sub} label={(items[sub] as ItemEntry).label} items={(items[sub] as ItemEntry).children!} anchor={() => listRef.current?.querySelector<HTMLElement>(`[data-menu-index="${sub}"]`) ?? null} onBack={closeSub} onClose={onClose} />
      )}
    </div>
  );
}

/** A menu beside its parent item. It stays inside the parent menu in the page, so a click in it is not a click outside. */
function SubMenu({ label, items, anchor, onBack, onClose }: { label: string; items: MenuEntry[]; anchor: () => HTMLElement | null; onBack: () => void; onClose: MenuListProps['onClose'] }) {
  const anchorRef = useRef<HTMLElement | null>(anchor());
  const ref = useRef<HTMLDivElement | null>(null);
  const pos = useFloating(anchorRef, ref, true, 'right-start');
  return (
    <div
      role="none"
      onKeyDown={(e) => {
        const back = (e.key === 'ArrowLeft') !== (document.documentElement.dir === 'rtl') && (e.key === 'ArrowLeft' || e.key === 'ArrowRight');
        // The submenu handled this key already. Only "back" and Escape return to the parent.
        e.stopPropagation();
        if (back && !e.defaultPrevented) {
          e.preventDefault();
          onBack();
        }
      }}
    >
      <MenuList
        menuRef={ref}
        items={items}
        label={label}
        onClose={(reason) => (reason === 'escape' ? onBack() : onClose(reason))}
        className={cn('fixed', !pos && 'opacity-0')}
        style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0 }}
      />
    </div>
  );
}

export interface DropdownTriggerProps {
  ref: (el: HTMLElement | null) => void;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent) => void;
  'aria-haspopup': 'menu';
  'aria-expanded': boolean;
  'aria-controls'?: string;
  id: string;
}

export interface DropdownProps {
  items: MenuEntry[];
  /** Renders the trigger; spread the given props onto a button. */
  trigger: (props: DropdownTriggerProps, open: boolean) => ReactNode;
  placement?: Placement;
  menuClassName?: string;
}

/** Menu anchored to a trigger button. Closes on select, Escape, Tab or outside click. */
export function Dropdown({ items, trigger, placement = 'bottom-start', menuClassName }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerId = useId();
  const menuId = useId();
  const pos = useFloating(anchorRef, menuRef, open, placement);

  const close = useCallback((reason: 'select' | 'escape' | 'tab' | 'outside') => {
    setOpen(false);
    if (reason !== 'outside' && reason !== 'tab') anchorRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !anchorRef.current?.contains(t)) close('outside');
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open, close]);

  return (
    <>
      {trigger(
        {
          ref: (el) => {
            anchorRef.current = el;
          },
          id: triggerId,
          onClick: () => setOpen((o) => !o),
          onKeyDown: (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              setOpen(true);
            }
          },
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': open ? menuId : undefined,
        },
        open,
      )}
      {open && (
        <Portal>
          <MenuList
            menuRef={menuRef}
            id={menuId}
            labelledBy={triggerId}
            items={items}
            onClose={close}
            className={cn('fixed', !pos && 'invisible', menuClassName)}
            style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0 }}
          />
        </Portal>
      )}
    </>
  );
}

/** Opens a menu at the pointer on right-click (or Shift+F10 / the Menu key). */
export function ContextMenu({ items, children, className }: { items: MenuEntry[]; children: ReactNode; className?: string }) {
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [pos, setPos] = useState<FloatingPosition | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const areaRef = useRef<HTMLDivElement>(null);

  const openAt = (x: number, y: number) => setPoint({ x, y });
  const close = useCallback((reason?: string) => {
    setPoint(null);
    if (reason === 'escape' || reason === 'select') areaRef.current?.focus();
  }, []);

  useLayoutEffect(() => {
    if (!point || !menuRef.current) {
      setPos(null);
      return;
    }
    const rect = new DOMRect(point.x, point.y, 0, 0);
    setPos(computePosition(rect, { width: menuRef.current.offsetWidth, height: menuRef.current.offsetHeight }, 'bottom-start'));
  }, [point]);

  useEffect(() => {
    if (!point) return;
    const onPointer = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && close();
    const onScroll = () => close();
    document.addEventListener('pointerdown', onPointer);
    window.addEventListener('scroll', onScroll, true);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [point, close]);

  return (
    <div
      ref={areaRef}
      tabIndex={0}
      onContextMenu={(e: ReactMouseEvent) => {
        e.preventDefault();
        openAt(e.clientX, e.clientY);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10')) {
          e.preventDefault();
          const r = areaRef.current!.getBoundingClientRect();
          openAt(r.left + 16, r.top + 16);
        }
      }}
      className={className}
    >
      {children}
      {point && (
        <Portal>
          <MenuList
            menuRef={menuRef}
            items={items}
            onClose={close}
            className={cn('fixed', !pos && 'invisible')}
            style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0 }}
          />
        </Portal>
      )}
    </div>
  );
}
