import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LISTED_PAGES } from '@/configuration/pages';
import { THEMES } from '@/configuration/theme.config';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/hooks/useTheme';
import { useCanOpen } from '@/services/access';
import { useI18n } from '@/i18n';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

interface Command {
  id: string;
  group: 'Pages' | 'Theme' | 'Layout';
  label: string;
  hint?: string;
  icon: string;
  keywords?: string;
  run: () => void;
}

/** Ctrl+K palette: search pages, switch themes and change layout settings. */
export function CommandPalette() {
  const { paletteOpen, setPaletteOpen, settings, update, setCustomizerOpen } = useLayout();
  const { setTheme, setMode } = useTheme();
  const { t } = useI18n();
  const canOpen = useCanOpen();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const listId = useId();

  const commands = useMemo<Command[]>(
    () => [
      ...LISTED_PAGES.filter((p) => canOpen(p.path)).map((p) => ({
        id: `page:${p.path}`,
        group: 'Pages' as const,
        label: t(p.title),
        hint: p.category,
        icon: p.icon ?? 'file',
        keywords: `${p.description} ${p.keywords?.join(' ') ?? ''} ${p.path} ${p.title}`,
        run: () => navigate(p.path),
      })),
      ...THEMES.map((t) => ({
        id: `theme:${t.id}`,
        group: 'Theme' as const,
        label: `Use ${t.name} theme`,
        icon: 'palette',
        keywords: 'color theme switch',
        run: () => setTheme(t.id),
      })),
      { id: 'mode:light', group: 'Theme', label: 'Light mode', icon: 'sun', keywords: 'appearance', run: () => setMode('light') },
      { id: 'mode:dark', group: 'Theme', label: 'Dark mode', icon: 'moon', keywords: 'appearance night', run: () => setMode('dark') },
      { id: 'mode:system', group: 'Theme', label: 'System appearance', icon: 'monitor', keywords: 'auto os', run: () => setMode('system') },
      {
        id: 'layout:compact',
        group: 'Layout',
        label: settings.sidebarCompact ? 'Expand sidebar' : 'Compact sidebar',
        icon: 'sidebar-collapse',
        keywords: 'collapse mini',
        run: () => update({ sidebarCompact: !settings.sidebarCompact, layout: 'vertical' }),
      },
      {
        id: 'layout:kind',
        group: 'Layout',
        label: settings.layout === 'vertical' ? 'Switch to horizontal layout' : 'Switch to vertical layout',
        icon: settings.layout === 'vertical' ? 'layout-top' : 'layout-sidebar',
        keywords: 'top menu mega sidebar',
        run: () => update({ layout: settings.layout === 'vertical' ? 'horizontal' : 'vertical' }),
      },
      {
        id: 'layout:rtl',
        group: 'Layout',
        label: settings.direction === 'rtl' ? 'Switch to left-to-right' : 'Switch to right-to-left (RTL)',
        icon: 'text-direction',
        keywords: 'direction arabic hebrew',
        run: () => update({ direction: settings.direction === 'rtl' ? 'ltr' : 'rtl' }),
      },
      {
        id: 'layout:width',
        group: 'Layout',
        label: settings.width === 'boxed' ? 'Full-width layout' : 'Boxed layout',
        icon: settings.width === 'boxed' ? 'maximize' : 'minimize',
        keywords: 'container fluid',
        run: () => update({ width: settings.width === 'boxed' ? 'fluid' : 'boxed' }),
      },
      { id: 'layout:customizer', group: 'Layout', label: 'Open layout customizer', icon: 'sliders', keywords: 'settings options', run: () => setCustomizerOpen(true) },
    ],
    // `t` and `canOpen` only matter when the palette opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [paletteOpen, navigate, setTheme, setMode, settings, update, setCustomizerOpen],
  );

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return commands;
    // Matches in the label rank above matches in keywords; groups stay together.
    const scored = commands
      .map((c, i) => {
        const label = c.label.toLowerCase();
        const hay = `${label} ${c.hint ?? ''} ${c.keywords ?? ''} ${c.group}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        const score = terms.every((t) => label.includes(t)) ? (label.startsWith(terms[0]) ? 3 : 2) : 1;
        return { c, i, score };
      })
      .filter((x): x is { c: Command; i: number; score: number } => x !== null);
    const best = new Map<string, number>();
    for (const { c, score } of scored) best.set(c.group, Math.max(best.get(c.group) ?? 0, score));
    return scored
      .sort((a, b) => best.get(b.c.group)! - best.get(a.c.group)! || a.c.group.localeCompare(b.c.group) || b.score - a.score || a.i - b.i)
      .map((x) => x.c);
  }, [commands, query]);

  useEffect(() => {
    if (paletteOpen) {
      returnFocus.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      returnFocus.current?.focus?.();
    }
  }, [paletteOpen]);

  useEffect(() => setIndex(0), [query]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [index]);

  if (!paletteOpen) return null;

  const close = () => setPaletteOpen(false);
  const run = (c: Command | undefined) => {
    if (!c) return;
    close();
    c.run();
  };

  let lastGroup = '';

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]" role="presentation">
      <div className="absolute inset-0 bg-overlay backdrop-blur-[2px]" onClick={close} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-xl overflow-hidden rounded-card border border-border bg-surface-raised text-fg shadow-popover"
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            close();
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            setIndex((i) => Math.min(i + 1, results.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            run(results[index]);
          } else if (e.key === 'Tab') {
            e.preventDefault(); // keep focus inside the dialog
          }
        }}
      >
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Icon name="search" className="text-fg-subtle" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results[index] ? `${listId}-${index}` : undefined}
            aria-autocomplete="list"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, themes and layout actions…"
            className="h-14 flex-1 bg-transparent text-base text-fg placeholder:text-fg-subtle focus:outline-none"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 font-mono text-xs text-fg-subtle">Esc</kbd>
        </div>

        <ul ref={listRef} id={listId} role="listbox" aria-label="Results" className="max-h-[50vh] overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-10 text-center text-sm text-fg-muted">No results for “{query}”.</li>}
          {results.map((c, i) => {
            const header = c.group !== lastGroup;
            lastGroup = c.group;
            return (
              <li key={c.id} role="none">
                {header && <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-fg-subtle uppercase">{c.group}</p>}
                <div
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === index}
                  data-index={i}
                  onMouseMove={() => setIndex(i)}
                  onClick={() => run(c)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-control px-3 py-2 text-sm',
                    i === index ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg',
                  )}
                >
                  <Icon name={c.icon} size={18} className="shrink-0 opacity-80" />
                  <span className="flex-1 truncate">{c.label}</span>
                  {c.hint && <span className="text-xs opacity-70">{c.hint}</span>}
                  {i === index && <Icon name="arrow-right" size={15} className="rtl:rotate-180" />}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="flex items-center gap-4 border-t border-border px-4 py-2 text-xs text-fg-subtle">
          <span><kbd className="font-mono">↑↓</kbd> to move</span>
          <span><kbd className="font-mono">Enter</kbd> to select</span>
          <span><kbd className="font-mono">Ctrl K</kbd> to toggle</span>
        </div>
      </div>
    </div>
  );
}
