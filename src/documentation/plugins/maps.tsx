import { useMemo, useState } from 'react';
import { Input } from '@/components/forms/Input';
import { useToast } from '@/components/feedback/Toast';
import { countryName, Flag, FLAG_COUNTRIES, EXTRA_FLAGS } from '@/plugins/flags/Flag';
import { IndiaMap, useMapData, WorldMap } from '@/plugins/maps/Maps';
import { projectIndia, projectWorld } from '@/plugins/maps/projections';
import type { MapRegion } from '@/plugins/maps/types';
import { cn } from '@/utilities/cn';
import { copyText } from '@/components/data/CodeBlock';
import type { ComponentDoc } from '../types';

/* ---------------- Flags ---------------- */

const CONTINENTS = ['All', 'Asia', 'Africa', 'Europe', 'North America', 'South America', 'Oceania', 'Other'];

function FlagGallery() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [cont, setCont] = useState('All');
  const [shape, setShape] = useState<'rounded' | 'circle'>('rounded');
  const list = useMemo(() => {
    const all = [
      ...FLAG_COUNTRIES.map((c) => ({ code: c.code.toLowerCase(), name: countryName(c.code), continent: c.continent ?? 'Other' })),
      ...Object.entries(EXTRA_FLAGS).map(([code, name]) => ({ code, name, continent: 'Other' })),
    ].sort((a, b) => a.name.localeCompare(b.name));
    const s = q.trim().toLowerCase();
    return all.filter((f) => (cont === 'All' || f.continent === cont || (cont === 'Other' && !CONTINENTS.includes(f.continent))) && (!s || f.name.toLowerCase().includes(s) || f.code === s));
  }, [q, cont]);
  return (
    <div className="w-full">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Input size="sm" icon="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search country or code" aria-label="Search flags" className="w-56" />
        <div className="flex flex-wrap gap-1" role="group" aria-label="Continent">
          {CONTINENTS.map((c) => (
            <button key={c} type="button" aria-pressed={cont === c} onClick={() => setCont(c)} className={cn('h-7 rounded-full px-3 text-xs font-medium', cont === c ? 'bg-primary text-on-primary' : 'bg-surface-muted text-fg-muted hover:text-fg')}>
              {c}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setShape((s) => (s === 'circle' ? 'rounded' : 'circle'))} className="ms-auto h-7 rounded-control border border-border px-3 text-xs font-medium text-fg hover:bg-surface-muted">
          {shape === 'circle' ? 'Rectangle 4:3' : 'Circle'}
        </button>
      </div>
      <p className="mb-2 text-xs text-fg-muted" aria-live="polite">
        {list.length} flags. Click one to copy its JSX.
      </p>
      <ul className="grid max-h-[26rem] grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2 overflow-y-auto pe-1">
        {list.map((f) => (
          <li key={f.code}>
            <button
              type="button"
              onClick={async () => {
                await copyText(`<Flag code="${f.code}" />`);
                toast.success(`Copied <Flag code="${f.code}" />`);
              }}
              className="flex w-full flex-col items-center gap-1.5 rounded-control border border-border p-2 text-center hover:border-primary hover:bg-surface-muted"
            >
              <Flag code={f.code} size={36} shape={shape} label="" />
              <span className="line-clamp-2 text-xs text-fg">{f.name}</span>
              <code className="text-[10px] text-fg-subtle uppercase">{f.code}</code>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FlagUses() {
  return (
    <div className="flex flex-wrap items-center gap-6 text-sm text-fg">
      <span className="inline-flex items-center gap-2">
        <Flag code="in" label="" /> India
      </span>
      <span className="inline-flex items-center gap-2">
        <Flag code="jp" shape="circle" size={22} label="" /> Japan
      </span>
      <span className="inline-flex items-center gap-2">
        <Flag code="br" size={28} shape="rect" label="" /> Brazil
      </span>
      <span className="inline-flex items-center gap-2">
        <Flag code="eu" size={22} label="" /> European Union
      </span>
      <label className="inline-flex items-center gap-2">
        Country
        <span className="relative">
          <Flag code="ae" label="" className="pointer-events-none absolute start-2 top-1/2 -translate-y-1/2" size={14} />
          <select className="h-9 rounded-control border border-border bg-surface ps-9 pe-3 text-sm" defaultValue="ae" aria-label="Country">
            <option value="ae">United Arab Emirates</option>
            <option value="sg">Singapore</option>
          </select>
        </span>
      </label>
    </div>
  );
}

/* ---------------- World map ---------------- */

const SALES: Record<string, number> = { IN: 8420000, US: 5310000, GB: 2140000, AE: 1980000, SG: 1520000, DE: 1210000, AU: 990000, CA: 870000, SA: 760000, JP: 640000, FR: 520000, NP: 410000, BD: 380000, LK: 300000, ZA: 260000, BR: 210000, KE: 150000, NZ: 120000, MY: 330000, NL: 280000 };
const inr = (v: number) => `₹${(v / 100000).toFixed(1)} lakh`;

function WorldDemo() {
  const data = useMapData('world');
  const [sel, setSel] = useState<MapRegion | null>(null);
  const cities = [
    { id: 'bom', label: 'Mumbai office', lonlat: [72.88, 19.08] },
    { id: 'lon', label: 'London office', lonlat: [-0.13, 51.51] },
    { id: 'sfo', label: 'San Francisco office', lonlat: [-122.42, 37.77] },
    { id: 'sin', label: 'Singapore office', lonlat: [103.82, 1.35] },
  ].map((c) => {
    const [x, y] = projectWorld(c.lonlat[0]!, c.lonlat[1]!);
    return { id: c.id, label: c.label, x, y, tone: 'danger' as const, size: 3.5 };
  });
  const top = Object.entries(SALES)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  return (
    <div className="grid w-full gap-4 lg:grid-cols-[1fr_14rem]">
      <WorldMap label="Sales by country" values={SALES} formatValue={inr} selected={sel ? [sel.id] : []} onSelect={(r) => setSel((s) => (s?.id === r.id ? null : r))} focus={sel?.id ?? null} markers={cities} renderTooltip={(r) => <Flag code={r.id} size={12} className="mt-1" label="" />} />
      <div className="text-sm">
        {sel ? (
          <div className="rounded-card border border-border p-3">
            <p className="flex items-center gap-2 font-semibold text-fg">
              <Flag code={sel.id} label="" /> {sel.name}
            </p>
            <p className="mt-1 text-xs text-fg-muted">
              {sel.subgroup}, {sel.group}
            </p>
            <p className="mt-2 text-lg font-semibold text-fg">{SALES[sel.id] ? inr(SALES[sel.id]!) : 'No sales yet'}</p>
            <button type="button" onClick={() => setSel(null)} className="mt-2 text-xs font-medium text-link hover:underline">
              Show the whole world
            </button>
          </div>
        ) : (
          <>
            <p className="mb-2 font-medium text-fg">Top markets</p>
            <ol className="space-y-1.5">
              {top.map(([code, v]) => (
                <li key={code}>
                  <button type="button" onClick={() => setSel(data?.regions.find((r) => r.id === code) ?? null)} className="flex w-full items-center gap-2 rounded px-1 py-0.5 text-start hover:bg-surface-muted">
                    <Flag code={code} size={14} label="" />
                    <span className="flex-1 truncate text-fg">{countryName(code)}</span>
                    <span className="text-xs text-fg-muted tabular-nums">{inr(v)}</span>
                  </button>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- India map ---------------- */

const ORDERS: Record<string, number> = {
  'IN-MH': 18420, 'IN-KA': 15210, 'IN-DL': 14980, 'IN-TN': 12100, 'IN-TG': 9800, 'IN-GJ': 9100, 'IN-UP': 8700, 'IN-WB': 7600, 'IN-KL': 6400, 'IN-RJ': 5200, 'IN-HR': 4900, 'IN-PB': 3800,
  'IN-MP': 3600, 'IN-AP': 3500, 'IN-OD': 2600, 'IN-BR': 2300, 'IN-AS': 1700, 'IN-JH': 1400, 'IN-CG': 1200, 'IN-UK': 1100, 'IN-GA': 1000, 'IN-HP': 800, 'IN-JK': 700, 'IN-CH': 650, 'IN-PY': 300, 'IN-TR': 210, 'IN-ML': 180, 'IN-MN': 150,
  'IN-SK': 120, 'IN-AR': 90, 'IN-NL': 80, 'IN-MZ': 70, 'IN-LA': 40, 'IN-DH': 60, 'IN-AN': 50,
};

function IndiaDemo() {
  const [sel, setSel] = useState<MapRegion | null>(null);
  const [labels, setLabels] = useState(true);
  const metros = [
    { id: 'del', label: 'New Delhi', lonlat: [77.21, 28.61] },
    { id: 'mum', label: 'Mumbai', lonlat: [72.88, 19.08] },
    { id: 'blr', label: 'Bengaluru', lonlat: [77.59, 12.97] },
    { id: 'kol', label: 'Kolkata', lonlat: [88.36, 22.57] },
    { id: 'che', label: 'Chennai', lonlat: [80.27, 13.08] },
    { id: 'hyd', label: 'Hyderabad', lonlat: [78.49, 17.39] },
  ].map((c) => {
    const [x, y] = projectIndia(c.lonlat[0]!, c.lonlat[1]!);
    return { id: c.id, label: `${c.label} warehouse`, x, y, tone: 'info' as const, size: 3.5 };
  });
  return (
    <div className="grid w-full gap-4 md:grid-cols-[minmax(0,26rem)_1fr]">
      <IndiaMap
        values={ORDERS}
        formatValue={(v) => `${v.toLocaleString('en-IN')} orders`}
        selected={sel ? [sel.id] : []}
        onSelect={(r) => setSel((s) => (s?.id === r.id ? null : r))}
        markers={metros}
        showLabels={labels ? (r) => (r.group === 'State' && !['IN-GA', 'IN-SK', 'IN-TR', 'IN-MZ', 'IN-MN', 'IN-NL', 'IN-ML'].includes(r.id) ? r.id.slice(3) : undefined) : false}
        renderTooltip={(r) => <p className="text-fg-subtle">{r.group}</p>}
      />
      <div className="space-y-3 text-sm">
        <label className="flex items-center gap-2 text-fg">
          <input type="checkbox" checked={labels} onChange={(e) => setLabels(e.target.checked)} className="size-4 accent-[var(--color-primary)]" /> Show state codes
        </label>
        {sel ? (
          <div className="rounded-card border border-border p-3">
            <p className="font-semibold text-fg">{sel.name}</p>
            <dl className="mt-2 grid grid-cols-[6rem_1fr] gap-y-1 text-xs">
              <dt className="text-fg-muted">Type</dt>
              <dd className="text-fg">{sel.group}</dd>
              <dt className="text-fg-muted">Capital</dt>
              <dd className="text-fg">{sel.capital}</dd>
              <dt className="text-fg-muted">ISO code</dt>
              <dd className="font-mono text-fg">{sel.id}</dd>
              <dt className="text-fg-muted">Orders</dt>
              <dd className="text-fg">{(ORDERS[sel.id] ?? 0).toLocaleString('en-IN')}</dd>
            </dl>
          </div>
        ) : (
          <p className="text-fg-muted">Click a state or union territory, or Tab to the map and use the arrow keys.</p>
        )}
      </div>
    </div>
  );
}

export const mapPluginDocs: ComponentDoc[] = [
  {
    slug: 'flags',
    name: 'Flags',
    category: 'Maps and flags',
    icon: 'flag',
    description: 'Flags for all 249 ISO 3166-1 countries and territories, plus the EU, UN, ASEAN, Arab League, the four UK nations and Kosovo. 4:3 and square versions, rounded or circle, with country names from the browser in any language.',
    importCode: "import { Flag, countryName } from '@/plugins/flags/Flag';",
    source: 'src/plugins/flags/Flag.tsx, public/flags/',
    keywords: ['flag', 'country', 'iso 3166', 'nation', 'locale'],
    examples: [
      { title: 'Usage', render: () => <FlagUses />, noHtml: true, code: `<Flag code="in" />\n<Flag code="jp" shape="circle" size={22} />\n<Flag code="eu" />\ncountryName('ae'); // "United Arab Emirates"\ncountryName('ae', 'hi-IN'); // "संयुक्त अरब अमीरात"` },
      { title: 'All flags', description: 'Search by name or code and filter by continent.', render: () => <FlagGallery />, noHtml: true, code: `FLAG_COUNTRIES.map((c) => <Flag key={c.code} code={c.code} />)` },
      {
        title: 'Detailed flags in Safari',
        description: 'Safari can draw detailed flags such as Spain, Portugal and Malta with glitches when the size is a multiple of 12 px (12, 24, 36). It is a bug in Safari’s SVG renderer that the files cannot fix; other browsers are fine. Use a nearby size such as 13 px or 20 px instead. Source: flag-icons #1551.',
        render: () => (
          <div className="flex flex-wrap items-center gap-4 text-sm text-fg">
            {(['es', 'pt', 'mt'] as const).map((c) => (
              <span key={c} className="inline-flex items-center gap-2">
                <Flag code={c} size={20} label="" /> {countryName(c)}
              </span>
            ))}
          </div>
        ),
        noHtml: true,
        code: `// Avoid 12, 24, 36 px for detailed flags in Safari\n<Flag code="es" size={20} />\n<Flag code="pt" size={13} />`,
      },
    ],
    props: [
      { name: 'code', type: 'string', description: 'ISO 3166-1 alpha-2, any case, or eu, un, asean, arab, gb-eng, gb-sct, gb-wls, gb-nir, xk.' },
      { name: 'ratio', type: "'4x3' | '1x1'", default: "'4x3'", description: 'Shape of the image file.' },
      { name: 'size', type: 'number', default: '18', description: 'Height in px.' },
      { name: 'shape', type: "'rect' | 'rounded' | 'circle'", default: "'rounded'", description: 'Corners; circle uses the square file.' },
      { name: 'label', type: 'string', description: 'Alt text. Defaults to "Flag of <country>"; pass "" when nearby text names the country.' },
    ],
    api: [
      { name: 'countryName(code, locale?)', type: 'string', description: 'Country name from Intl.DisplayNames.' },
      { name: 'flagUrl(code, ratio?)', type: 'string', description: 'URL of the SVG file.' },
      { name: 'flagEmoji(code)', type: 'string', description: 'Regional indicator emoji.' },
      { name: 'FLAG_COUNTRIES / EXTRA_FLAGS', type: 'data', description: 'Codes with ISO alpha-3, continent and subregion.' },
    ],
    a11y: ['Flags have alt text with the country name unless you mark them decorative.', 'The Canada flag includes the symmetric maple leaf fix from flag-icons (16 Dec 2026).', 'Do not use a flag alone to mean a language; show the language name too.'],
  },
  {
    slug: 'world-map',
    name: 'World map',
    category: 'Maps and flags',
    icon: 'globe',
    description: "Interactive world map of every country: choropleth colours with a legend, tooltips, selection with zoom to the country, markers by longitude and latitude, zoom and pan, keyboard navigation. India's boundaries follow the Survey of India.",
    importCode: "import { WorldMap } from '@/plugins/maps/Maps';",
    source: 'src/plugins/maps/',
    keywords: ['map', 'world', 'choropleth', 'geo', 'countries', 'vector map', 'jvectormap'],
    examples: [
      {
        title: 'Sales by country',
        description: 'Click a country (or a top market) to zoom to it. Drag to pan when zoomed, double-click to zoom in, Ctrl + wheel to zoom.',
        render: () => <WorldDemo />,
        noHtml: true,
        code: `const [x, y] = projectWorld(72.88, 19.08); // Mumbai

<WorldMap
  values={{ IN: 8420000, US: 5310000 }}
  formatValue={(v) => formatCurrency(v)}
  selected={[selectedId]}
  onSelect={(country) => setSelectedId(country.id)}
  focus={selectedId}
  markers={[{ id: 'bom', label: 'Mumbai office', x, y }]}
/>`,
      },
    ],
    props: [
      { name: 'values / formatValue / steps', type: 'Record<id, number> / fn / number', default: '— / en-IN / 5', description: 'Choropleth data, keyed by ISO alpha-2.' },
      { name: 'selected / onSelect', type: 'string[] / (region) => void', description: 'Selection.' },
      { name: 'focus', type: 'string | null', description: 'Zoom to a region; null resets.' },
      { name: 'markers', type: '{ id, x, y, label, tone?, size?, pulse?, popup? }[]', description: 'Points; use projectWorld(lon, lat). A popup opens on click or Enter.' },
      { name: 'routes', type: '{ id, label, points, tone?, dashed?, curved? }[]', description: 'Lines between points, drawn over the map. See the Maps page.' },
      { name: 'renderTooltip / legend / zoomable / showLabels', type: '…', description: 'Extra tooltip content, legend, zoom controls, labels.' },
      { name: 'exclude', type: 'string[]', default: "['AQ']", description: 'Regions to leave out (Antarctica by default).' },
    ],
    api: [
      { name: 'VectorMap', type: 'component', description: 'The engine, for your own shapes: regions + viewBox.' },
      { name: 'useMapData(name)', type: 'hook', description: "Loads 'world' or 'india' shapes (lazy chunk)." },
      { name: 'projectWorld / projectIndia', type: '(lon, lat) => [x, y]', description: 'Same projections as the shapes.' },
    ],
    a11y: ['The map is one tab stop; arrow keys move between regions in alphabetical order, typing a letter jumps, Enter selects, + and - zoom.', 'Each region announces its name and value; zoom buttons have names.', 'Show the numbers in a table too when they matter (as in the top markets list).'],
  },
  {
    slug: 'india-map',
    name: 'India map',
    category: 'Maps and flags',
    icon: 'map',
    description: 'Map of all 28 states and 8 union territories with ISO 3166-2:IN codes, capitals and Survey of India boundaries, including the whole of Jammu and Kashmir and Ladakh. Same features as the world map.',
    importCode: "import { IndiaMap } from '@/plugins/maps/Maps';",
    source: 'src/plugins/maps/data/india.ts',
    keywords: ['india', 'states', 'union territories', 'bharat', 'choropleth', 'regional'],
    examples: [
      {
        title: 'Orders by state',
        render: () => <IndiaDemo />,
        noHtml: true,
        code: `const [x, y] = projectIndia(77.21, 28.61); // New Delhi

<IndiaMap
  values={{ 'IN-MH': 18420, 'IN-KA': 15210 }}
  onSelect={(state) => open(state.id)}
  markers={[{ id: 'del', label: 'New Delhi', x, y }]}
  showLabels
/>`,
      },
    ],
    props: [{ name: 'Same as World map', type: '…', description: 'Region ids are ISO 3166-2:IN codes such as IN-MH, IN-DL, IN-LA. Regions carry name, group (State or Union territory) and capital.' }],
    a11y: ['As the world map.', 'Small states and UTs are easier to reach with the keyboard or the zoom buttons than by pointer.'],
  },
];
