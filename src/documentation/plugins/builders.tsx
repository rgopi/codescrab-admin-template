import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CandlestickChart, Heatmap, Treemap } from '@/plugins/charts/MoreCharts';
import { Barcode, QrCode } from '@/plugins/codes/Codes';
import { DashboardGrid } from '@/plugins/dashboard/DashboardGrid';
import type { GridItem } from '@/plugins/dashboard/layout';
import { FilterBuilder } from '@/plugins/filters/FilterBuilder';
import { describeFilter, emptyFilter, type FilterField } from '@/plugins/filters/filter';
import { FormRenderer } from '@/plugins/formbuilder/FormRenderer';
import { parseSchema } from '@/plugins/formbuilder/schema';
import { ImportWizard } from '@/plugins/import/ImportWizard';
import type { ImportField } from '@/plugins/import/mapping';
import { OrgChart } from '@/plugins/orgchart/OrgChart';
import type { OrgNode } from '@/plugins/orgchart/tree';
import { ResourceScheduler } from '@/plugins/scheduler/ResourceScheduler';
import type { ScheduleItem } from '@/plugins/scheduler/schedule';
import { SignaturePad } from '@/plugins/signature/SignaturePad';
import { SplitPane } from '@/plugins/split/SplitPane';
import { VirtualList } from '@/plugins/virtual/VirtualList';
import type { ComponentDoc } from '../types';

const PageLink = ({ to, children }: { to: string; children: string }) => <Link to={to} className="font-medium text-link hover:underline">{children}</Link>;

const IMPORT_FIELDS: ImportField[] = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true, unique: true, aliases: ['mail'] },
];
function ImportDemo() {
  const [n, setN] = useState(0);
  return <div className="w-full"><ImportWizard fields={IMPORT_FIELDS} noun="customers" sample={[{ name: 'Gopi Ram', email: 'gopi@yourdomain.com' }]} onImport={(rows) => setN(rows.length)} />{n > 0 && <p role="status" className="mt-3 text-sm text-fg-muted">{n} rows received.</p>}</div>;
}

const FILTER_FIELDS: FilterField[] = [
  { key: 'city', label: 'City', type: 'select', options: ['Chennai', 'Pune'] },
  { key: 'amount', label: 'Amount', type: 'number' },
];
function FilterDemo() {
  const [value, setValue] = useState(emptyFilter);
  return <div className="w-full"><FilterBuilder fields={FILTER_FIELDS} value={value} onChange={setValue} /><p className="mt-3 text-sm text-fg-muted">{describeFilter(value, FILTER_FIELDS) || 'Everything'}</p></div>;
}

function GridDemo() {
  const [items, setItems] = useState<GridItem[]>([{ id: 'Sales', x: 0, y: 0, w: 4, h: 2 }, { id: 'Orders', x: 4, y: 0, w: 4, h: 2 }, { id: 'Visitors', x: 8, y: 0, w: 4, h: 2 }]);
  return <DashboardGrid className="w-full" items={items} onChange={setItems} editing stackBelow={420} rowHeight={60} itemLabel={(i) => i.id} render={(i) => <div className="grid h-full place-items-center rounded-card border border-border bg-surface text-sm font-medium text-fg">{i.id}</div>} />;
}

const SCHEMA = parseSchema({ title: 'Call me back', submitLabel: 'Send', fields: [{ type: 'text', name: 'full_name', label: 'Full name', required: true, width: 'half' }, { type: 'phone', name: 'phone', label: 'Phone', required: true, width: 'half' }] });
function FormDemo() {
  const [sent, setSent] = useState('');
  return <div className="w-full max-w-xl"><FormRenderer schema={SCHEMA} onSubmit={(v) => setSent(JSON.stringify(v))} />{sent && <code role="status" className="mt-3 block text-sm break-all text-fg-muted">{sent}</code>}</div>;
}

const ORG: OrgNode = { id: '1', name: 'Gopi Ram', title: 'Founder', children: [{ id: '2', name: 'Meera Iyer', title: 'Design', children: [{ id: '4', name: 'Sneha Kulkarni', title: 'Designer' }] }, { id: '3', name: 'Arjun Nair', title: 'Marketing' }] };

const at = (h: number) => new Date(new Date().setHours(h, 0, 0, 0));
const today = at(0);
function SchedulerDemo() {
  const [items, setItems] = useState<ScheduleItem[]>([{ id: '1', resourceId: 'a', title: 'Interview', start: at(10), end: at(12), tone: 'primary' }, { id: '2', resourceId: 'b', title: 'Client visit', start: at(13), end: at(15), tone: 'success' }]);
  return <ResourceScheduler className="w-full" resources={[{ id: 'a', name: 'Board room' }, { id: 'b', name: 'Blue room' }]} items={items} date={today} hours={[9, 17]} onItemChange={(i) => setItems((x) => x.map((y) => (y.id === i.id ? i : y)))} />;
}

const ROWS = Array.from({ length: 50_000 }, (_, i) => `Row ${(i + 1).toLocaleString('en-IN')}`);
function ListDemo() {
  const [selected, setSelected] = useState(0);
  return <VirtualList className="h-64 w-full rounded-card border border-border" items={ROWS} rowHeight={36} rowKey={(r) => r} label="Rows" selected={selected} onSelect={setSelected} render={(r) => <span className="flex h-full items-center px-3 text-sm">{r}</span>} />;
}

const HOURS = ['9 am', '11 am', '1 pm', '3 pm', '5 pm'];
const HEAT = [[4, 9, 14, 8, 6], [6, 12, 18, 11, 7], [5, 10, 21, 16, 9]];
const CANDLES = [[100, 108, 97, 105], [105, 112, 103, 110], [110, 111, 101, 103], [103, 109, 100, 108], [108, 118, 107, 116], [116, 119, 110, 112]].map(([open, high, low, close], i) => ({ label: `${i + 1} Dec`, open: open!, high: high!, low: low!, close: close! }));

const C = 'Builders and tools';
export const builderPluginDocs: ComponentDoc[] = [
  {
    slug: 'import-wizard', name: 'Import wizard', category: C, icon: 'upload',
    description: 'Reads CSV and Excel files in the browser, matches the columns, shows mistakes to fix and hands you clean rows.',
    importCode: "import { ImportWizard } from '@/plugins/import/ImportWizard';", keywords: ['csv', 'xlsx', 'excel', 'upload'], source: 'src/plugins/import/ImportWizard.tsx',
    examples: [{ title: 'Usage', description: 'Download the template, change it and drop it back.', render: () => <ImportDemo />, noHtml: true, code: `const fields = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'email', label: 'Email', type: 'email', required: true, unique: true, aliases: ['mail'] },
];

<ImportWizard fields={fields} noun="customers" onImport={(rows) => api.save(rows)} />` }],
    props: [
      { name: 'fields', type: 'ImportField[]', description: 'Columns you need: key, label, type, required, unique, options and other names people use.' },
      { name: 'onImport', type: '(rows) => void | Promise<void>', description: 'Receives the checked rows.' },
      { name: 'sample / noun', type: 'ImportRow[] / string', description: 'Example rows for the template, and the plural name of the records.' },
      { name: 'maxSize / maxRows', type: 'number / number', default: '10 MB / 20,000', description: 'Limits for one file.' },
    ],
    a11y: ['The file can be chosen with a button, and mistakes are listed as text next to their cell.'],
  },
  {
    slug: 'filter-builder', name: 'Filter builder', category: C, icon: 'filter',
    description: 'And/or rules with groups inside groups, a function that applies them, and saved views.',
    importCode: "import { FilterBuilder } from '@/plugins/filters/FilterBuilder';\nimport { emptyFilter, matchesFilter } from '@/plugins/filters/filter';", keywords: ['query', 'rules', 'views'], source: 'src/plugins/filters/FilterBuilder.tsx',
    examples: [{ title: 'Usage', render: () => <FilterDemo />, noHtml: true, code: `const [filter, setFilter] = useState(emptyFilter);
const rows = orders.filter((o) => matchesFilter(filter, o, fields));

<FilterBuilder fields={fields} value={filter} onChange={setFilter} />
<SavedViews storageKey="orders" fields={fields} value={filter} onChange={setFilter} />` }],
    props: [
      { name: 'fields', type: 'FilterField[]', description: 'key, label, type (text, number, date, select or boolean) and options.' },
      { name: 'value / onChange', type: 'FilterGroup / (group) => void', description: 'The rules. They are plain JSON, so your API can read them.' },
      { name: 'maxDepth', type: 'number', default: '3', description: 'Levels of groups inside groups.' },
    ],
    api: [{ name: 'matchesFilter(group, row, fields)', type: 'boolean', description: 'Tests one record. Unfinished rules are ignored.' }, { name: 'describeFilter(group, fields)', type: 'string', description: 'The rules as a sentence.' }],
  },
  {
    slug: 'dashboard-grid', name: 'Dashboard grid', category: C, icon: 'layout-dashboard',
    description: 'A 12-column grid of widgets that people can drag and resize. It becomes one column on phones.',
    importCode: "import { DashboardGrid } from '@/plugins/dashboard/DashboardGrid';", keywords: ['widgets', 'drag', 'resize'], source: 'src/plugins/dashboard/DashboardGrid.tsx',
    examples: [{ title: 'Drag and resize', render: () => <GridDemo />, noHtml: true, code: `const [items, setItems] = useState([{ id: 'Sales', x: 0, y: 0, w: 4, h: 2 }]);

<DashboardGrid items={items} onChange={setItems} editing itemLabel={(i) => i.id} render={(i) => <Widget id={i.id} />} />` }],
    props: [
      { name: 'items / onChange', type: 'GridItem[] / (items) => void', description: 'id, x (0 to 11), y, w and h of each widget.' },
      { name: 'render / itemLabel', type: '(item) => ReactNode / string', description: 'Content, and the name for screen readers.' },
      { name: 'editing / itemActions', type: 'boolean / (item) => ReactNode', description: 'Shows the handles, and extra buttons.' },
      { name: 'rowHeight / gap / stackBelow', type: 'number', default: '80 / 16 / 760', description: 'Sizes in pixels.' },
    ],
    a11y: ['Focus a handle and use the arrow keys to move or resize.'],
  },
  {
    slug: 'form-builder', name: 'Form builder', category: C, icon: 'list-check',
    description: 'People build a form by dragging fields. The result is JSON that FormRenderer shows and checks.',
    importCode: "import { FormBuilder } from '@/plugins/formbuilder/FormBuilder';\nimport { FormRenderer } from '@/plugins/formbuilder/FormRenderer';", keywords: ['json', 'schema', 'fields', 'survey'], source: 'src/plugins/formbuilder/FormBuilder.tsx',
    examples: [
      { title: 'Show a form from JSON', render: () => <FormDemo />, noHtml: true, code: `const schema = parseSchema(json); // drops anything it does not know

<FormRenderer schema={schema} onSubmit={(values) => api.send(values)} />` },
      { title: 'Builder', render: () => <PageLink to="/tools/form-builder">Open the form builder page</PageLink>, noHtml: true, code: '<FormBuilder value={schema} onChange={setSchema} />' },
    ],
    props: [
      { name: 'FormBuilder: value / onChange', type: 'FormSchema / (schema) => void', description: 'The form being built.' },
      { name: 'FormRenderer: schema / onSubmit', type: 'FormSchema / (values) => void', description: 'onSubmit runs when every field is valid.' },
      { name: 'FormRenderer: hideHeader', type: 'boolean', default: 'false', description: 'Leaves out the title and description.' },
    ],
  },
  {
    slug: 'qr-code', name: 'QR code and barcode', category: C, icon: 'qr-code',
    description: 'QR codes and Code 128, EAN-13 and UPC-A barcodes as sharp SVG, made in the browser.',
    importCode: "import { Barcode, QrCode } from '@/plugins/codes/Codes';", keywords: ['qr', 'ean', 'upc', 'code128', 'upi', 'label'], source: 'src/plugins/codes/Codes.tsx',
    examples: [
      { title: 'QR code', render: () => <QrCode value="https://yourdomain.com" className="size-40" />, code: '<QrCode value="https://yourdomain.com" className="size-40" />' },
      { title: 'Barcode', render: () => <Barcode value="890123456789" format="ean13" className="h-24" />, code: '<Barcode value="890123456789" format="ean13" className="h-24" />' },
    ],
    props: [
      { name: 'value', type: 'string', description: 'What the scanner reads.' },
      { name: 'QrCode: level', type: "'L' | 'M' | 'Q' | 'H'", default: "'M'", description: 'How much damage the code survives.' },
      { name: 'Barcode: format', type: "'code128' | 'ean13' | 'upca'", default: "'code128'", description: 'The check digit is added for you.' },
      { name: 'color / background', type: 'string', description: 'Keep the bars dark on a light background, also in dark mode. Scanners need it.' },
    ],
    api: [{ name: 'qrSvg(options) / barcodeSvg(options)', type: 'string', description: 'SVG file content for a download.' }],
  },
  {
    slug: 'signature-pad', name: 'Signature pad', category: C, icon: 'signature',
    description: 'Sign with a mouse, pen or finger, or type a name. Export as SVG or PNG.',
    importCode: "import { SignaturePad } from '@/plugins/signature/SignaturePad';", keywords: ['sign', 'draw', 'esign'], source: 'src/plugins/signature/SignaturePad.tsx',
    examples: [{ title: 'Usage', render: () => <div className="w-full max-w-md"><SignaturePad /></div>, noHtml: true, code: `const pad = useRef<SignatureHandle>(null);

<SignaturePad ref={pad} onChange={setSvg} />
<Button onClick={async () => save(await pad.current!.toPng())}>Save</Button>` }],
    props: [
      { name: 'onChange', type: '(svg: string) => void', description: "Called after every change; '' when it is empty." },
      { name: 'label', type: 'string', default: "'Signature'", description: 'Accessible name.' },
    ],
    api: [{ name: 'clear / toSvg / toPng', type: 'ref methods', description: 'toPng gives bytes with a transparent background.' }],
    a11y: ['People who cannot draw can type their name instead.'],
  },
  {
    slug: 'org-chart', name: 'Organization chart', category: C, icon: 'org-chart',
    description: 'A tree of people that opens and closes by branch, with search and zoom.',
    importCode: "import { OrgChart } from '@/plugins/orgchart/OrgChart';", keywords: ['tree', 'team', 'hierarchy'], source: 'src/plugins/orgchart/OrgChart.tsx',
    examples: [{ title: 'Usage', render: () => <OrgChart root={ORG} className="w-full" />, noHtml: true, code: `const root = { id: '1', name: 'Gopi Ram', title: 'Founder', children: [
  { id: '2', name: 'Meera Iyer', title: 'Design' },
] };

<OrgChart root={root} onSelect={open} search={text} />` }],
    props: [
      { name: 'root', type: 'OrgNode', description: 'id, name, title, department and children.' },
      { name: 'selected / onSelect', type: 'string / (node) => void', description: 'The chosen person.' },
      { name: 'search', type: 'string', description: 'Marks matches and opens their branches.' },
      { name: 'openLevels / zoom', type: 'number / number', default: '3 / 1', description: 'Levels open at first, and the scale.' },
    ],
    api: [{ name: 'changeManager / addPerson / removePerson', type: 'functions', description: 'Change or read the tree. See src/plugins/orgchart/tree.ts.' }],
  },
  {
    slug: 'resource-scheduler', name: 'Resource scheduler', category: C, icon: 'calendar-clock',
    description: 'Rooms, people or vehicles against hours or days. Drag to move, pull the end to resize; double bookings are refused.',
    importCode: "import { ResourceScheduler } from '@/plugins/scheduler/ResourceScheduler';", keywords: ['timeline', 'booking', 'rooms', 'calendar'], source: 'src/plugins/scheduler/ResourceScheduler.tsx',
    examples: [{ title: 'Usage', render: () => <SchedulerDemo />, noHtml: true, code: `<ResourceScheduler
  resources={[{ id: 'a', name: 'Board room' }]}
  items={items}
  date={today}
  hours={[9, 17]}
  onItemChange={(item) => save(item)}
  onConflict={() => toast.error('Already booked')}
/>` }],
    props: [
      { name: 'resources / items', type: 'Resource[] / ScheduleItem[]', description: 'Rows, and bookings with resourceId, title, start, end and tone.' },
      { name: 'date / view / days / hours', type: "Date / 'day' | 'days' / number / [number, number]", description: 'What to show.' },
      { name: 'onItemChange', type: '(item) => void', description: 'After a move or resize. Leave it out for a read-only board.' },
      { name: 'onItemClick / onSlotClick', type: 'functions', description: 'Open a booking, or make one in free time.' },
      { name: 'allowOverlap / onConflict', type: 'boolean / (item, others) => void', default: 'false', description: 'Double bookings.' },
      { name: 'stepMinutes / columnWidth', type: 'number / number', default: '30', description: 'Smallest step, and the narrowest column in pixels.' },
    ],
    a11y: ['Arrow keys move a booking, Shift with left or right changes its length and Enter opens it.'],
  },
  {
    slug: 'split-pane', name: 'Split panels', category: C, icon: 'layout-columns',
    description: 'Two panels with a divider to drag. The size can be remembered.',
    importCode: "import { SplitPane } from '@/plugins/split/SplitPane';", keywords: ['resize', 'panels', 'divider'], source: 'src/plugins/split/SplitPane.tsx',
    examples: [{ title: 'Usage', render: () => <SplitPane className="h-48 w-full rounded-card border border-border">{[<p key="a" className="p-4 text-sm">List</p>, <p key="b" className="p-4 text-sm">Details</p>]}</SplitPane>, noHtml: true, code: `<SplitPane className="h-96" storageKey="mail">
  <List />
  <Details />
</SplitPane>` }],
    props: [
      { name: 'children', type: '[ReactNode, ReactNode]', description: 'Exactly two panels.' },
      { name: 'direction', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Next to or below each other.' },
      { name: 'defaultSize / min / max', type: 'number', default: '40 / 15 / 85', description: 'Size of the first panel in percent.' },
      { name: 'storageKey / onResize', type: 'string / (size) => void', description: 'Remember or read the size.' },
    ],
    a11y: ['The divider takes focus and follows the arrow keys.'],
  },
  {
    slug: 'virtual-list', name: 'Long list', category: C, icon: 'list',
    description: 'Draws only the rows on screen, so 100,000 rows scroll smoothly.',
    importCode: "import { VirtualList } from '@/plugins/virtual/VirtualList';", keywords: ['virtual', 'scroll', 'performance'], source: 'src/plugins/virtual/VirtualList.tsx',
    examples: [{ title: '50,000 rows', render: () => <ListDemo />, noHtml: true, code: `<VirtualList
  className="h-64"
  items={rows}
  rowHeight={36}
  rowKey={(r) => r.id}
  label="Rows"
  selected={selected}
  onSelect={setSelected}
  render={(r) => <Row row={r} />}
/>` }],
    props: [
      { name: 'items / rowKey / render', type: 'T[] / function / function', description: 'The data and one row.' },
      { name: 'rowHeight', type: 'number | (index) => number', description: 'Rows may differ, but you must know their height.' },
      { name: 'selected / onSelect', type: 'number / (index) => void', description: 'The chosen row.' },
    ],
    a11y: ['Arrow keys, Home, End and the Page keys work, and screen readers hear the position in the whole list.'],
  },
  {
    slug: 'email-html', name: 'Email HTML', category: C, icon: 'mail-open',
    description: 'Turns blocks into HTML that mail programs understand, plus a plain text version.',
    importCode: "import { emailHtml, emailText } from '@/plugins/email/email';", keywords: ['newsletter', 'template', 'mail'], source: 'src/plugins/email/email.ts',
    examples: [{ title: 'Usage', render: () => <PageLink to="/workspace/email-templates">Open the email templates page</PageLink>, noHtml: true, code: `const html = emailHtml(
  { subject: 'Welcome, {{name}}', preview: 'Your account is ready.', blocks: [
    { type: 'heading', text: 'Welcome, {{name}}' },
    { type: 'button', text: 'Open my account', url: '{{link}}' },
  ] },
  { color: '#2563eb', brand: 'Your Business Name', address: '…', footer: '…' },
  { name: 'Gopi', link: 'https://yourdomain.com' },
);` }],
    props: [
      { name: 'blocks', type: 'EmailBlock[]', description: 'heading, text, button, code, rows, items, note or line.' },
      { name: 'values', type: 'Record<string, string>', description: 'Replaces {{name}}. Values are escaped, and unsafe links become #.' },
    ],
    api: [{ name: 'missingValues(template, values)', type: 'string[]', description: 'Names without a value.' }],
  },
  {
    slug: 'heatmap', name: 'Heatmap', category: 'Charts', icon: 'grid',
    description: 'A table of colours, for busy hours or activity by day.',
    importCode: "import { Heatmap } from '@/plugins/charts/MoreCharts';", keywords: ['matrix', 'activity'], source: 'src/plugins/charts/MoreCharts.tsx',
    examples: [{ title: 'Busy hours', render: () => <div className="w-full"><Heatmap title="Orders by hour" rows={['Mon', 'Tue', 'Wed']} columns={HOURS} data={HEAT} unit="orders" showValues /></div>, noHtml: true, code: `<Heatmap title="Orders by hour" rows={['Mon', 'Tue']} columns={['9 am', '11 am']} data={[[4, 9], [6, 12]]} unit="orders" showValues />` }],
    props: [
      { name: 'rows / columns / data', type: 'string[] / string[] / (number | null)[][]', description: 'One list of values for each row; null leaves a cell empty.' },
      { name: 'color / cellHeight / showValues / unit', type: '…', description: 'Darkest colour, height, numbers in the cells and the noun in the tooltip.' },
    ],
  },
  {
    slug: 'treemap', name: 'Treemap', category: 'Charts', icon: 'layout-dashboard',
    description: 'Shares of a whole as tiles, with one level of smaller tiles inside.',
    importCode: "import { Treemap } from '@/plugins/charts/MoreCharts';", keywords: ['share', 'hierarchy'], source: 'src/plugins/charts/MoreCharts.tsx',
    examples: [{ title: 'Sales by category', render: () => <div className="w-full"><Treemap title="Sales by category" height={240} data={[{ label: 'Electronics', value: 62 }, { label: 'Fashion', value: 41 }, { label: 'Home', value: 30 }, { label: 'Books', value: 9 }]} /></div>, noHtml: true, code: `<Treemap title="Sales by category" data={[{ label: 'Electronics', value: 62 }, { label: 'Fashion', value: 41 }]} />` }],
    props: [{ name: 'data', type: 'TreemapItem[]', description: 'label, value, color and children.' }, { name: 'height / format', type: 'number / (v) => string', default: '300', description: 'Size and number format.' }],
  },
  {
    slug: 'candlestick', name: 'Candlestick chart', category: 'Charts', icon: 'chart-line',
    description: 'Open, high, low and close for each day, with volume when you have it.',
    importCode: "import { CandlestickChart } from '@/plugins/charts/MoreCharts';", keywords: ['stock', 'price', 'ohlc', 'finance'], source: 'src/plugins/charts/MoreCharts.tsx',
    examples: [{ title: 'Price', render: () => <div className="w-full"><CandlestickChart title="Sample price" height={260} data={CANDLES} /></div>, noHtml: true, code: `<CandlestickChart title="Sample price" data={[{ label: '1 Dec', open: 100, high: 108, low: 97, close: 105 }]} />` }],
    props: [{ name: 'data', type: 'Candle[]', description: 'label, open, high, low, close and volume.' }, { name: 'height / format', type: 'number / (v) => string', default: '320', description: 'Size and number format.' }],
  },
];
