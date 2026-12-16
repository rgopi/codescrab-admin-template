import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DEFAULT_LAYOUT, type LayoutSettings } from '@/configuration/layout.config';
import { useLayout } from '@/hooks/useLayout';
import { Icon } from '@/icons/Icon';
import { LayoutDiagram } from '../system/LayoutSettingsPage';
import { PagePreview } from './PagePreview';

interface Preset {
  id: string;
  name: string;
  description: string;
  patch: Partial<LayoutSettings>;
}
const PRESETS: Preset[] = [
  { id: 'vertical', name: 'Vertical (default)', description: 'Full sidebar with groups and nested menus, navbar on top.', patch: {} },
  { id: 'compact', name: 'Compact sidebar', description: 'Icon-only rail; sections open as fly-out menus on hover or focus.', patch: { sidebarCompact: true } },
  { id: 'dark-sidebar', name: 'Dark sidebar', description: 'A dark sidebar next to a light page, in any theme.', patch: { sidebarColor: 'dark' } },
  { id: 'brand', name: 'Brand sidebar', description: 'Sidebar in the theme’s primary color.', patch: { sidebarColor: 'brand' } },
  { id: 'brand-navbar', name: 'Brand navbar', description: 'Colored navbar with the default sidebar.', patch: { navbarColor: 'brand' } },
  { id: 'horizontal', name: 'Horizontal menu', description: 'Menu bar under the navbar with mega menus. Good for wide screens.', patch: { layout: 'horizontal' } },
  { id: 'horizontal-dark', name: 'Horizontal, dark bar', description: 'Horizontal menu on a dark navbar.', patch: { layout: 'horizontal', navbarColor: 'dark' } },
  { id: 'boxed', name: 'Boxed width', description: 'Content kept to a centered column on very wide screens.', patch: { width: 'boxed' } },
  { id: 'static', name: 'Static bars', description: 'Sidebar and navbar scroll away with the page.', patch: { sidebarFixed: false, navbarFixed: false } },
  { id: 'fixed-footer', name: 'Fixed footer', description: 'Footer stays at the bottom of the window.', patch: { footerFixed: true } },
  { id: 'rtl', name: 'Right to left', description: 'Mirrors the whole layout for Arabic, Hebrew or Urdu.', patch: { direction: 'rtl' } },
];
const OTHER = [
  { name: 'Authentication layout', description: 'Split screen with artwork, used by sign-in, sign-up and password pages.', path: '/auth/login', icon: 'log-in' },
  { name: 'Blank layout', description: 'No sidebar or navbar. Used by error, coming soon and maintenance pages.', path: '/status/maintenance', icon: 'file' },
  { name: 'Print layout', description: 'Only the .print-area element prints; everything else is hidden.', path: '/pages/invoice', icon: 'printer' },
];
const full = (patch: Partial<LayoutSettings>): LayoutSettings => ({ ...DEFAULT_LAYOUT, ...patch });
const same = (a: LayoutSettings, b: LayoutSettings) => (Object.keys(a) as (keyof LayoutSettings)[]).every((k) => a[k] === b[k]);

/** Every layout and sidebar configuration, with a sketch, one-click apply and code. */
export default function LayoutExplorerPage() {
  const { settings, update, reset } = useLayout();
  const toast = useToast();
  const [preview, setPreview] = useState<{ title: string; path: string } | null>(null);
  const changed = (Object.keys(settings) as (keyof LayoutSettings)[]).filter((k) => settings[k] !== DEFAULT_LAYOUT[k]);

  return (
    <>
      <PageHeader
        title="Layout explorer"
        description="Preview every layout and sidebar setup and switch with one click. Your choice is saved in this browser."
        breadcrumbs={[{ label: 'UI kit' }, { label: 'Layout explorer' }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="refresh" disabled={!changed.length} onClick={() => { reset(); toast.success('Layout reset to default'); }}>Reset</Button>
            <Link to="/settings/layout" className={buttonClass({})}><Icon name="sliders" size={16} /> All options</Link>
          </>
        }
      />
      <h2 className="mb-3 text-sm font-semibold text-fg-muted uppercase">App layouts</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {PRESETS.map((p) => {
          const s = full(p.patch);
          const active = same(s, settings);
          return (
            <article key={p.id} className={`flex flex-col rounded-card border bg-surface p-4 ${active ? 'border-primary ring-2 ring-primary/30' : 'border-border'}`}>
              <LayoutDiagram settings={s} height="h-36" />
              <div className="mt-4 flex items-center gap-2">
                <h3 className="font-semibold text-fg">{p.name}</h3>
                {active && <Badge size="sm" tone="primary">Current</Badge>}
              </div>
              <p className="mt-1 flex-1 text-sm text-fg-muted">{p.description}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" disabled={active} onClick={() => { update(s); toast.success(`${p.name} applied`); }}>{active ? 'Applied' : 'Apply'}</Button>
                <Button size="sm" variant="ghost" tone="secondary" onClick={() => update({ ...settings, ...p.patch })}>Add to current</Button>
              </div>
            </article>
          );
        })}
      </div>

      <h2 className="mt-10 mb-3 text-sm font-semibold text-fg-muted uppercase">Page layouts</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {OTHER.map((o) => (
          <Card key={o.name} title={o.name} subtitle={o.description} actions={<Icon name={o.icon} className="text-primary" />}>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" tone="secondary" icon="eye" onClick={() => setPreview({ title: o.name, path: o.path })}>Preview</Button>
              <Link to={o.path} className={buttonClass({ size: 'sm', variant: 'ghost' })}>Open page</Link>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card title="Make it the default" subtitle="Paste these values into DEFAULT_LAYOUT in src/configuration/layout.config.ts so every new visitor starts with this layout.">
          <CodeBlock language="ts" code={`export const DEFAULT_LAYOUT: LayoutSettings = ${JSON.stringify(settings, null, 2).replace(/"([a-zA-Z]+)":/g, '$1:').replace(/"/g, "'")};`} />
        </Card>
        <Card title="Change it from code" subtitle="Any component can read or change the layout.">
          <CodeBlock
            language="tsx"
            code={`import { useLayout } from '@/hooks/useLayout';

const { settings, update, reset } = useLayout();

update({ layout: 'horizontal', navbarColor: 'dark' });
update({ sidebarCompact: !settings.sidebarCompact });
reset(); // back to DEFAULT_LAYOUT`}
          />
        </Card>
      </div>
      <PagePreview page={preview} onClose={() => setPreview(null)} />
    </>
  );
}
