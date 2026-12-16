import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { ThemeSwatch } from '@/components/theme/ThemeSwatch';
import { DEFAULT_LAYOUT, type BarColor } from '@/configuration/layout.config';
import { THEMES, type ThemeId } from '@/configuration/theme.config';
import { useLayout } from '@/hooks/useLayout';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { ColorPicker } from '@/plugins/inputs/ColorPicker';
import {
  DEFAULT_BUILDER,
  DENSITY,
  FONTS,
  RADIUS,
  parseBuilder,
  readBuilder,
  saveBuilder,
  type BuilderSettings,
  type Density,
  type FontChoice,
  type RadiusScale,
} from '@/themes/builder-settings';
import { contrastRatio, isColorMode, isHexColor, isThemeId } from '@/themes/theme-manager';
import { cn } from '@/utilities/cn';

const BAR_COLORS: { value: BarColor; label: string }[] = [
  { value: 'default', label: 'Theme' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'brand', label: 'Brand' },
];

/** Shape of the exported file; also accepted by Import. */
interface ExportedTheme {
  $schema: 'codescrab-theme/1';
  theme: ThemeId;
  mode: string;
  accent: string | null;
  sidebarColor: BarColor;
  navbarColor: BarColor;
  radius: RadiusScale;
  font: FontChoice;
  density: Density;
}

/** Live theme builder: colours, bars, radius, font and density, with export and import as JSON. */
export default function ThemeBuilderPage() {
  const toast = useToast();
  const { theme, mode, accent, resolvedMode, setTheme, setMode, setAccent } = useTheme();
  const { settings, update } = useLayout();
  const [extra, setExtra] = useState<BuilderSettings>(readBuilder);
  const [importText, setImportText] = useState('');
  const [importError, setImportError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  // Functional update, so two quick changes in a row both stick. saveBuilder is idempotent.
  const setX = (patch: Partial<BuilderSettings>) =>
    setExtra((prev) => {
      const next = { ...prev, ...patch };
      saveBuilder(next);
      return next;
    });

  const config: ExportedTheme = {
    $schema: 'codescrab-theme/1',
    theme,
    mode,
    accent,
    sidebarColor: settings.sidebarColor,
    navbarColor: settings.navbarColor,
    ...extra,
  };
  const json = JSON.stringify(config, null, 2);

  const onPrimary = accent && (contrastRatio(accent, '#ffffff') >= contrastRatio(accent, '#111111') ? '#ffffff' : '#111111');
  const accentRatio = accent ? contrastRatio(accent, onPrimary!) : null;

  const applyConfig = (raw: string) => {
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(raw);
    } catch {
      setImportError('That is not valid JSON.');
      return;
    }
    if (!data || typeof data !== 'object' || data.$schema !== 'codescrab-theme/1') {
      setImportError('This file was not exported from the theme builder ($schema "codescrab-theme/1" is missing).');
      return;
    }
    setImportError('');
    if (isThemeId(data.theme)) setTheme(data.theme);
    if (isColorMode(data.mode)) setMode(data.mode);
    setAccent(isHexColor(data.accent) ? data.accent : null);
    const bar = (v: unknown, fallback: BarColor) => (BAR_COLORS.some((b) => b.value === v) ? (v as BarColor) : fallback);
    update({ sidebarColor: bar(data.sidebarColor, DEFAULT_LAYOUT.sidebarColor), navbarColor: bar(data.navbarColor, DEFAULT_LAYOUT.navbarColor) });
    const next = parseBuilder(data);
    setExtra(next);
    saveBuilder(next);
    setImportText('');
    toast.success('Theme imported', 'The settings are applied and saved in this browser.');
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: `codescrab-theme-${theme}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const resetAll = () => {
    setAccent(null);
    update({ sidebarColor: DEFAULT_LAYOUT.sidebarColor, navbarColor: DEFAULT_LAYOUT.navbarColor });
    setExtra(DEFAULT_BUILDER);
    saveBuilder(DEFAULT_BUILDER);
    toast.info('Builder reset', 'Accent, bar colours, radius, font and density are back to default. Theme and mode were kept.');
  };

  return (
    <>
      <PageHeader
        title="Theme builder"
        description="Change colours, sidebar and navbar, corners, font and density, and see the whole app update as you go. Changes are saved in this browser; export them as JSON to reuse."
        breadcrumbs={[{ label: 'Customize' }, { label: 'Theme builder' }]}
        actions={
          <>
            <Button variant="outline" icon="refresh" onClick={resetAll}>Reset</Button>
            <Button tone="primary" icon="download" onClick={download}>Export JSON</Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="grid min-w-0 content-start gap-6">
          <Card title="Colour theme">
            <div className="grid grid-cols-2 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={theme === t.id}
                  onClick={() => setTheme(t.id)}
                  className={cn(
                    'flex items-center gap-2 rounded-control border p-2.5 text-start text-sm transition',
                    theme === t.id ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border text-fg hover:border-border-strong',
                  )}
                >
                  <ThemeSwatch colors={t.swatches} size="sm" />
                  <span className="min-w-0 truncate font-medium">{t.name}</span>
                </button>
              ))}
            </div>
            <div className="mt-4">
              <p className="mb-2 text-sm font-medium text-fg">Mode</p>
              <ModeToggle />
            </div>
          </Card>

          <Card title="Primary colour" subtitle="Overrides the theme’s primary. Hover, soft and link shades are worked out for you.">
            <div className="grid gap-3">
              <Switch checked={!!accent} onChange={(on) => setAccent(on ? (accent ?? '#0f766e') : null)} label="Use a custom primary colour" />
              {accent && (
                <>
                  <ColorPicker value={accent} onChange={(v) => isHexColor(v) && setAccent(v.toLowerCase())} alpha={false} allowFormatChange={false} aria-label="Primary colour" />
                  <p className={cn('flex items-center gap-1.5 text-sm', accentRatio! >= 4.5 ? 'text-success' : 'text-warning-soft-fg')}>
                    <Icon name={accentRatio! >= 4.5 ? 'check-circle' : 'alert-triangle'} size={16} />
                    Button text contrast {accentRatio!.toFixed(2)}:1 {accentRatio! >= 4.5 ? '(passes WCAG AA)' : '(below 4.5:1; pick a darker or lighter shade)'}
                  </p>
                </>
              )}
            </div>
          </Card>

          <Card title="Sidebar and navbar">
            <div className="grid gap-4">
              <div>
                <p className="mb-2 text-sm font-medium text-fg">Sidebar</p>
                <SegmentedControl label="Sidebar colour" value={settings.sidebarColor} onChange={(v) => update({ sidebarColor: v })} options={BAR_COLORS} />
              </div>
              <div>
                <p className="mb-2 text-sm font-medium text-fg">Navbar</p>
                <SegmentedControl label="Navbar colour" value={settings.navbarColor} onChange={(v) => update({ navbarColor: v })} options={BAR_COLORS} />
              </div>
              <Link to="/settings/layout" className="text-sm font-medium text-link hover:underline">More layout settings</Link>
            </div>
          </Card>

          <Card title="Shape and type">
            <div className="grid gap-4">
              <div>
                <p className="mb-2 text-sm font-medium text-fg">Corners</p>
                <SegmentedControl label="Corner radius" value={extra.radius} onChange={(v) => setX({ radius: v })} options={(Object.keys(RADIUS) as RadiusScale[]).map((k) => ({ value: k, label: RADIUS[k].label }))} />
              </div>
              <Field label="Font">
                <Select value={extra.font} onChange={(e) => setX({ font: e.target.value as FontChoice })}>
                  {(Object.keys(FONTS) as FontChoice[]).map((k) => <option key={k} value={k}>{FONTS[k].label}</option>)}
                </Select>
              </Field>
              <div>
                <p className="mb-2 text-sm font-medium text-fg">Density</p>
                <SegmentedControl label="Density" value={extra.density} onChange={(v) => setX({ density: v })} options={(Object.keys(DENSITY) as Density[]).map((k) => ({ value: k, label: DENSITY[k].label }))} />
                <p className="mt-1.5 text-xs text-fg-muted">Scales text and spacing across the app.</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="grid min-w-0 content-start gap-6">
          <Card title="Live preview" subtitle={`${THEMES.find((t) => t.id === theme)?.name}, ${resolvedMode} mode`}>
            <div className="grid gap-5">
              <div className="flex flex-wrap gap-2">
                <Button tone="primary" icon="plus">Primary</Button>
                <Button tone="secondary">Secondary</Button>
                <Button variant="outline" tone="primary">Outline</Button>
                <Button variant="soft" tone="primary">Soft</Button>
                <Button tone="success">Success</Button>
                <Button tone="danger" icon="trash">Delete</Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge tone="primary">Primary</Badge>
                <Badge tone="success">Paid</Badge>
                <Badge tone="warning">Pending</Badge>
                <Badge tone="danger">Overdue</Badge>
                <Badge tone="info" variant="solid">New</Badge>
              </div>
              <Alert tone="info" title="Order #1042 shipped">It should reach Chennai by Friday.</Alert>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Customer"><Input defaultValue="Gopi Ram" icon="user" /></Field>
                <Field label="Status">
                  <Select defaultValue="Processing"><option>Processing</option><option>Shipped</option></Select>
                </Field>
              </div>
              <Checkbox label="Email the customer" defaultChecked />
              <div className="overflow-x-auto rounded-card border border-border">
                <table className="w-full min-w-[28rem] text-sm">
                  <thead className="bg-surface-muted text-start text-fg-muted">
                    <tr><th className="px-3 py-2 text-start font-medium">Invoice</th><th className="px-3 py-2 text-start font-medium">Customer</th><th className="px-3 py-2 text-end font-medium">Amount</th><th className="px-3 py-2 text-start font-medium">Status</th></tr>
                  </thead>
                  <tbody className="divide-y divide-border text-fg">
                    {[['INV-1042', 'Meera Iyer', '₹12,400', 'success', 'Paid'], ['INV-1043', 'Arjun Nair', '₹8,250', 'warning', 'Pending'], ['INV-1044', 'Priya Das', '₹3,990', 'danger', 'Overdue']].map(([id, who, amt, tone, label]) => (
                      <tr key={id}>
                        <td className="px-3 py-2 font-medium text-link">{id}</td>
                        <td className="px-3 py-2">{who}</td>
                        <td className="px-3 py-2 text-end tabular-nums">{amt}</td>
                        <td className="px-3 py-2"><Badge size="sm" tone={tone as 'success' | 'warning' | 'danger'}>{label}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>

          <Card title="Export and import" subtitle="Keep a theme as JSON and load it in another browser or project.">
            <CodeBlock language="json" code={json} />
            <div className="mt-4 grid gap-2">
              <Field label="Import" hint="Paste an exported JSON file, or choose one." error={importError || undefined}>
                <Textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  rows={4}
                  placeholder='{ "$schema": "codescrab-theme/1", … }'
                  className="font-mono text-xs"
                />
              </Field>
              <div className="flex flex-wrap gap-2">
                <Button tone="primary" icon="upload" disabled={!importText.trim()} onClick={() => applyConfig(importText)}>Apply</Button>
                <Button variant="outline" icon="file" onClick={() => fileRef.current?.click()}>Choose file</Button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (!f) return;
                    if (f.size > 20_000) return setImportError('That file is too large to be a theme export.');
                    applyConfig(await f.text());
                  }}
                />
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
