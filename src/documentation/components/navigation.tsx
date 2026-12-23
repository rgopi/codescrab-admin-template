import { useState } from 'react';
import { Breadcrumbs } from '@/components/navigation/PageHeader';
import { Accordion } from '@/components/navigation/Accordion';
import { pageCount, Pagination, PaginationBar } from '@/components/navigation/Pagination';
import recordsJson from '@/services/mockApi/data/records.json';
import { Stepper } from '@/components/navigation/Stepper';
import { Tabs, type TabItem } from '@/components/navigation/Tabs';
import { Button } from '@/components/buttons/Button';
import type { ComponentDoc } from '../types';

const tabs: TabItem[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', content: <p className="text-sm text-fg-muted">Revenue grew 18% this quarter, led by the South region.</p> },
  { id: 'orders', label: 'Orders', icon: 'shopping-cart', badge: 24, content: <p className="text-sm text-fg-muted">24 orders are waiting to be packed.</p> },
  { id: 'reports', label: 'Reports', icon: 'chart-bar', content: <p className="text-sm text-fg-muted">Download GST and sales reports as CSV.</p> },
  { id: 'locked', label: 'Audit', icon: 'lock', disabled: true, content: null },
];

const faq = [
  { id: 'a', title: 'How do I change the theme?', content: 'Use the palette button in the header, the customizer (gear icon) or the Theme preview page. The choice is saved in this browser.' },
  { id: 'b', title: 'Does it support right-to-left languages?', content: 'Yes. Every component uses logical properties, so switching direction mirrors the layout.' },
  { id: 'c', title: 'Can I remove pages I do not need?', content: 'Delete the page entry from src/configuration/pages.ts and its menu item disappears too.' },
];

const steps = [
  { id: 'cart', title: 'Cart', description: '3 items' },
  { id: 'address', title: 'Address', description: 'Delivery' },
  { id: 'payment', title: 'Payment', description: 'UPI or card' },
  { id: 'done', title: 'Confirmation' },
];

function TabsDemo({ variant }: { variant: 'line' | 'pills' | 'enclosed' | 'segmented' }) {
  return <Tabs tabs={tabs} variant={variant} />;
}

function PaginationDemo() {
  const [page, setPage] = useState(6);
  const [p2, setP2] = useState(1);
  return (
    <div className="space-y-5">
      <Pagination page={page} total={20} onChange={setPage} />
      <Pagination page={page} total={20} onChange={setPage} variant="rounded" size="sm" showEdges />
      <Pagination page={p2} total={8} onChange={setP2} variant="simple" />
    </div>
  );
}

const PEOPLE = (recordsJson as { id: number; name: string; city: string }[]).slice(0, 87);

function PaginationSizes() {
  const [page, setPage] = useState(3);
  return (
    <div className="w-full space-y-5">
      {(['sm', 'md', 'lg'] as const).map((s) => <Pagination key={s} label={`Size ${s}`} page={page} total={8} onChange={setPage} size={s} variant="outline" />)}
    </div>
  );
}

function PaginationAlign() {
  const [page, setPage] = useState(1);
  return (
    <div className="w-full space-y-5">
      {(['start', 'center', 'end'] as const).map((a) => <Pagination key={a} label={`Aligned to ${a}`} page={page} total={5} onChange={setPage} align={a} />)}
      <Pagination label="Compact" page={page} total={5} onChange={setPage} variant="compact" align="center" />
    </div>
  );
}

function PaginationData() {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(5);
  const current = Math.min(page, pageCount(PEOPLE.length, size));
  return (
    <div className="w-full">
      <ul className="mb-4 divide-y divide-border rounded-card border border-border">
        {PEOPLE.slice((current - 1) * size, current * size).map((p) => (
          <li key={p.id} className="flex justify-between px-4 py-2.5 text-sm"><span className="text-fg">{p.name}</span><span className="text-fg-muted">{p.city}</span></li>
        ))}
      </ul>
      <PaginationBar label="People" records={PEOPLE.length} page={current} onChange={setPage} pageSize={size} pageSizes={[5, 10, 20]} onPageSizeChange={(n) => { setSize(n); setPage(1); }} responsive />
    </div>
  );
}

function StepperDemo() {
  const [current, setCurrent] = useState(1);
  return (
    <div className="space-y-8">
      <Stepper steps={steps} current={current} onStepClick={setCurrent} />
      <div className="flex gap-2">
        <Button size="sm" variant="outline" tone="light" disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>
          Back
        </Button>
        <Button size="sm" disabled={current === steps.length - 1} onClick={() => setCurrent((c) => c + 1)}>
          Next
        </Button>
      </div>
      <div className="grid gap-8 md:grid-cols-2">
        <Stepper steps={steps.map((s, i) => ({ ...s, icon: ['shopping-cart', 'map-pin', 'credit-card', 'check'][i] }))} current={current} orientation="vertical" />
        <Stepper steps={steps} current={current} variant="progress" />
      </div>
    </div>
  );
}

export const navigationDocs: ComponentDoc[] = [
  {
    slug: 'tabs',
    name: 'Tabs',
    category: 'Navigation',
    icon: 'layout-top',
    description: 'Line, pill, enclosed and segmented tabs, horizontal or vertical, with icons, badges and disabled tabs.',
    importCode: "import { Tabs } from '@/components/navigation/Tabs';",
    keywords: ['tab', 'pills', 'nav tabs'],
    examples: [
      { title: 'Line', render: () => <TabsDemo variant="line" />, code: tabsCode('line') },
      { title: 'Pills', render: () => <TabsDemo variant="pills" />, code: tabsCode('pills') },
      { title: 'Enclosed', render: () => <TabsDemo variant="enclosed" />, code: tabsCode('enclosed') },
      { title: 'Segmented', render: () => <TabsDemo variant="segmented" />, code: tabsCode('segmented') },
      {
        title: 'Vertical',
        render: () => <Tabs tabs={tabs} orientation="vertical" variant="pills" />,
        code: `<Tabs tabs={tabs} orientation="vertical" variant="pills" />`,
      },
    ],
    props: [
      { name: 'tabs', type: 'TabItem[]', description: 'id, label, icon, badge, disabled, content.' },
      { name: 'value / defaultValue / onChange', type: 'string', description: 'Controlled or uncontrolled selection.' },
      { name: 'variant', type: "'line' | 'pills' | 'enclosed' | 'segmented'", default: "'line'", description: 'Style.' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Layout.' },
      { name: 'fitted', type: 'boolean', description: 'Tabs share the full width.' },
    ],
    a11y: ['tablist/tab/tabpanel roles; arrow keys (mirrored in RTL), Home and End move between tabs.'],
  },
  {
    slug: 'accordion',
    name: 'Accordion',
    category: 'Navigation',
    icon: 'chevron-down',
    description: 'Collapsible sections with smooth height animation; one or several open; bordered, separated or flush.',
    importCode: "import { Accordion } from '@/components/navigation/Accordion';",
    keywords: ['collapse', 'faq', 'expand'],
    examples: [
      { title: 'Bordered', render: () => <Accordion items={faq} defaultOpen={['a']} />, code: `<Accordion items={items} defaultOpen={['a']} />` },
      { title: 'Separated, several open', render: () => <Accordion items={faq} variant="separated" multiple />, code: `<Accordion items={items} variant="separated" multiple />` },
      { title: 'Flush', render: () => <Accordion items={faq} variant="flush" />, code: `<Accordion items={items} variant="flush" />` },
    ],
    props: [
      { name: 'items', type: '{ id, title, icon?, content, disabled? }[]', description: 'Sections.' },
      { name: 'multiple', type: 'boolean', default: 'false', description: 'Allow several open.' },
      { name: 'defaultOpen', type: 'string[]', description: 'Initially open ids.' },
      { name: 'variant', type: "'bordered' | 'separated' | 'flush'", default: "'bordered'", description: 'Style.' },
    ],
    a11y: ['Headers are buttons with aria-expanded and aria-controls; closed panels are inert.'],
  },
  {
    slug: 'pagination',
    name: 'Pagination',
    category: 'Navigation',
    icon: 'chevron-right',
    description: 'Numbered pages with ellipses, first and last buttons, five styles, three sizes, and a bar with a page-size picker.',
    importCode: "import { Pagination, PaginationBar } from '@/components/navigation/Pagination';",
    keywords: ['pager', 'pages'],
    examples: [
      {
        title: 'Styles',
        render: () => <PaginationDemo />,
        code: `const [page, setPage] = useState(1);

<Pagination page={page} total={20} onChange={setPage} />
<Pagination page={page} total={20} onChange={setPage} variant="rounded" size="sm" showEdges />
<Pagination page={page} total={8} onChange={setPage} variant="simple" />`,
      },
      { title: 'Sizes', description: 'The arrows are disabled on the first and last page.', render: () => <PaginationSizes />, code: `<Pagination page={page} total={8} onChange={setPage} size="lg" variant="outline" />` },
      { title: 'Alignment and compact', render: () => <PaginationAlign />, code: `<Pagination page={page} total={5} onChange={setPage} align="center" />
<Pagination page={page} total={5} onChange={setPage} variant="compact" />` },
      {
        title: 'Working list with a page-size picker',
        description: '87 fictional people. On narrow screens the numbers become "3 / 20".',
        render: () => <PaginationData />,
        code: `<PaginationBar
  records={people.length}
  page={page}
  onChange={setPage}
  pageSize={size}
  pageSizes={[5, 10, 20]}
  onPageSizeChange={(n) => { setSize(n); setPage(1); }}
  responsive
/>`,
      },
    ],
    props: [
      { name: 'page / total / onChange', type: 'number / number / (page) => void', description: 'Current page (from 1) and page count.' },
      { name: 'siblings', type: 'number', default: '1', description: 'Pages shown on each side of the current one.' },
      { name: 'variant', type: "'default' | 'rounded' | 'outline' | 'simple' | 'compact'", default: "'default'", description: 'Style.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Button size.' },
      { name: 'align', type: "'start' | 'center' | 'end'", default: "'start'", description: 'Position in the container.' },
      { name: 'responsive', type: 'boolean', description: 'Short form below the sm breakpoint.' },
      { name: 'label', type: 'string', default: "'Pagination'", description: 'Accessible name. Set it when a page has several.' },
      { name: 'showEdges', type: 'boolean', description: 'First and last page buttons.' },
    ],
  },
  {
    slug: 'stepper',
    name: 'Stepper',
    category: 'Navigation',
    icon: 'check-circle',
    description: 'Progress through ordered steps: horizontal, vertical with icons, or a compact progress bar.',
    importCode: "import { Stepper } from '@/components/navigation/Stepper';",
    keywords: ['steps', 'wizard', 'progress', 'checkout'],
    examples: [
      {
        title: 'All layouts',
        render: () => <StepperDemo />,
        code: `<Stepper steps={steps} current={current} onStepClick={setCurrent} />
<Stepper steps={steps} current={current} orientation="vertical" />
<Stepper steps={steps} current={current} variant="progress" />`,
      },
    ],
    props: [
      { name: 'steps', type: '{ id, title, description?, icon?, error?, optional? }[]', description: 'Steps.' },
      { name: 'current', type: 'number', description: 'Index of the current step.' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Layout.' },
      { name: 'variant', type: "'circles' | 'progress'", default: "'circles'", description: 'Style.' },
      { name: 'onStepClick', type: '(index) => void', description: 'Lets users go back to finished steps.' },
    ],
  },
  {
    slug: 'breadcrumbs',
    name: 'Breadcrumbs',
    category: 'Navigation',
    icon: 'chevron-right',
    description: 'Path to the current page. Built from the menu automatically in the page header, or from your own items.',
    importCode: "import { Breadcrumbs } from '@/components/navigation/PageHeader';",
    keywords: ['trail', 'path'],
    examples: [
      {
        title: 'Explicit items',
        render: () => (
          <Breadcrumbs
            items={[
              { label: 'Home', to: '/getting-started' },
              { label: 'E-commerce', to: '/getting-started' },
              { label: 'Orders', to: '/getting-started' },
              { label: '#1042' },
            ]}
          />
        ),
        code: `<Breadcrumbs
  items={[
    { label: 'Home', to: '/' },
    { label: 'E-commerce', to: '/ecommerce' },
    { label: 'Orders', to: '/ecommerce/orders' },
    { label: '#1042' },
  ]}
/>`,
      },
    ],
    props: [{ name: 'items', type: '{ label, to? }[]', description: 'Without items, the trail comes from the navigation config.' }],
  },
];

function tabsCode(variant: string) {
  return `const tabs = [
  { id: 'overview', label: 'Overview', icon: 'dashboard', content: <Overview /> },
  { id: 'orders', label: 'Orders', icon: 'shopping-cart', badge: 24, content: <Orders /> },
  { id: 'audit', label: 'Audit', icon: 'lock', disabled: true, content: null },
];

<Tabs tabs={tabs}${variant === 'line' ? '' : ` variant="${variant}"`} />`;
}
