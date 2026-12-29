import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/components/navigation/PageHeader';
import { REPOSITORY_URL } from '@/configuration/links';
import { LISTED_PAGES } from '@/configuration/pages';
import { THEMES } from '@/configuration/theme.config';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/hooks/useTheme';
import { useI18n } from '@/i18n';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const SHORTCUTS: [keys: string, action: string][] = [
  ['Ctrl K', 'Open the command palette (pages, themes, layout actions)'],
  ['↑ ↓ Enter', 'Move through palette or menu results and open one'],
  ['Esc', 'Close menus, drawers, the palette and the customizer'],
  ['Tab', 'Move between controls; a skip link jumps to the content'],
];

const PHASES: [name: string, done: boolean][] = [
  ['Project setup, Tailwind and the six-theme token system', true],
  ['Layouts, sidebar, navbar, footer and navigation', true],
  ['Core component library and component explorer', true],
  ['1000+ original SVG icons and icon explorer', true],
  ['Plugins: date picker, calendar, data table, charts, file manager', true],
  ['15 dashboards', true],
  ['Authentication, users and account pages', true],
  ['E-commerce module', true],
  ['Blog, CMS and business modules', true],
  ['Communication, projects and additional pages', true],
  ['Page, plugin and layout explorers; documentation', true],
  ['Testing, accessibility and production build', true],
];

export default function GettingStartedPage() {
  const { settings, setPaletteOpen, setCustomizerOpen } = useLayout();
  const { theme, resolvedMode } = useTheme();
  const { t } = useI18n();
  const themeName = THEMES.find((x) => x.id === theme)?.name;
  const done = PHASES.filter(([, d]) => d).length;

  return (
    <>
      <PageHeader
        title="Welcome to CodeScrab Admin"
        description="A Tailwind CSS admin template with its own components, plugins and icons. Use this page to find your way around."
        actions={
          <>
            <a
              href={REPOSITORY_URL}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-sm font-medium text-fg hover:bg-surface-muted"
            >
              <Icon name="github" size={17} /> {t('GitHub repository')}
            </a>
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-sm font-medium text-fg hover:bg-surface-muted"
            >
              <Icon name="command" size={17} /> Command palette
            </button>
            <button
              type="button"
              onClick={() => setCustomizerOpen(true)}
              className="inline-flex items-center gap-2 rounded-control bg-primary px-3 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
            >
              <Icon name="sliders" size={17} /> Customize
            </button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="rounded-card border border-border bg-surface p-5 shadow-card" aria-labelledby="current-heading">
          <h2 id="current-heading" className="font-semibold text-fg">
            Your current setup
          </h2>
          <dl className="mt-4 divide-y divide-border text-sm">
            {[
              ['Theme', `${themeName} (${resolvedMode})`],
              ['Layout', settings.layout === 'vertical' ? 'Vertical sidebar' : 'Horizontal menu'],
              ['Sidebar', `${settings.sidebarCompact ? 'Compact' : 'Expanded'}, ${settings.sidebarFixed ? 'fixed' : 'static'}`],
              ['Navbar', settings.navbarFixed ? 'Fixed' : 'Static'],
              ['Width', settings.width === 'boxed' ? 'Boxed' : 'Full width'],
              ['Direction', settings.direction.toUpperCase()],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-fg-muted">{k}</dt>
                <dd className="text-end font-medium text-fg">{v}</dd>
              </div>
            ))}
          </dl>
          <Link to="/settings/layout" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-link hover:text-link-hover">
            Change layout settings <Icon name="arrow-right" size={15} className="rtl:rotate-180" />
          </Link>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 shadow-card" aria-labelledby="keys-heading">
          <h2 id="keys-heading" className="font-semibold text-fg">
            Keyboard shortcuts
          </h2>
          <ul className="mt-4 space-y-3">
            {SHORTCUTS.map(([keys, action]) => (
              <li key={keys} className="flex items-start gap-3 text-sm">
                <kbd className="shrink-0 rounded border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-fg">{keys}</kbd>
                <span className="text-fg-muted">{action}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-card border border-border bg-surface p-5 shadow-card" aria-labelledby="progress-heading">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="progress-heading" className="font-semibold text-fg">
              Build progress
            </h2>
            <span className="text-sm text-fg-muted">
              {done} of {PHASES.length} phases
            </span>
          </div>
          <div
            className="mt-3 h-2 rounded-full bg-surface-muted"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={PHASES.length}
            aria-valuenow={done}
            aria-label="Phases complete"
          >
            <div className="h-2 rounded-full bg-primary" style={{ width: `${(done / PHASES.length) * 100}%` }} />
          </div>
          <ol className="mt-4 grid gap-y-2">
            {PHASES.map(([name, d], i) => (
              <li key={name} className="flex items-start gap-2.5 text-sm">
                <span
                  className={cn(
                    'mt-px grid size-5 shrink-0 place-items-center rounded-full text-[0.6875rem] font-semibold',
                    d ? 'bg-success text-on-success' : 'bg-surface-muted text-fg-subtle',
                  )}
                >
                  {d ? <Icon name="check" size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className={d ? 'text-fg' : 'text-fg-muted'}>{name}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <PageSections />
    </>
  );
}

const SECTION_INFO: Record<string, { icon: string; blurb: string }> = {
  General: { icon: 'home', blurb: 'Start here.' },
  Dashboards: { icon: 'dashboard', blurb: 'Fifteen ready-made dashboards for different kinds of business.' },
  Apps: { icon: 'grid', blurb: 'Email, chat, contacts, calendar, tickets, notifications and files.' },
  Projects: { icon: 'briefcase', blurb: 'Projects, Kanban, tasks, Gantt chart, team calendar and timeline.' },
  'E-commerce': { icon: 'shopping-cart', blurb: 'Products, orders, customers, marketing, sales and the storefront.' },
  Business: { icon: 'building', blurb: 'HR, CRM, finance, inventory and invoices.' },
  'Blog and CMS': { icon: 'file-text', blurb: 'Posts, pages, media, menus and comments.' },
  Users: { icon: 'users', blurb: 'User list, profiles, roles and permissions.' },
  'My account': { icon: 'user', blurb: 'Profile, security, notifications, billing and other personal settings.' },
  Authentication: { icon: 'lock', blurb: 'Sign in, sign up, password reset, verification and lock screen.' },
  Pages: { icon: 'file', blurb: 'Search results, FAQ, pricing, sitemap, timeline, invoice and more.' },
  'Errors and status': { icon: 'alert-octagon', blurb: 'Error, maintenance and status pages.' },
  'UI Elements': { icon: 'layers', blurb: 'Component, icon, plugin, page and layout explorers.' },
  Customize: { icon: 'palette', blurb: 'Theme preview, theme builder, layout settings and documentation.' },
  Legal: { icon: 'certificate', blurb: 'The template’s licence, third-party notices and third-party updates.' },
};

const slug = (s: string) => 'pages-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** Every listed page, split into one card per category. */
function PageSections() {
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const visible = LISTED_PAGES.filter((p) => !p.path.includes(':'));
  const order = Object.keys(SECTION_INFO);
  const rank = (c: string) => (order.includes(c) ? order.indexOf(c) : order.length);
  const groups = new Map<string, typeof visible>();
  for (const p of [...visible].sort((a, b) => rank(a.category) - rank(b.category))) {
    if (t && !`${p.title} ${p.description} ${p.keywords?.join(' ') ?? ''}`.toLowerCase().includes(t)) continue;
    groups.set(p.category, [...(groups.get(p.category) ?? []), p]);
  }
  const total = [...groups.values()].reduce((n, g) => n + g.length, 0);

  return (
    <section aria-labelledby="pages-heading" className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="pages-heading" className="text-lg font-semibold text-fg">
            Available pages
          </h2>
          <p className="text-sm text-fg-muted">
            {t ? `${total} of ${visible.length} pages match` : `${visible.length} pages in ${groups.size} sections`}. The menus only list pages that are built, so every link works.
          </p>
        </div>
        <label className="relative w-full sm:w-72">
          <span className="sr-only">Filter pages</span>
          <Icon name="search" size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter pages"
            className="w-full rounded-control border border-border bg-surface py-2 ps-9 pe-3 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>
      </div>

      <nav aria-label="Page sections" className="mt-4 flex flex-wrap gap-2">
        {[...groups].map(([cat, pages]) => (
          <a
            key={cat}
            href={`#${slug(cat)}`}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(slug(cat))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-sm text-fg hover:border-primary hover:text-link"
          >
            {cat} <span className="text-xs text-fg-muted">{pages.length}</span>
          </a>
        ))}
      </nav>

      {groups.size === 0 && <p className="mt-6 text-sm text-fg-muted">No page matches “{q}”.</p>}

      <div className="mt-6 grid gap-6">
        {[...groups].map(([cat, pages]) => {
          const info = SECTION_INFO[cat] ?? { icon: 'folder', blurb: '' };
          return (
            <section
              key={cat}
              id={slug(cat)}
              aria-labelledby={`${slug(cat)}-h`}
              className="scroll-mt-24 rounded-card border border-border bg-surface shadow-card"
            >
              <header className="flex items-center gap-3 border-b border-border px-5 py-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg">
                  <Icon name={info.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 id={`${slug(cat)}-h`} className="font-semibold text-fg">
                    {cat}
                  </h3>
                  {info.blurb && <p className="text-sm text-fg-muted">{info.blurb}</p>}
                </div>
                <span className="shrink-0 rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-fg-muted">
                  {pages.length} {pages.length === 1 ? 'page' : 'pages'}
                </span>
              </header>
              <ul className="grid gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
                {pages.map((p) => (
                  <li key={p.path}>
                    <Link
                      to={p.path}
                      className="group flex h-full gap-3 rounded-control border border-border p-3 transition hover:border-primary hover:bg-primary-soft/40"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-surface-muted text-fg-muted group-hover:text-primary">
                        <Icon name={p.icon ?? 'file'} size={18} />
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium text-fg group-hover:text-link">{p.title}</span>
                        <span className="block text-sm text-fg-muted">{p.description}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </section>
  );
}
