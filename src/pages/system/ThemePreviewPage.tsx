import { useState } from 'react';
import { THEMES, type ResolvedMode, type ThemeId } from '@/configuration/theme.config';
import { useTheme } from '@/hooks/useTheme';
import { PageHeader } from '@/components/navigation/PageHeader';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { ThemeSwatch } from '@/components/theme/ThemeSwatch';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

type PreviewMode = 'match' | ResolvedMode;

const TOKEN_GROUPS: { title: string; tokens: string[] }[] = [
  {
    title: 'Brand',
    tokens: ['primary', 'primary-hover', 'primary-soft', 'primary-soft-fg', 'on-primary', 'accent', 'accent-soft', 'link', 'ring'],
  },
  {
    title: 'Status',
    tokens: ['secondary', 'success', 'danger', 'warning', 'info', 'success-soft', 'danger-soft', 'warning-soft', 'info-soft'],
  },
  {
    title: 'Surfaces and text',
    tokens: ['page', 'surface', 'surface-muted', 'surface-raised', 'border', 'border-strong', 'fg', 'fg-muted', 'fg-subtle'],
  },
  {
    title: 'Navigation and charts',
    tokens: ['sidebar', 'sidebar-active', 'navbar', 'chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-6'],
  },
];

const ACCENT_PRESETS = ['#0F766E', '#BE185D', '#4338CA', '#B91C1C', '#0369A1', '#15803D'];

export default function ThemePreviewPage() {
  const { theme, setTheme, resolvedMode, accent, setAccent, reset } = useTheme();
  const [previewMode, setPreviewMode] = useState<PreviewMode>('match');
  const panelMode: ResolvedMode = previewMode === 'match' ? resolvedMode : previewMode;

  return (
    <div className="space-y-10">
      <PageHeader
        title="Theme preview"
        description={
          <>
            Six color themes share one token contract. Every component reads tokens such as{' '}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-sm">bg-primary</code> and{' '}
            <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-sm">text-fg-muted</code>, so switching the theme
            or the appearance mode restyles everything without a reload.
          </>
        }
        className="mb-0"
      />

        {/* Theme selection */}
        <section aria-labelledby="choose-theme" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="choose-theme" className="text-lg font-semibold text-fg">
                Color theme
              </h2>
              <p className="text-sm text-fg-muted">Your choice is saved in this browser and restored on the next visit.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <ModeToggle />
              <button
                type="button"
                onClick={reset}
                className="inline-flex h-9 items-center gap-1.5 rounded-control border border-border bg-surface px-3 text-sm font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
              >
                <Icon name="reset" size={16} /> Reset
              </button>
            </div>
          </div>
          <div role="radiogroup" aria-label="Color theme" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {THEMES.map((t) => {
              const selected = t.id === theme;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(t.id)}
                  className={cn(
                    'group relative flex flex-col gap-3 rounded-card border bg-surface p-4 text-start shadow-card transition',
                    selected ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-border-strong',
                  )}
                >
                  <div className="flex items-center gap-3">
                    <ThemeSwatch colors={t.swatches} size="lg" />
                    <div className="min-w-0">
                      <p className="font-semibold text-fg">{t.name}</p>
                      <p className="font-mono text-xs text-fg-subtle">{t.swatches[0]}</p>
                    </div>
                  </div>
                  <p className="text-sm text-fg-muted">{t.description}</p>
                  {selected && (
                    <span className="absolute end-3 top-3 grid size-6 place-items-center rounded-full bg-primary text-on-primary">
                      <Icon name="check" size={14} strokeWidth={2.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Custom accent */}
          <div className="flex flex-wrap items-center gap-3 rounded-card border border-border bg-surface p-4 shadow-card">
            <Icon name="palette" className="text-primary" />
            <div className="me-auto">
              <p className="text-sm font-medium text-fg">Custom accent</p>
              <p className="text-xs text-fg-muted">
                Optional. Overrides the primary color on top of the selected theme; the six presets stay unchanged.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {ACCENT_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Use accent ${c}`}
                  aria-pressed={accent?.toLowerCase() === c.toLowerCase()}
                  onClick={() => setAccent(c)}
                  style={{ backgroundColor: c }}
                  className="size-7 rounded-full ring-offset-2 ring-offset-surface aria-pressed:ring-2 aria-pressed:ring-fg"
                />
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-fg-muted">
              <input
                type="color"
                value={accent ?? '#2563eb'}
                onChange={(e) => setAccent(e.target.value)}
                className="h-8 w-10 cursor-pointer rounded border border-border bg-surface"
              />
              Pick
            </label>
            <button
              type="button"
              onClick={() => setAccent(null)}
              disabled={!accent}
              className="h-8 rounded-control px-3 text-sm font-medium text-link hover:text-link-hover disabled:cursor-not-allowed disabled:text-fg-subtle"
            >
              Use theme color
            </button>
          </div>
        </section>

        {/* Side-by-side previews */}
        <section aria-labelledby="side-by-side" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="side-by-side" className="text-lg font-semibold text-fg">
                All six themes, side by side
              </h2>
              <p className="text-sm text-fg-muted">Each panel sets its own data-theme, so it always shows the built-in preset.</p>
            </div>
            <div role="radiogroup" aria-label="Preview mode" className="inline-flex rounded-control bg-surface-muted p-1">
              {(['match', 'light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={previewMode === m}
                  onClick={() => setPreviewMode(m)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                    previewMode === m ? 'bg-surface text-fg shadow-card' : 'text-fg-muted hover:text-fg',
                  )}
                >
                  {m === 'match' ? 'Match app' : m}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {THEMES.map((t) => (
              <ThemeSample key={t.id} themeId={t.id} name={t.name} mode={panelMode} />
            ))}
          </div>
        </section>

        {/* Tokens */}
        <section aria-labelledby="tokens" className="space-y-4">
          <div>
            <h2 id="tokens" className="text-lg font-semibold text-fg">
              Design tokens for the current theme
            </h2>
            <p className="text-sm text-fg-muted">
              Defined in <code className="font-mono">src/themes/tokens.css</code> and the theme files. Use them as Tailwind
              utilities, for example <code className="font-mono">bg-surface-muted</code>.
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {TOKEN_GROUPS.map((g) => (
              <div key={g.title} className="rounded-card border border-border bg-surface p-4 shadow-card">
                <h3 className="mb-3 text-sm font-semibold text-fg">{g.title}</h3>
                <ul className="grid grid-cols-3 gap-3 sm:grid-cols-3">
                  {g.tokens.map((token) => (
                    <li key={token} className="min-w-0">
                      <span
                        className="block h-10 rounded-lg ring-1 ring-border"
                        style={{ backgroundColor: `var(--color-${token})` }}
                      />
                      <span className="mt-1 block truncate font-mono text-xs text-fg-muted">{token}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Typography */}
        <section aria-labelledby="type" className="rounded-card border border-border bg-surface p-6 shadow-card">
          <h2 id="type" className="mb-4 text-lg font-semibold text-fg">
            Typography scale
          </h2>
          <div className="space-y-3">
            <p className="text-4xl font-bold tracking-tight text-fg">Display 36 / bold</p>
            <p className="text-2xl font-semibold tracking-tight text-fg">Heading 24 / semibold</p>
            <p className="text-lg font-semibold text-fg">Title 18 / semibold</p>
            <p className="text-base text-fg">Body 16 / regular. The quick brown fox jumps over the lazy dog.</p>
            <p className="text-sm text-fg-muted">Small 14 / muted. Secondary information and helper text.</p>
            <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">Caption 12 / overline</p>
            <p className="font-mono text-sm text-fg-muted">Mono 14 · const theme = 'ocean-blue';</p>
          </div>
        </section>
    </div>
  );
}

const SALES = [42, 68, 55, 80, 64, 92, 74];

function ThemeSample({ themeId, name, mode }: { themeId: ThemeId; name: string; mode: ResolvedMode }) {
  const [enabled, setEnabled] = useState(true);
  const max = Math.max(...SALES);
  return (
    <article
      data-theme={themeId}
      data-mode={mode}
      className="overflow-hidden rounded-card border border-border bg-page text-fg shadow-card"
    >
      <div className="flex items-center justify-between border-b border-navbar-border bg-navbar px-4 py-3">
        <h3 className="font-semibold text-navbar-fg">{name}</h3>
        <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary-soft-fg">{mode}</span>
      </div>

      <div className="space-y-4 p-4">
        {/* Navigation */}
        <nav aria-label={`${name} sample navigation`} className="space-y-1 rounded-lg bg-sidebar p-2 ring-1 ring-sidebar-border">
          <span className="flex items-center rounded-md bg-sidebar-active px-2 py-1.5 text-sm font-medium text-sidebar-active-fg">
            Dashboard
          </span>
          <span className="flex items-center rounded-md px-2 py-1.5 text-sm text-sidebar-fg hover:bg-sidebar-hover">
            Orders
          </span>
        </nav>

        {/* Buttons */}
        <div className="flex flex-wrap gap-2">
          <button type="button" className="rounded-control bg-primary px-3 py-1.5 text-sm font-medium text-on-primary hover:bg-primary-hover active:bg-primary-active">
            Primary
          </button>
          <button type="button" className="rounded-control bg-accent px-3 py-1.5 text-sm font-medium text-on-accent hover:bg-accent-hover">
            Accent
          </button>
          <button type="button" className="rounded-control border border-primary px-3 py-1.5 text-sm font-medium text-link hover:bg-primary-soft">
            Outline
          </button>
          <button type="button" className="rounded-control px-3 py-1.5 text-sm font-medium text-fg-muted hover:bg-surface-muted">
            Ghost
          </button>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['Paid', 'bg-success-soft text-success-soft-fg'],
              ['Overdue', 'bg-danger-soft text-danger-soft-fg'],
              ['Pending', 'bg-warning-soft text-warning-soft-fg'],
              ['Draft', 'bg-info-soft text-info-soft-fg'],
            ] as const
          ).map(([label, cls]) => (
            <span key={label} className={cn('rounded-full px-2 py-0.5 text-xs font-medium', cls)}>
              {label}
            </span>
          ))}
        </div>

        {/* Form controls */}
        <div className="space-y-3 rounded-lg bg-surface p-3 ring-1 ring-border">
          <label className="block text-xs font-medium text-fg-muted">
            Email
            <input
              type="email"
              placeholder="gopi@yourdomain.com"
              className="mt-1 block w-full rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:ring-2 focus:ring-ring/25 focus:outline-none"
            />
          </label>
          <div className="flex items-center justify-between text-sm">
            <span className="text-fg">Notifications</span>
            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={`Notifications (${name})`}
              onClick={() => setEnabled((v) => !v)}
              className={cn(
                'relative h-5 w-9 rounded-full transition-colors',
                enabled ? 'bg-primary' : 'bg-border-strong',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 size-4 rounded-full bg-white shadow transition-all',
                  enabled ? 'start-4.5' : 'start-0.5',
                )}
              />
            </button>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-xs text-fg-muted">
              <span>Storage</span>
              <span>68%</span>
            </div>
            <div className="h-2 rounded-full bg-surface-muted">
              <div className="h-2 w-[68%] rounded-full bg-primary" />
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="rounded-lg bg-surface p-3 ring-1 ring-border">
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-xs font-medium text-fg-muted">Weekly sales</span>
            <span className="text-sm font-semibold text-fg">₹12,480</span>
          </div>
          <svg viewBox="0 0 140 60" className="h-16 w-full" role="img" aria-label="Weekly sales bar chart">
            {SALES.map((v, i) => {
              const h = (v / max) * 52;
              return (
                <rect
                  key={i}
                  x={i * 20 + 3}
                  y={58 - h}
                  width={14}
                  height={h}
                  rx={3}
                  className={i === SALES.length - 2 ? 'fill-primary' : 'fill-primary/30'}
                />
              );
            })}
          </svg>
        </div>

        {/* Table */}
        <table className="w-full overflow-hidden rounded-lg text-start text-xs ring-1 ring-border">
          <thead className="bg-surface-muted text-fg-muted">
            <tr>
              <th className="px-2 py-1.5 text-start font-medium">Order</th>
              <th className="px-2 py-1.5 text-end font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border bg-surface">
            <tr>
              <td className="px-2 py-1.5">
                <a href="#side-by-side" className="text-link hover:text-link-hover hover:underline">
                  #INV-1042
                </a>
              </td>
              <td className="px-2 py-1.5 text-end">₹18,240</td>
            </tr>
            <tr>
              <td className="px-2 py-1.5">
                <a href="#side-by-side" className="text-link hover:text-link-hover hover:underline">
                  #INV-1043
                </a>
              </td>
              <td className="px-2 py-1.5 text-end">₹7,950</td>
            </tr>
          </tbody>
        </table>

        {/* Card */}
        <div className="flex items-center justify-between rounded-lg bg-surface p-3 shadow-card ring-1 ring-border">
          <div>
            <p className="text-xs text-fg-muted">Revenue this month</p>
            <p className="text-lg font-semibold text-fg">₹4.82L</p>
          </div>
          <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success-soft-fg">+12.4%</span>
        </div>

        {/* Alerts */}
        <div role="status" className="rounded-lg border-s-4 border-primary bg-primary-soft px-3 py-2 text-xs text-primary-soft-fg">
          Backup completed at 09:42. All systems normal.
        </div>
        <div className="rounded-lg border-s-4 border-danger bg-danger-soft px-3 py-2 text-xs text-danger-soft-fg">Payment of ₹2,499 failed. Retry from Orders.</div>

        {/* Modal */}
        <div className="relative grid place-items-center rounded-lg bg-surface-inverse/40 p-4" aria-label={`${name} sample dialog`} role="group">
          <div className="w-full max-w-56 rounded-card bg-surface-raised p-3 shadow-card ring-1 ring-border">
            <p className="text-sm font-semibold text-fg">Delete 3 products?</p>
            <p className="mt-1 text-xs text-fg-muted">This cannot be undone.</p>
            <div className="mt-3 flex justify-end gap-2">
              <span className="rounded-control px-2 py-1 text-xs font-medium text-fg-muted ring-1 ring-border">Cancel</span>
              <span className="rounded-control bg-danger px-2 py-1 text-xs font-medium text-on-danger">Delete</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
