import { useId, useState, type ReactNode } from 'react';
import { BAR_COLORS, type BarColor, type LayoutSettings } from '@/configuration/layout.config';
import { THEMES } from '@/configuration/theme.config';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { ModeToggle } from './ModeToggle';
import { ThemeSwatch } from './ThemeSwatch';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="mb-2.5 text-xs font-semibold tracking-wide text-fg-subtle uppercase">{title}</legend>
      {children}
    </fieldset>
  );
}

function Switch({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-sm font-medium text-fg">{label}</span>
        {description && <span className="block text-xs text-fg-muted">{description}</span>}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn('relative h-5 w-9 shrink-0 rounded-full transition-colors', checked ? 'bg-primary' : 'bg-border-strong')}
      >
        <span className={cn('absolute top-0.5 size-4 rounded-full bg-white shadow transition-all', checked ? 'start-4.5' : 'start-0.5')} />
      </button>
    </div>
  );
}

/** Small picture of the bar colors, drawn with tokens inside a data-bar scope. */
function BarSample({ color }: { color: BarColor }) {
  return (
    <span data-bar={color === 'default' ? undefined : color} className="block h-8 w-full rounded-md bg-sidebar ring-1 ring-border">
      <span className="flex h-full items-center gap-1 px-1.5">
        <span className="h-1.5 w-3 rounded-full bg-sidebar-active-fg" />
        <span className="h-1.5 flex-1 rounded-full bg-sidebar-fg-muted/50" />
      </span>
    </span>
  );
}

function BarColorPicker({ label, value, onChange }: { label: string; value: BarColor; onChange: (c: BarColor) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-4 gap-2">
      {BAR_COLORS.map((c) => (
        <button
          key={c.id}
          type="button"
          role="radio"
          aria-checked={value === c.id}
          onClick={() => onChange(c.id)}
          className={cn(
            'rounded-control border p-1.5 text-center text-[0.6875rem] font-medium transition',
            value === c.id ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border text-fg-muted hover:border-border-strong',
          )}
        >
          <BarSample color={c.id} />
          <span className="mt-1 block truncate">{c.id === 'default' ? 'Theme' : c.label}</span>
        </button>
      ))}
    </div>
  );
}

function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string; icon: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            'flex items-center gap-2 rounded-control border px-3 py-2 text-sm font-medium transition',
            value === o.id ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border text-fg hover:border-border-strong',
          )}
        >
          <Icon name={o.icon} size={18} />
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Every theme and layout option in one form: used by the customizer drawer and the settings page. */
export function LayoutOptions({ className }: { className?: string }) {
  const { settings, update, reset } = useLayout();
  const { theme, setTheme, mode, accent, reset: resetTheme } = useTheme();
  const [copied, setCopied] = useState(false);
  const set = <K extends keyof LayoutSettings>(key: K) => (value: LayoutSettings[K]) => update({ [key]: value });

  const exportJson = async () => {
    const json = JSON.stringify({ theme, mode, accent, layout: settings }, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('Copy the configuration:', json);
    }
  };

  return (
    <div className={cn('space-y-7', className)}>
      <Section title="Color theme">
        <div role="radiogroup" aria-label="Color theme" className="grid grid-cols-2 gap-2">
          {THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={theme === t.id}
              onClick={() => setTheme(t.id)}
              className={cn(
                'flex items-center gap-2 rounded-control border p-2 text-start text-sm font-medium transition',
                theme === t.id ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border text-fg hover:border-border-strong',
              )}
            >
              <ThemeSwatch colors={t.swatches} size="sm" />
              <span className="truncate">{t.name}</span>
            </button>
          ))}
        </div>
        <ModeToggle className="w-full" />
      </Section>

      <Section title="Layout">
        <Choice
          label="Layout"
          value={settings.layout}
          onChange={set('layout')}
          options={[
            { id: 'vertical', label: 'Vertical', icon: 'layout-sidebar' },
            { id: 'horizontal', label: 'Horizontal', icon: 'layout-top' },
          ]}
        />
        <Choice
          label="Content width"
          value={settings.width}
          onChange={set('width')}
          options={[
            { id: 'fluid', label: 'Full width', icon: 'maximize' },
            { id: 'boxed', label: 'Boxed', icon: 'minimize' },
          ]}
        />
        <Choice
          label="Direction"
          value={settings.direction}
          onChange={set('direction')}
          options={[
            { id: 'ltr', label: 'Left to right', icon: 'text-direction' },
            { id: 'rtl', label: 'Right to left', icon: 'text-direction' },
          ]}
        />
      </Section>

      <Section title="Sidebar">
        <BarColorPicker label="Sidebar color" value={settings.sidebarColor} onChange={set('sidebarColor')} />
        <Switch
          label="Compact sidebar"
          description="Icons only, with fly-out menus (vertical layout)."
          checked={settings.sidebarCompact}
          onChange={set('sidebarCompact')}
        />
        <Switch
          label="Fixed sidebar"
          description="Stays in view and scrolls on its own."
          checked={settings.sidebarFixed}
          onChange={set('sidebarFixed')}
        />
      </Section>

      <Section title="Navbar and footer">
        <BarColorPicker label="Navbar color" value={settings.navbarColor} onChange={set('navbarColor')} />
        <Switch label="Fixed navbar" description="Sticks to the top while scrolling." checked={settings.navbarFixed} onChange={set('navbarFixed')} />
        <Switch label="Fixed footer" description="Sticks to the bottom of the window." checked={settings.footerFixed} onChange={set('footerFixed')} />
      </Section>

      <div className="flex flex-wrap gap-2 border-t border-border pt-5">
        <button
          type="button"
          onClick={exportJson}
          className="inline-flex items-center gap-2 rounded-control bg-primary px-3 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          {copied ? 'Copied' : 'Copy settings JSON'}
        </button>
        <button
          type="button"
          onClick={() => {
            reset();
            resetTheme();
          }}
          className="inline-flex items-center gap-2 rounded-control border border-border px-3 py-2 text-sm font-medium text-fg hover:bg-surface-muted"
        >
          <Icon name="reset" size={16} />
          Reset to defaults
        </button>
      </div>
    </div>
  );
}
