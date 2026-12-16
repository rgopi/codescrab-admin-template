import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Avatar, AvatarGroup, Kbd, ListGroup, Rating, Timeline } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { Table, type Column } from '@/components/tables/Table';
import { Icon } from '@/icons/Icon';
import { formatCurrency } from '@/utilities/format';
import type { ComponentDoc } from '../types';

interface Order {
  id: string;
  customer: string;
  city: string;
  amount: number;
  status: 'Paid' | 'Pending' | 'Refunded';
  date: string;
}

const ORDERS: Order[] = [
  { id: '#1042', customer: 'Priya Nair', city: 'Kochi', amount: 18450, status: 'Paid', date: '2026-12-14' },
  { id: '#1041', customer: 'Arjun Mehta', city: 'Ahmedabad', amount: 6200, status: 'Pending', date: '2026-12-13' },
  { id: '#1040', customer: 'Fatima Sheikh', city: 'Hyderabad', amount: 42990, status: 'Paid', date: '2026-12-12' },
  { id: '#1039', customer: 'Gurpreet Singh', city: 'Amritsar', amount: 3150, status: 'Refunded', date: '2026-12-11' },
  { id: '#1038', customer: 'Meera Iyer', city: 'Chennai', amount: 12780, status: 'Paid', date: '2026-12-10' },
];

const STATUS_TONE = { Paid: 'success', Pending: 'warning', Refunded: 'secondary' } as const;

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order', sortable: true, cell: (o) => <span className="font-medium">{o.id}</span> },
  {
    key: 'customer',
    header: 'Customer',
    sortable: true,
    cell: (o) => (
      <span className="flex items-center gap-2">
        <Avatar name={o.customer} size="xs" />
        {o.customer}
      </span>
    ),
  },
  { key: 'city', header: 'City', hideBelow: 'md' },
  { key: 'date', header: 'Date', sortable: true, hideBelow: 'lg' },
  { key: 'amount', header: 'Amount', align: 'end', sortValue: (o) => o.amount, cell: (o) => formatCurrency(o.amount) },
  { key: 'status', header: 'Status', cell: (o) => <Badge tone={STATUS_TONE[o.status]} dot>{o.status}</Badge> },
];

function TableDemo({ stack }: { stack?: boolean }) {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <div className="space-y-2">
      <Table columns={columns} rows={ORDERS} rowKey={(o) => o.id} selectable selected={selected} onSelectedChange={setSelected} striped stackOnMobile={stack} />
      <p className="text-xs text-fg-muted">{selected.length ? `${selected.length} selected: ${selected.join(', ')}` : 'Click headers to sort; tick rows to select.'}</p>
    </div>
  );
}

function RatingDemo() {
  const [v, setV] = useState(3.5);
  return (
    <div className="space-y-3">
      <Rating value={v} onChange={setV} allowHalf showValue label="Your rating" />
      <Rating value={4.3} readOnly showValue size={16} />
      <Rating value={2} max={10} readOnly size={14} />
    </div>
  );
}

const team = ['Gopi Ram', 'Rahul Kumar', 'Priya Nair', 'Arjun Mehta', 'Fatima Sheikh', 'Gurpreet Singh', 'Meera Iyer'].map((name) => ({ name }));

export const dataDocs: ComponentDoc[] = [
  {
    slug: 'card',
    name: 'Card',
    category: 'Data display',
    icon: 'layout-top',
    description: 'Containers with header, actions, media and footer in four styles, plus KPI stat cards.',
    importCode: "import { Card, StatCard } from '@/components/cards/Card';",
    keywords: ['panel', 'box', 'widget', 'kpi', 'stat'],
    examples: [
      {
        title: 'Styles',
        render: () => (
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Default" subtitle="Border and soft shadow" actions={<Button iconOnly icon="dots-vertical" variant="ghost" tone="secondary" size="sm" aria-label="More" />}>
              <p className="text-sm text-fg-muted">Use cards to group related content and actions.</p>
            </Card>
            <Card title="Elevated" variant="elevated" footer={<a className="font-medium text-link" href="#card">View all</a>}>
              <p className="text-sm text-fg-muted">Stronger shadow, no border.</p>
            </Card>
            <Card title="Outline" variant="outline">
              <p className="text-sm text-fg-muted">Transparent, for nested sections.</p>
            </Card>
            <Card title="Accent and hover" accent="success" hoverable>
              <p className="text-sm text-fg-muted">A colored top edge and lift on hover.</p>
            </Card>
          </div>
        ),
        code: `<Card title="Default" subtitle="Border and soft shadow" actions={<Button iconOnly icon="dots-vertical" aria-label="More" />}>
  …
</Card>
<Card title="Elevated" variant="elevated" footer={<a href="/all">View all</a>}>…</Card>
<Card title="Outline" variant="outline">…</Card>
<Card title="Accent and hover" accent="success" hoverable>…</Card>`,
      },
      {
        title: 'Media card',
        render: () => (
          <Card
            className="max-w-xs"
            media={
              <div className="grid h-36 place-items-center bg-linear-to-br from-primary to-accent text-on-primary">
                <Icon name="image" size={40} />
              </div>
            }
            footer={
              <div className="flex justify-between">
                <span className="font-semibold text-fg">{formatCurrency(2499)}</span>
                <Button size="sm" icon="shopping-cart">Add</Button>
              </div>
            }
          >
            <p className="font-medium text-fg">Handloom cotton saree</p>
            <p className="mt-1 text-sm text-fg-muted">Pochampally ikat, 6.3 m with blouse piece.</p>
          </Card>
        ),
        code: `<Card media={<img src="/saree.jpg" alt="" />} footer={<Button size="sm">Add</Button>}>
  <p>Handloom cotton saree</p>
</Card>`,
      },
      {
        title: 'Stat cards',
        render: () => (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Revenue" value={formatCurrency(1284500)} change={12.4} icon="credit-card" />
            <StatCard label="Orders" value="3,482" change={8.1} icon="shopping-cart" tone="success" />
            <StatCard label="Refunds" value="42" change={-3.2} icon="receipt" tone="danger" />
            <StatCard label="Visitors" value="68.2K" change={-1.4} icon="users" tone="info" changeLabel="vs last week" />
          </div>
        ),
        code: `<StatCard label="Revenue" value={formatCurrency(1284500)} change={12.4} icon="credit-card" />
<StatCard label="Refunds" value="42" change={-3.2} icon="receipt" tone="danger" />`,
      },
    ],
    props: [
      { name: 'title / subtitle / actions', type: 'ReactNode', description: 'Header.' },
      { name: 'media / footer', type: 'ReactNode', description: 'Top media and footer.' },
      { name: 'variant', type: "'default' | 'outline' | 'elevated' | 'filled'", default: "'default'", description: 'Style.' },
      { name: 'flush', type: 'boolean', description: 'No body padding (tables, lists).' },
      { name: 'accent / hoverable', type: 'Tone / boolean', description: 'Top edge color and hover lift.' },
      { name: 'StatCard', type: 'label, value, change, changeLabel, icon, tone, chart', description: 'KPI card.' },
    ],
  },
  {
    slug: 'table',
    name: 'Table',
    category: 'Data display',
    icon: 'grid',
    description: 'Responsive table with sorting, row selection, striping, dense mode, sticky header, hidden columns and card layout on phones.',
    importCode: "import { Table, type Column } from '@/components/tables/Table';",
    keywords: ['grid', 'datatable', 'rows', 'sort', 'select'],
    examples: [
      {
        title: 'Sortable and selectable',
        description: 'City and date columns hide on smaller screens.',
        render: () => <TableDemo />,
        code: `const columns: Column<Order>[] = [
  { key: 'id', header: 'Order', sortable: true },
  { key: 'customer', header: 'Customer', sortable: true, cell: (o) => <><Avatar name={o.customer} size="xs" /> {o.customer}</> },
  { key: 'city', header: 'City', hideBelow: 'md' },
  { key: 'amount', header: 'Amount', align: 'end', sortValue: (o) => o.amount, cell: (o) => formatCurrency(o.amount) },
  { key: 'status', header: 'Status', cell: (o) => <Badge dot>{o.status}</Badge> },
];

<Table columns={columns} rows={orders} rowKey={(o) => o.id}
  selectable selected={selected} onSelectedChange={setSelected} striped />`,
      },
      {
        title: 'Cards on phones, dense, bordered',
        description: 'Below 640px each row becomes a card with labels. Resize the window to see it.',
        render: () => (
          <div className="space-y-4">
            <TableDemo stack />
            <Table columns={columns.slice(0, 3)} rows={ORDERS.slice(0, 3)} rowKey={(o) => o.id} dense bordered />
          </div>
        ),
        code: `<Table columns={columns} rows={orders} rowKey={(o) => o.id} stackOnMobile />
<Table columns={columns} rows={orders} rowKey={(o) => o.id} dense bordered />`,
      },
    ],
    props: [
      { name: 'columns', type: 'Column<T>[]', description: 'key, header, cell, sortable / sortValue, align, hideBelow, className.' },
      { name: 'rows / rowKey', type: 'T[] / (row) => string', description: 'Data and a stable key.' },
      { name: 'selectable / selected / onSelectedChange', type: 'boolean / string[] / fn', description: 'Checkbox selection with select-all.' },
      { name: 'striped / hover / bordered / dense', type: 'boolean', description: 'Styling.' },
      { name: 'stickyHeader', type: 'boolean', description: 'Header stays visible while scrolling (set a max height).' },
      { name: 'stackOnMobile', type: 'boolean', description: 'Rows become labelled cards below 640px.' },
      { name: 'empty / caption', type: 'ReactNode', description: 'Empty message and caption.' },
    ],
    a11y: ['Sortable headers are buttons and set aria-sort.', 'Selection checkboxes are labelled per row.'],
  },
  {
    slug: 'avatar',
    name: 'Avatar',
    category: 'Data display',
    icon: 'user',
    description: 'Pictures or initials in five sizes with presence status, and overlapping groups.',
    importCode: "import { Avatar, AvatarGroup } from '@/components/data/Display';",
    keywords: ['profile', 'user image', 'initials'],
    examples: [
      {
        title: 'Sizes, shapes and status',
        render: () => (
          <div className="space-y-4">
            <div className="flex items-end gap-3">
              {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => (
                <Avatar key={s} name="Gopi Ram" size={s} />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <Avatar name="Rahul Kumar" status="online" />
              <Avatar name="Priya Nair" status="away" />
              <Avatar name="Arjun Mehta" status="busy" shape="rounded" />
              <Avatar name="Meera Iyer" status="offline" size="lg" />
            </div>
          </div>
        ),
        code: `<Avatar name="Gopi Ram" size="lg" />
<Avatar name="Rahul Kumar" src="/avatars/rahul.jpg" status="online" />
<Avatar name="Arjun Mehta" status="busy" shape="rounded" />`,
      },
      {
        title: 'Group',
        render: () => <AvatarGroup people={team} max={4} size="md" />,
        code: `<AvatarGroup people={team} max={4} size="md" />`,
      },
    ],
    props: [
      { name: 'name', type: 'string', description: 'Used for alt text, initials and color.' },
      { name: 'src', type: 'string', description: 'Image; falls back to initials if it fails.' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'Size.' },
      { name: 'shape', type: "'circle' | 'rounded'", default: "'circle'", description: 'Shape.' },
      { name: 'status', type: "'online' | 'away' | 'busy' | 'offline'", description: 'Presence dot.' },
    ],
  },
  {
    slug: 'timeline',
    name: 'Timeline',
    category: 'Data display',
    icon: 'clock',
    description: 'Events in order, with icons or dots on a connecting line.',
    importCode: "import { Timeline } from '@/components/data/Display';",
    keywords: ['activity', 'history', 'log', 'feed'],
    examples: [
      {
        title: 'Order history',
        render: () => (
          <Timeline
            className="max-w-lg"
            events={[
              { id: '1', title: 'Order placed', time: '10:02 AM', icon: 'shopping-cart', description: '3 items, paid with UPI.' },
              { id: '2', title: 'Packed at Bengaluru warehouse', time: '1:45 PM', icon: 'package', tone: 'info' },
              { id: '3', title: 'Shipped with BlueDart', time: '6:10 PM', icon: 'truck', tone: 'warning', description: 'AWB 7720 4410 993' },
              { id: '4', title: 'Delivered', time: 'Tomorrow', icon: 'check', tone: 'success' },
            ]}
          />
        ),
        code: `<Timeline
  events={[
    { id: '1', title: 'Order placed', time: '10:02 AM', icon: 'shopping-cart', description: 'Paid with UPI.' },
    { id: '2', title: 'Shipped', time: '6:10 PM', icon: 'truck', tone: 'warning' },
    { id: '3', title: 'Delivered', time: 'Tomorrow', icon: 'check', tone: 'success' },
  ]}
/>`,
      },
    ],
    props: [{ name: 'events', type: '{ id, title, time, description?, icon?, tone? }[]', description: 'Without an icon a colored dot is shown.' }],
  },
  {
    slug: 'rating',
    name: 'Rating',
    category: 'Data display',
    icon: 'star',
    description: 'Star ratings to show (with fractions) or to choose, with half stars and keyboard support.',
    importCode: "import { Rating } from '@/components/data/Display';",
    keywords: ['stars', 'review', 'score'],
    examples: [
      {
        title: 'Input and display',
        render: () => <RatingDemo />,
        code: `<Rating value={rating} onChange={setRating} allowHalf showValue label="Your rating" />
<Rating value={4.3} readOnly showValue size={16} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'number', description: 'With onChange it becomes an input.' },
      { name: 'max', type: 'number', default: '5', description: 'Stars.' },
      { name: 'allowHalf', type: 'boolean', description: 'Half steps.' },
      { name: 'readOnly / showValue / size', type: '…', description: 'Display options.' },
    ],
    a11y: ['Interactive ratings are sliders: arrow keys change the value.'],
  },
  {
    slug: 'list-group',
    name: 'List group',
    category: 'Data display',
    icon: 'list',
    description: 'Bordered lists of items with icons, descriptions, meta text and optional click actions.',
    importCode: "import { ListGroup } from '@/components/data/Display';",
    keywords: ['list', 'menu list'],
    examples: [
      {
        title: 'Clickable',
        render: () => (
          <ListGroup
            className="max-w-md"
            items={[
              { id: 'a', title: 'Q3 GST return.pdf', description: 'Uploaded by Gopi', icon: 'file', meta: '2.4 MB', onClick: () => {}, active: true },
              { id: 'b', title: 'Vendor contracts', description: '12 files', icon: 'folder', meta: 'Yesterday', onClick: () => {} },
              { id: 'c', title: 'Team photo.jpg', description: 'Uploaded by Rahul', icon: 'image', meta: '840 KB', onClick: () => {} },
            ]}
          />
        ),
        code: `<ListGroup
  items={[
    { id: 'a', title: 'Q3 GST return.pdf', description: 'Uploaded by Gopi', icon: 'file', meta: '2.4 MB', onClick: open, active: true },
    { id: 'b', title: 'Vendor contracts', description: '12 files', icon: 'folder', meta: 'Yesterday' },
  ]}
/>`,
      },
    ],
    props: [{ name: 'items', type: '{ id, title, description?, icon?, meta?, onClick?, active? }[]', description: 'Rows.' }],
  },
  {
    slug: 'code-block',
    name: 'Code block',
    category: 'Data display',
    icon: 'code',
    description: 'Read-only code with light syntax coloring, line numbers and a copy button; plus keyboard keys.',
    importCode: "import { CodeBlock } from '@/components/data/CodeBlock';\nimport { Kbd } from '@/components/data/Display';",
    keywords: ['snippet', 'pre', 'syntax', 'copy', 'kbd'],
    examples: [
      {
        title: 'Code and keys',
        render: () => (
          <div className="space-y-4">
            <CodeBlock language="tsx" showLineNumbers code={`import { Button } from '@/components/buttons/Button';\n\nexport function Save() {\n  return <Button icon="save">Save</Button>;\n}`} />
            <p className="text-sm text-fg-muted">
              Open the command palette with <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>.
            </p>
          </div>
        ),
        code: `<CodeBlock language="tsx" showLineNumbers code={source} />
<Kbd>Ctrl</Kbd> + <Kbd>K</Kbd>`,
      },
    ],
    props: [
      { name: 'code', type: 'string', description: 'Source text.' },
      { name: 'language', type: "'tsx' | 'ts' | 'html' | 'css' | 'json' | 'bash'", default: "'tsx'", description: 'Coloring rules.' },
      { name: 'title / showLineNumbers / maxHeight', type: '…', description: 'Display options.' },
    ],
  },
];
