import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface SiteNavLink {
  id: string;
  label: string;
  /** "#section" scrolls on the page; "/path" opens a page of the app. */
  href?: string;
  /** Shown as a drop-down on wide screens and indented in the mobile menu. */
  children?: { id: string; label: string; icon?: string; href?: string }[];
}

export interface SiteNavbarProps {
  brand: ReactNode;
  links: SiteNavLink[];
  /** Id of the current link. */
  active?: string;
  /** Called for every link, before navigation. */
  onSelect?: (id: string) => void;
  /** Buttons at the end of the bar (and at the foot of the mobile menu). */
  actions?: ReactNode;
  tone?: 'surface' | 'primary' | 'muted';
  /** Where the links sit on wide screens. */
  align?: 'start' | 'center' | 'end';
  /** Stick to the top of the scroll area. */
  sticky?: boolean;
  label?: string;
  className?: string;
}

const TONE = {
  surface: { bar: 'border-border bg-surface text-fg', link: 'text-fg-muted hover:bg-surface-muted hover:text-fg', on: 'bg-primary-soft text-primary-soft-fg' },
  muted: { bar: 'border-border bg-surface-muted text-fg', link: 'text-fg-muted hover:bg-surface hover:text-fg', on: 'bg-surface text-fg shadow-card' },
  primary: { bar: 'border-primary bg-primary text-on-primary', link: 'text-on-primary hover:bg-on-primary/15', on: 'bg-on-primary/20 text-on-primary' },
};

/** Website navigation bar: links, drop-downs, actions and a collapsible menu on small screens. */
export function SiteNavbar({ brand, links, active, onSelect, actions, tone = 'surface', align = 'start', sticky, label = 'Main', className }: SiteNavbarProps) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const t = TONE[tone];

  const go = (id: string) => {
    onSelect?.(id);
    setOpen(false);
  };
  const anchor = (l: { id: string; label: string; href?: string }, cls: string) => {
    const props = { className: cn('rounded-control px-3 py-2 text-sm font-medium transition-colors', active === l.id ? t.on : t.link, cls), 'aria-current': active === l.id ? ('page' as const) : undefined, onClick: () => go(l.id) };
    if (!l.href) return <button type="button" {...props}>{l.label}</button>;
    return l.href.startsWith('/') ? <Link to={l.href} {...props}>{l.label}</Link> : <a href={l.href} {...props}>{l.label}</a>;
  };
  // Drop-down items are menu buttons, so they follow the link themselves.
  const follow = (l: { id: string; href?: string }) => {
    go(l.id);
    if (l.href?.startsWith('#')) document.querySelector(l.href)?.scrollIntoView({ behavior: 'smooth' });
    else if (l.href) window.location.assign(l.href);
  };

  return (
    <header className={cn('@container z-30 border-b', t.bar, sticky && 'sticky top-0', className)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 px-4 py-2.5 @2xl:px-6">
        <div className="min-w-0">{brand}</div>
        <nav aria-label={label} className={cn('hidden flex-1 @3xl:flex', align === 'center' ? 'justify-center' : align === 'end' ? 'justify-end' : 'justify-start')}>
          <ul className="flex items-center gap-1">
            {links.map((l) => (
              <li key={l.id}>
                {l.children ? (
                  <Dropdown
                    items={l.children.map((c) => ({ id: c.id, label: c.label, icon: c.icon, onSelect: () => follow(c) }))}
                    trigger={(p) => (
                      <button type="button" {...p} className={cn('flex items-center gap-1 rounded-control px-3 py-2 text-sm font-medium transition-colors', l.children!.some((c) => c.id === active) ? t.on : t.link)}>
                        {l.label}
                        <Icon name="chevron-down" size={14} />
                      </button>
                    )}
                  />
                ) : (
                  anchor(l, 'inline-block')
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="ms-auto hidden items-center gap-2 @3xl:flex">{actions}</div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
          className={cn('ms-auto grid size-10 place-items-center rounded-control @3xl:hidden', t.link)}
        >
          <Icon name={open ? 'close' : 'menu'} size={20} />
        </button>
        <nav id={menuId} aria-label={`${label}, small screen`} hidden={!open} className="w-full pt-2 pb-1 @3xl:hidden">
          <ul className="grid gap-1">
            {links.map((l) => (
              <li key={l.id}>
                {l.children ? (
                  <>
                    <p className="px-3 pt-2 text-xs font-semibold opacity-80">{l.label}</p>
                    <ul className="grid gap-1 ps-3">
                      {l.children.map((c) => (
                        <li key={c.id}>{anchor(c, 'block w-full text-start')}</li>
                      ))}
                    </ul>
                  </>
                ) : (
                  anchor(l, 'block w-full text-start')
                )}
              </li>
            ))}
          </ul>
          {actions && <div className="mt-3 flex flex-wrap gap-2 px-3 pb-2">{actions}</div>}
        </nav>
      </div>
    </header>
  );
}
