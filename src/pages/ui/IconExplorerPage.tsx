import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { CodeBlock, copyText } from '@/components/data/CodeBlock';
import { Kbd } from '@/components/data/Display';
import { Alert, Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Range } from '@/components/forms/Choice';
import { Input, Select } from '@/components/forms/Input';
import { Drawer } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon, iconToSvg } from '@/icons/Icon';
import { ALL_ICONS, getIcon, type IconDefinition } from '@/icons/registry';
import { ICON_CATEGORIES, categoryLabel } from '@/icons/registry/categories';
import { cn } from '@/utilities/cn';

const COLORS = [
  { id: 'fg', label: 'Text', className: 'text-fg' },
  { id: 'primary', label: 'Primary', className: 'text-primary' },
  { id: 'success', label: 'Success', className: 'text-success' },
  { id: 'danger', label: 'Danger', className: 'text-danger' },
  { id: 'warning', label: 'Warning', className: 'text-warning' },
  { id: 'info', label: 'Info', className: 'text-info' },
] as const;
type ColorId = (typeof COLORS)[number]['id'];

const PAGE = 240;
const PREVIEW_SIZES = [16, 20, 24, 32, 48];

const COUNTS = ALL_ICONS.reduce<Record<string, number>>((acc, i) => ((acc[i.category] = (acc[i.category] ?? 0) + 1), acc), {});
const CATEGORY_OPTIONS = [
  { value: 'all', label: `All categories (${ALL_ICONS.length})` },
  ...ICON_CATEGORIES.filter((c) => COUNTS[c.id]).map((c) => ({ value: c.id, label: `${c.label} (${COUNTS[c.id]})` })),
];

function matches(icon: IconDefinition, q: string) {
  if (!q) return true;
  return icon.name.includes(q) || icon.category.includes(q) || (icon.tags ?? []).some((t) => t.includes(q)) || !!icon.meta?.label.toLowerCase().includes(q);
}

function jsxUsage(name: string, size: number, stroke: number, label?: string) {
  const props = [`name="${name}"`];
  if (size !== 20) props.push(`size={${size}}`);
  if (stroke !== 1.75) props.push(`strokeWidth={${stroke}}`);
  if (label) props.push(`label="${label}"`);
  return `import { Icon } from '@/icons/Icon';\n\n<Icon ${props.join(' ')} />`;
}

function download(name: string, svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${name}.svg` });
  a.click();
  URL.revokeObjectURL(url);
}

export default function IconExplorerPage() {
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') ?? '');
  const [category, setCategory] = useState(params.get('category') ?? 'all');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [size, setSize] = useState(24);
  const [stroke, setStroke] = useState(1.75);
  const [color, setColor] = useState<ColorId>('fg');
  const [limit, setLimit] = useState(PAGE);
  const selectedName = params.get('icon');
  const selected = selectedName ? getIcon(selectedName) : undefined;

  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const results = useMemo(
    () => ALL_ICONS.filter((i) => (category === 'all' || i.category === category) && matches(i, deferredQuery)),
    [category, deferredQuery],
  );
  useEffect(() => setLimit(PAGE), [category, deferredQuery]);

  // Keep search and category in the URL so a filtered view can be shared.
  useEffect(() => {
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (deferredQuery) next.set('q', deferredQuery); else next.delete('q');
        if (category !== 'all') next.set('category', category); else next.delete('category');
        return next;
      },
      { replace: true },
    );
  }, [deferredQuery, category, setParams]);

  const open = (name: string | null) =>
    setParams((p) => {
      const next = new URLSearchParams(p);
      if (name) next.set('icon', name); else next.delete('icon');
      return next;
    });

  const copy = async (text: string, what: string) => {
    if (await copyText(text)) toast.success(`${what} copied`);
    else toast.error('Copy failed. Select the code and copy it manually.');
  };

  const colorClass = COLORS.find((c) => c.id === color)!.className;
  const shown = results.slice(0, limit);

  return (
    <>
      <PageHeader
        title="Icons"
        description={`${ALL_ICONS.length.toLocaleString('en-IN')} original SVG icons on a 24 × 24 grid, drawn in currentColor. Search, preview, then copy the SVG or the React usage.`}
      />

      <div className="mb-4 grid gap-3 rounded-card border border-border bg-surface p-4 shadow-card lg:grid-cols-[minmax(0,1fr)_16rem_auto]">
        <Input
          icon="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or keyword, e.g. rupee, chart, mail…"
          aria-label="Search icons"
        />
        <Select aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)} options={CATEGORY_OPTIONS} />
        <div className="flex gap-1 rounded-control bg-surface-muted p-1" role="group" aria-label="View">
          {(['grid', 'list'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-control px-3 py-1.5 text-sm font-medium capitalize',
                view === v ? 'bg-surface text-fg shadow-card' : 'text-fg-muted hover:text-fg',
              )}
            >
              <Icon name={v === 'grid' ? 'grid' : 'list'} size={16} />
              {v}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:col-span-3">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-fg-muted">Size: {size}px</span>
            <Range value={size} onChange={setSize} min={16} max={48} step={4} showValue={false} aria-label="Icon size" />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-fg-muted">Stroke: {stroke}</span>
            <Range value={stroke} onChange={setStroke} min={1} max={2.5} step={0.25} showValue={false} aria-label="Stroke width" />
          </label>
          <div className="text-sm">
            <span className="mb-1 block font-medium text-fg-muted">Color</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Preview color">
              {COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  title={c.label}
                  aria-label={c.label}
                  aria-pressed={color === c.id}
                  onClick={() => setColor(c.id)}
                  className={cn(
                    'grid size-7 place-items-center rounded-full border-2',
                    color === c.id ? 'border-ring' : 'border-transparent',
                  )}
                >
                  <span className={cn('size-4 rounded-full bg-current', c.className)} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {category === 'religion' && (
        <Alert tone="info" title="About the religion symbols" className="mb-4">
          Traditions are listed alphabetically and the order implies no ranking. Each symbol has a label, a description,
          usage guidance and a source. Where a tradition has no single symbol, the entry says so and a neutral, labelled
          icon is provided. Om and Ik Onkar use the real Unicode characters, so their shape follows the system font.
        </Alert>
      )}
      {(category === 'india' || category === 'india-finance' || category === 'india-culture') && (
        <Alert tone="info" title="India pack" className="mb-4">
          Monochrome UI glyphs for the rupee, national symbols, public services, transport, post, culture and heritage.
          The coloured national flag and the India state and UT map silhouettes belong to the separate flags and maps
          collection.
        </Alert>
      )}

      <p className="mb-3 text-sm text-fg-muted" aria-live="polite">
        {results.length.toLocaleString('en-IN')} {results.length === 1 ? 'icon' : 'icons'}
        {category !== 'all' && <> in {categoryLabel(category)}</>}
        {deferredQuery && <> matching “{deferredQuery}”</>}
      </p>

      {results.length === 0 ? (
        <EmptyState
          icon="search"
          title="No icons found"
          description="Try a shorter keyword or another category."
          actions={<Button variant="soft" onClick={() => { setQuery(''); setCategory('all'); }}>Clear filters</Button>}
        />
      ) : view === 'grid' ? (
        <ul className={cn('grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2', colorClass)}>
          {shown.map((icon) => (
            <li key={icon.name}>
              <button
                type="button"
                onClick={() => open(icon.name)}
                title={icon.meta?.label ?? icon.name}
                className="flex h-24 w-full flex-col items-center justify-center gap-2 rounded-card border border-border bg-surface p-2 transition-colors hover:border-primary hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <Icon name={icon.name} size={size} strokeWidth={stroke} />
                <span className="w-full truncate text-center text-[11px] text-fg-muted">{icon.name}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
          {shown.map((icon) => (
            <li key={icon.name} className="flex items-center gap-4 px-4 py-2.5">
              <span className={cn('grid size-12 shrink-0 place-items-center rounded-control bg-surface-muted', colorClass)}>
                <Icon name={icon.name} size={size} strokeWidth={stroke} />
              </span>
              <button type="button" onClick={() => open(icon.name)} className="min-w-0 flex-1 text-start">
                <span className="block truncate font-medium text-fg hover:text-primary">{icon.meta?.label ?? icon.name}</span>
                <span className="block truncate text-xs text-fg-muted">
                  {icon.name} · {categoryLabel(icon.category)}
                  {icon.tags?.length ? ` · ${icon.tags.slice(0, 4).join(', ')}` : ''}
                </span>
              </button>
              <div className="flex shrink-0 gap-1">
                <Button size="sm" variant="ghost" icon="code" onClick={() => copy(iconToSvg(icon.name, size, stroke), 'SVG')} className="max-sm:hidden">SVG</Button>
                <Button size="sm" variant="ghost" icon="copy" onClick={() => copy(`<Icon name="${icon.name}" />`, 'JSX')}>JSX</Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {results.length > limit && (
        <div className="mt-6 text-center">
          <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>
            Show more ({(results.length - limit).toLocaleString('en-IN')} left)
          </Button>
        </div>
      )}

      <Drawer open={!!selected} onClose={() => open(null)} title={selected?.meta?.label ?? selected?.name} size="md">
        {selected && <IconDetail icon={selected} size={size} stroke={stroke} colorClass={colorClass} onCopy={copy} />}
      </Drawer>
    </>
  );
}

function IconDetail({
  icon,
  size,
  stroke,
  colorClass,
  onCopy,
}: {
  icon: IconDefinition;
  size: number;
  stroke: number;
  colorClass: string;
  onCopy: (text: string, what: string) => void;
}) {
  const svg = iconToSvg(icon.name, size, stroke);
  const jsx = jsxUsage(icon.name, size, stroke, icon.meta?.label);
  const pretty = svg.replace(/></g, '>\n  <').replace(/\n {2}<\/svg>/, '\n</svg>');

  return (
    <div className="space-y-5">
      <div
        className={cn(
          'grid h-44 place-items-center rounded-card border border-border bg-surface-muted bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-size-[12px_12px]',
          colorClass,
        )}
      >
        <Icon name={icon.name} size={96} strokeWidth={stroke} label={icon.meta?.label ?? icon.name} />
      </div>

      <div className={cn('flex items-end justify-between gap-2 rounded-card border border-border p-3', colorClass)}>
        {PREVIEW_SIZES.map((s) => (
          <div key={s} className="flex flex-col items-center gap-1">
            <Icon name={icon.name} size={s} strokeWidth={stroke} />
            <span className="text-[10px] text-fg-subtle">{s}</span>
          </div>
        ))}
      </div>

      <dl className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-fg-muted">Name</dt>
        <dd className="font-mono text-fg">{icon.name}</dd>
        <dt className="text-fg-muted">Category</dt>
        <dd className="text-fg">{categoryLabel(icon.category)}</dd>
        <dt className="text-fg-muted">Style</dt>
        <dd className="text-fg capitalize">{icon.style ?? 'stroke'}</dd>
      </dl>

      {icon.meta && (
        <div className="space-y-2 rounded-card bg-surface-muted p-4 text-sm">
          <p className="text-fg">{icon.meta.description}</p>
          <p className="text-fg-muted">
            <strong className="text-fg">Usage: </strong>
            {icon.meta.usage}
          </p>
          {icon.meta.source && (
            <p className="text-xs text-fg-subtle">
              <strong>Source: </strong>
              {icon.meta.source}
            </p>
          )}
        </div>
      )}

      {!!icon.tags?.length && (
        <div className="flex flex-wrap gap-1.5">
          {icon.tags.map((t) => (
            <Badge key={t} tone="secondary" size="sm">{t}</Badge>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button icon="copy" onClick={() => onCopy(svg, 'SVG')}>Copy SVG</Button>
        <Button variant="soft" icon="code" onClick={() => onCopy(jsx, 'JSX')}>Copy JSX</Button>
        <Button variant="outline" icon="download" onClick={() => download(icon.name, svg)}>Download</Button>
      </div>

      <Tabs
        variant="line"
        tabs={[
          { id: 'react', label: 'React', content: <CodeBlock code={jsx} language="tsx" /> },
          { id: 'svg', label: 'SVG', content: <CodeBlock code={pretty} language="html" maxHeight="16rem" /> },
        ]}
      />
      <p className="text-xs text-fg-subtle">
        Tip: press <Kbd>Esc</Kbd> to close. Size and stroke follow the toolbar.
      </p>
    </div>
  );
}
