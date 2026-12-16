import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { THEMES, type ThemeId } from '@/configuration/theme.config';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { ModeToggle } from './ModeToggle';
import { ThemeSwatch } from './ThemeSwatch';

/**
 * Header theme switcher: a menu button that lists the six color themes with
 * a color preview and selected state, plus the light/dark/system toggle.
 * Keyboard: Enter/Space/ArrowDown opens, arrows move, Escape closes.
 */
export function ThemeSwitcher({ className, variant = 'surface' }: { className?: string; variant?: 'surface' | 'bar' }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const current = THEMES.find((t) => t.id === theme) ?? THEMES[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    const index = THEMES.findIndex((t) => t.id === theme);
    itemRefs.current[Math.max(index, 0)]?.focus();
    return () => document.removeEventListener('pointerdown', onPointer);
    // Focus moves to the selected item only when the menu opens.
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(i + 1) % items.length]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(i - 1 + items.length) % items.length]?.focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const choose = (id: ThemeId) => {
    setTheme(id);
    close();
  };

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          'inline-flex h-9 items-center gap-2 rounded-control px-3 text-sm font-medium transition-colors',
          variant === 'bar'
            ? 'text-navbar-fg hover:bg-navbar-hover'
            : 'border border-border bg-surface text-fg hover:bg-surface-muted',
        )}
      >
        <ThemeSwatch colors={current.swatches} size="sm" />
        <span className="hidden whitespace-nowrap xl:inline">{current.name}</span>
        <Icon name="chevron-down" size={16} className={cn('opacity-60 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Color theme"
          onKeyDown={onMenuKeyDown}
          className="absolute end-0 z-50 mt-2 w-72 origin-top-right rounded-card border border-border bg-surface-raised p-2 shadow-popover"
        >
          <p className="px-2 pt-1 pb-2 text-xs font-semibold tracking-wide text-fg-subtle uppercase">Color theme</p>
          {THEMES.map((t, i) => {
            const selected = t.id === theme;
            return (
              <button
                key={t.id}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => choose(t.id)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-control px-2 py-2 text-start text-sm transition-colors focus-visible:outline-offset-0',
                  selected ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg hover:bg-surface-muted',
                )}
              >
                <ThemeSwatch colors={t.swatches} />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{t.name}</span>
                  <span className={cn('block truncate text-xs', selected ? 'opacity-80' : 'text-fg-subtle')}>
                    {t.description}
                  </span>
                </span>
                {selected && <Icon name="check" size={16} />}
              </button>
            );
          })}
          <div className="mt-2 border-t border-border px-2 pt-3 pb-1">
            <p className="mb-2 text-xs font-semibold tracking-wide text-fg-subtle uppercase">Appearance</p>
            <ModeToggle className="w-full" />
          </div>
        </div>
      )}
    </div>
  );
}
