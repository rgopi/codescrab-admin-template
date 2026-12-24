/** Shared sections for the landing pages: page frame, hero, features, plans, questions, call to action and footer. */
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/icons/Icon';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { SiteNavbar, type SiteNavLink } from '@/components/navigation/SiteNavbar';
import { cn } from '@/utilities/cn';

/** Placeholder brand: a mark and a name. Replace with your logo. */
export function Brand({ name, icon }: { name: string; icon: string }) {
  return (
    <a href="#top" className="flex items-center gap-2 rounded-control font-bold text-fg">
      <span className="grid size-8 place-items-center rounded-control bg-primary text-on-primary"><Icon name={icon} size={18} /></span>
      {name}
    </a>
  );
}

export interface LandingFrameProps {
  brand: { name: string; icon: string };
  links: SiteNavLink[];
  actions?: ReactNode;
  footer: { title: string; links: [label: string, href: string][] }[];
  children: ReactNode;
}

/** Website shell: sticky navigation, theme controls, skip link and footer. */
export function LandingFrame({ brand, links, actions, footer, children }: LandingFrameProps) {
  return (
    <div id="top" className="flex min-h-screen flex-col bg-surface text-fg">
      <a href="#content" className="fixed start-3 top-3 z-[70] -translate-y-20 rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary focus:translate-y-0">Skip to content</a>
      <SiteNavbar brand={<Brand {...brand} />} links={links} align="center" sticky actions={<><ModeToggle showLabels={false} />{actions}</>} />
      <main id="content" className="flex-1">{children}</main>
      <footer className="border-t border-border bg-surface-muted">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Brand {...brand} />
            <p className="mt-3 text-sm text-fg-muted">Demo page with placeholder branding. Names, figures and quotes are fictional.</p>
            <div className="mt-4"><ThemeSwitcher /></div>
          </div>
          {footer.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <p className="text-sm font-semibold text-fg">{c.title}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {c.links.map(([label, href]) => (
                  <li key={label}>{href.startsWith('/') ? <Link to={href} className="text-fg-muted hover:text-link hover:underline">{label}</Link> : <a href={href} className="text-fg-muted hover:text-link hover:underline">{label}</a>}</li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="border-t border-border px-6 py-5 text-center text-sm text-fg-muted">
          © 2026 {brand.name} · <Link to="/dashboards/default" className="text-link hover:underline">Back to the admin template</Link>
        </p>
      </footer>
    </div>
  );
}

/** Page section with a heading. `id` is the target of the navigation links. */
export function LandingSection({ id, title, intro, children, tone = 'plain', center, className }: { id?: string; title?: string; intro?: string; children: ReactNode; tone?: 'plain' | 'muted' | 'primary'; center?: boolean; className?: string }) {
  return (
    <section id={id} className={cn('scroll-mt-16 px-6 py-16 sm:py-20', tone === 'muted' && 'bg-surface-muted', tone === 'primary' && 'bg-primary text-on-primary', className)}>
      <div className="mx-auto max-w-6xl">
        {title && (
          <div className={cn('mb-10 max-w-2xl', center && 'mx-auto text-center')}>
            <h2 className="text-3xl font-bold tracking-tight text-balance">{title}</h2>
            {intro && <p className={cn('mt-3 text-lg', tone === 'primary' ? 'text-on-primary' : 'text-fg-muted')}>{intro}</p>}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}

export function FeatureGrid({ items, className }: { items: { icon: string; title: string; text: string }[]; className?: string }) {
  return (
    <ul className={cn('grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {items.map((f) => (
        <li key={f.title}>
          <span className="grid size-11 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name={f.icon} size={22} /></span>
          <h3 className="mt-4 text-lg font-semibold text-fg">{f.title}</h3>
          <p className="mt-1.5 text-fg-muted">{f.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Row of short facts, such as customer numbers. */
export function FactRow({ items, className }: { items: [value: string, label: string][]; className?: string }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-8 text-center lg:grid-cols-4', className)}>
      {items.map(([v, l]) => (
        <div key={l} className="flex flex-col-reverse">
          <dt className="text-sm opacity-90">{l}</dt>
          <dd className="text-3xl font-bold sm:text-4xl">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
