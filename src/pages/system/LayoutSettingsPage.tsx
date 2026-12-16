import { PageHeader } from '@/components/navigation/PageHeader';
import { LayoutOptions } from '@/components/theme/LayoutOptions';
import type { LayoutSettings } from '@/configuration/layout.config';
import { useLayout } from '@/hooks/useLayout';
import { cn } from '@/utilities/cn';

/** A schematic of a layout (the current one by default), drawn with Tailwind boxes so it follows the theme. */
export function LayoutDiagram({ settings: given, height = 'h-64' }: { settings?: LayoutSettings; height?: string }) {
  const { settings: current } = useLayout();
  const settings = given ?? current;
  const vertical = settings.layout === 'vertical';
  const bar = (c: string) => (c === 'default' ? undefined : c);
  return (
    <div
      className={cn('overflow-hidden rounded-card border border-border bg-page', settings.width === 'boxed' && 'mx-auto w-4/5')}
      dir={settings.direction}
      aria-hidden="true"
    >
      <div className={cn('flex', height)}>
        {vertical && (
          <div data-bar={bar(settings.sidebarColor)} className={cn('flex shrink-0 flex-col gap-2 bg-sidebar p-2', settings.sidebarCompact ? 'w-10' : 'w-28')}>
            <div className="h-4 rounded bg-sidebar-active-fg/80" />
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={cn('h-2.5 rounded', i === 1 ? 'bg-sidebar-active-fg/70' : 'bg-sidebar-fg-muted/40')} />
            ))}
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div data-bar={bar(settings.navbarColor)} className="flex h-8 items-center gap-2 border-b border-navbar-border bg-navbar px-2">
            {!vertical && <div className="h-3 w-10 rounded bg-primary" />}
            <div className="h-2.5 w-20 rounded bg-navbar-fg/25" />
            <div className="ms-auto size-4 rounded-full bg-navbar-fg/30" />
          </div>
          {!vertical && (
            <div data-bar={bar(settings.navbarColor)} className="flex h-6 items-center gap-2 border-b border-navbar-border bg-navbar px-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-2 w-10 rounded bg-navbar-fg/25" />
              ))}
            </div>
          )}
          <div className="grid flex-1 grid-cols-3 grid-rows-[auto_1fr_1fr] gap-2 p-3">
            <div className="col-span-3 h-3 w-1/3 rounded bg-fg/20" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded bg-surface ring-1 ring-border" />
            ))}
            <div className="col-span-2 rounded bg-surface ring-1 ring-border" />
            <div className="rounded bg-surface ring-1 ring-border" />
          </div>
          <div className="h-5 border-t border-border bg-surface" />
        </div>
      </div>
    </div>
  );
}

export default function LayoutSettingsPage() {
  return (
    <>
      <PageHeader
        title="Layout settings"
        description="Every option applies immediately and is saved in this browser. The same options are in the customizer (gear icon in the navbar)."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card lg:sticky lg:top-24" aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="font-semibold text-fg">
            Preview
          </h2>
          <LayoutDiagram />
          <p className="text-sm text-fg-muted">
            The vertical layout has a full sidebar or an icon-only compact rail with fly-out menus. The horizontal layout moves the menu
            under the navbar, with mega menus for larger sections. On phones both use a slide-in drawer.
          </p>
        </section>
        <section className="rounded-card border border-border bg-surface p-5 shadow-card" aria-label="Options">
          <LayoutOptions />
        </section>
      </div>
    </>
  );
}
