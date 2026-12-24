import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import type { StatusTone } from '@/utilities/tones';
import { Badge } from '../feedback/Feedback';
import type { MenuEntry } from '../overlays/Menu';

/** One entry of a menu of any depth. It is plain JSON, so it can come from an API. */
export interface MenuNode {
  id: string;
  /** `heading` and `separator` only structure the list. Default "item". */
  type?: 'item' | 'heading' | 'separator';
  label?: string;
  icon?: string;
  description?: string;
  badge?: { text: string; tone?: StatusTone };
  /** Page to open. An entry with children opens and closes instead. */
  to?: string;
  disabled?: boolean;
  children?: MenuNode[];
}

/** Ids from the top down to the entry that matches, or an empty list. */
export function menuTrail(items: MenuNode[], match: (node: MenuNode) => boolean): string[] {
  for (const node of items) {
    if (match(node)) return [node.id];
    const below = node.children && menuTrail(node.children, match);
    if (below?.length) return [node.id, ...below];
  }
  return [];
}

/** The same data for `Dropdown`, with submenus. */
export const toMenuEntries = (items: MenuNode[], onSelect: (node: MenuNode) => void): MenuEntry[] =>
  items.map((n): MenuEntry =>
    n.type === 'separator' ? { type: 'divider', id: n.id } : n.type === 'heading' ? { type: 'label', id: n.id, label: n.label ?? '' } : { id: n.id, label: n.label ?? '', icon: n.icon, description: n.description, disabled: n.disabled, children: n.children && toMenuEntries(n.children, onSelect), onSelect: () => onSelect(n) },
  );

export interface NestedMenuProps {
  items: MenuNode[];
  /** Accessible name, such as "Categories". */
  label: string;
  /** Id of the current entry. Its parents open by themselves. */
  current?: string;
  onSelect?: (node: MenuNode) => void;
  /** Keep one branch open at each level. */
  single?: boolean;
  className?: string;
}

/** Menu of any depth that opens in place, by click, touch or keyboard. */
export function NestedMenu({ items, label, current, onSelect, single, className }: NestedMenuProps) {
  const [open, setOpen] = useState<string[]>(() => (current ? menuTrail(items, (n) => n.id === current) : []));
  useEffect(() => {
    if (current) setOpen((o) => [...new Set([...o, ...menuTrail(items, (n) => n.id === current)])]);
  }, [current, items]);

  const toggle = (node: MenuNode, siblings: MenuNode[]) => setOpen((o) => (o.includes(node.id) ? o.filter((x) => x !== node.id) : [...(single ? o.filter((x) => !siblings.some((s) => s.id === x)) : o), node.id]));
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const rows = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-row]:not([aria-disabled="true"])')];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    const row = rows[at];
    if (!row) return;
    const forward = e.key === (document.documentElement.dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight');
    const back = e.key === (document.documentElement.dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft');
    const expanded = row.getAttribute('aria-expanded');
    let next: HTMLElement | undefined;
    if (e.key === 'ArrowDown') next = rows[at + 1];
    else if (e.key === 'ArrowUp') next = rows[at - 1];
    else if (e.key === 'Home') next = rows[0];
    else if (e.key === 'End') next = rows.at(-1);
    else if (forward && expanded === 'true') next = rows[at + 1];
    else if ((forward && expanded === 'false') || (back && expanded === 'true')) row.click();
    else if (back) next = row.closest('ul')?.parentElement?.querySelector<HTMLElement>(':scope > [data-row]') ?? undefined;
    else return;
    e.preventDefault();
    next?.focus();
  };

  const level = (nodes: MenuNode[], depth: number): ReactNode => (
    <ul className={cn('grid gap-0.5', depth > 0 && 'ms-4 border-s border-border ps-2')}>
      {nodes.map((n) => {
        if (n.type === 'separator') return <li key={n.id} role="separator" className="my-1.5 h-px bg-border" />;
        if (n.type === 'heading') return <li key={n.id} className="px-2.5 pt-2 pb-1 text-xs font-semibold text-fg-muted">{n.label}</li>;
        const active = n.id === current;
        const isOpen = open.includes(n.id);
        const row = cn('flex min-h-10 w-full items-center gap-2.5 rounded-control px-2.5 py-1.5 text-start text-sm', active ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg hover:bg-surface-muted', n.disabled && 'pointer-events-none opacity-50');
        const inner = (
          <>
            {n.icon && <Icon name={n.icon} size={17} className="shrink-0" />}
            <span className="min-w-0 flex-1"><span className="block truncate">{n.label}</span>{n.description && <span className="block truncate text-xs font-normal text-fg-muted">{n.description}</span>}</span>
            {n.badge && <Badge size="sm" tone={n.badge.tone ?? 'primary'}>{n.badge.text}</Badge>}
            {n.children && <Icon name="chevron-right" size={15} className={cn('shrink-0 transition-transform rtl:rotate-180', isOpen && 'rotate-90 rtl:rotate-90')} />}
          </>
        );
        return (
          <li key={n.id}>
            {n.children ? (
              <button type="button" data-row aria-expanded={isOpen} aria-disabled={n.disabled || undefined} disabled={n.disabled} onClick={() => toggle(n, nodes)} className={row}>{inner}</button>
            ) : n.to && !n.disabled ? (
              <Link data-row to={n.to} aria-current={active ? 'page' : undefined} onClick={() => onSelect?.(n)} className={row}>{inner}</Link>
            ) : (
              <button type="button" data-row aria-current={active ? 'true' : undefined} aria-disabled={n.disabled || undefined} disabled={n.disabled} onClick={() => onSelect?.(n)} className={row}>{inner}</button>
            )}
            {n.children && isOpen && <div className="mt-0.5">{level(n.children, depth + 1)}</div>}
          </li>
        );
      })}
    </ul>
  );
  return <nav aria-label={label} onKeyDown={onKeyDown} className={className}>{level(items, 0)}</nav>;
}
