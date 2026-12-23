import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { PageHeader } from '@/components/navigation/PageHeader';
import { LISTED_PAGES } from '@/configuration/pages';
import { THEMES } from '@/configuration/theme.config';
import { COMPONENT_DOCS } from '@/documentation/components';
import { PLUGIN_DOCS } from '@/documentation/plugins';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const EXPLORERS = [
  { to: '/getting-started', icon: 'rocket', title: 'Getting started', text: 'Every page, grouped by section, with your current setup.' },
  { to: '/ui/components', icon: 'shapes', title: 'Component explorer', text: 'Live examples, props, HTML and TSX for every component.' },
  { to: '/ui/plugins', icon: 'plug', title: 'Plugin explorer', text: 'Demos, options and API for date picker, charts, tables and more.' },
  { to: '/ui/icons', icon: 'grid', title: 'Icon explorer', text: 'Search 1,300+ icons by name, tag or category and copy them.' },
  { to: '/ui/pages', icon: 'layers', title: 'Page explorer', text: 'Search all pages and preview them at phone, tablet and desktop width.' },
  { to: '/ui/layouts', icon: 'layout-columns', title: 'Layout explorer', text: 'Try every layout and sidebar set-up and copy the config.' },
  { to: '/system/theme-builder', icon: 'droplet', title: 'Theme builder', text: 'Colours, corners, font and density, exported as JSON.' },
  { to: '/legal/license', icon: 'certificate', title: 'License and notices', text: 'The template’s licence and every third-party notice.' },
];

const GUIDES: { id: string; title: string; intro: string; code: string; language: 'bash' | 'ts' | 'tsx' | 'css' }[] = [
  {
    id: 'install',
    title: 'Install and run',
    intro: 'Needs Node.js 20 or newer and npm 10 or newer.',
    language: 'bash',
    code: `npm install
npm run dev        # http://localhost:5173 with hot reload
npm test           # automated checks (routes, icons, themes, contrast)
npm run build      # typecheck, then build into dist/
npm run preview    # serve dist/ locally`,
  },
  {
    id: 'page',
    title: 'Add a page',
    intro: 'Create a component with a default export, then register it. The route, lazy loading, title, search and page explorer entry come from this one entry.',
    language: 'ts',
    code: `// src/configuration/pages.ts
{
  path: '/reports/stock-ageing',
  title: 'Stock ageing',
  category: 'Reports',
  description: 'How long stock has been sitting in each warehouse.',
  icon: 'package',
  keywords: ['inventory', 'aging'],
  load: () => import('@/pages/reports/StockAgeingPage'),
},`,
  },
  {
    id: 'menu',
    title: 'Add a menu item',
    intro: 'Menus are built from one tree. A link whose page is not registered is hidden, so the menu never shows a dead link.',
    language: 'ts',
    code: `// src/configuration/navigation.ts, inside a section's items
{ id: 'stock-ageing', label: 'Stock ageing', icon: 'package', path: '/reports/stock-ageing', badge: { text: 'New', tone: 'info' } },`,
  },
  {
    id: 'theme',
    title: 'Use theme colours',
    intro: 'Components use token classes only, so all six themes and dark mode work without extra code.',
    language: 'tsx',
    code: `<div className="rounded-card border border-border bg-surface p-4 text-fg">
  <p className="text-sm text-fg-muted">Revenue</p>
  <button className="rounded-control bg-primary px-3 py-2 text-on-primary hover:bg-primary-hover">Save</button>
</div>`,
  },
  {
    id: 'icon',
    title: 'Add an icon',
    intro: 'Add one line to a file in src/icons/categories/. Exported arrays are registered automatically.',
    language: 'ts',
    code: `import { circle, path } from '../registry/draw';
import { defineIcons } from '../registry/types';

export const myIcons = defineIcons('general', [
  ['target-dot', circle(12, 12, 9) + path('M12 8v8M8 12h8'), ['aim', 'goal']],
]);`,
  },
  {
    id: 'form',
    title: 'Build a validated form',
    intro: 'useForm tracks values, touched fields and errors; rules cover required, email, Indian mobile numbers and more.',
    language: 'tsx',
    code: `const form = useForm({ email: '', phone: '' }, {
  email: [rules.required(), rules.email()],
  phone: [rules.phoneIN()],
});

<form noValidate onSubmit={form.handleSubmit(save)}>
  <Field label="Email" required error={form.error('email')}>
    <Input {...form.bind('email')} type="email" />
  </Field>
</form>`,
  },
  {
    id: 'search-api',
    title: 'Connect a search API',
    intro:
      'SearchSelect searches local JSON, a server, or both. Servers receive search, page, limit and searchMode and answer with { success, data, pagination }. Full contract and Core PHP, Laravel and Express backends: docs/dynamic-search-dropdown-api.md and examples/search-api/.',
    language: 'tsx',
    code: `// GET /api/customers?search=go&page=1&limit=20&searchMode=contains
// → { "success": true, "data": [...], "pagination": { "total": 150, "hasMore": true, ... } }

<SearchSelect
  api={{ url: '/api/customers', headers: () => ({ Authorization: \`Bearer \${token}\` }) }}
  valueField="id"
  labelField="name"
  searchMode="startsWith"
  minSearchLength={2}
  debounce={300}
  onChange={(id, customer) => setCustomer(customer)}
/>`,
  },
  {
    id: 'table-api',
    title: 'Connect a table to an API',
    intro: 'Search, filters, sorting and pages run on your server. The live version is under Tables, API data tables. Full contract: docs/data-table-api.md.',
    language: 'tsx',
    code: `// GET /api/customers?page=1&per_page=25&sort=name&direction=asc&status=active
// → { "data": [...], "meta": { "current_page": 1, "per_page": 25, "total": 200, "last_page": 8 }, "links": {...} }

const table = useServerTable<Customer>({ url: '/api/customers', pageSize: 25, filters: { status: '' } });

<Input value={table.search} onChange={(e) => table.setSearch(e.target.value)} />
<ServerTable table={table} columns={columns} rowKey={(r) => r.id} caption="Customers" />`,
  },
  {
    id: 'demo-data',
    title: 'Replace the sample data',
    intro: 'Sample pages keep their data in small stores and JSON files. README.md section 33 lists the file and the data structure of each page.',
    language: 'ts',
    code: `src/pages/business/data.ts       // tasks, teams, people
src/pages/apps/todo.ts           // to-do lists
src/pages/apps/chatScript.ts     // chat widget answers
src/pages/search/results.json    // web search results
src/pages/feedback/reviews.json  // reviews
src/services/mockApi/            // 200 table records and the mock API`,
  },
  {
    id: 'map-provider',
    title: 'Use a map provider',
    intro: 'The built-in maps need no key. To embed a street map, set this variable in .env.local. Everything that starts with VITE_ is public, so never put a secret in it.',
    language: 'bash',
    code: `VITE_MAP_EMBED_URL="https://maps.yourdomain.com/embed?lat={lat}&lon={lon}"`,
  },
];

/** Documentation hub: explorers, guides with code and pointers into the README. */
export default function DocumentationPage() {
  const [active, setActive] = useState(GUIDES[0]!.id);
  const guide = GUIDES.find((g) => g.id === active)!;
  const stats = [
    { label: 'Pages', value: LISTED_PAGES.filter((p) => !p.path.includes(':')).length },
    { label: 'Components', value: COMPONENT_DOCS.length },
    { label: 'Plugins', value: PLUGIN_DOCS.length },
    { label: 'Themes', value: THEMES.length },
  ];

  return (
    <>
      <PageHeader
        title="Documentation"
        description="Where to find everything, and short guides for the tasks you will do most. The full reference is README.md in the project root."
        breadcrumbs={[{ label: 'Documentation' }]}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-sm text-fg-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold text-fg">{s.value}</p>
          </div>
        ))}
      </div>

      <section aria-labelledby="explore-h" className="mb-8">
        <h2 id="explore-h" className="mb-3 text-lg font-semibold text-fg">Explore</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {EXPLORERS.map((e) => (
            <li key={e.to}>
              <Link to={e.to} className="group flex h-full gap-3 rounded-card border border-border bg-surface p-4 shadow-card transition hover:border-primary">
                <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name={e.icon} /></span>
                <span className="min-w-0">
                  <span className="block font-medium text-fg group-hover:text-link">{e.title}</span>
                  <span className="block text-sm text-fg-muted">{e.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="guides-h">
        <h2 id="guides-h" className="mb-3 text-lg font-semibold text-fg">Guides</h2>
        <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
          <nav aria-label="Guides" className="flex gap-1 overflow-x-auto lg:flex-col">
            {GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-current={active === g.id ? 'true' : undefined}
                onClick={() => setActive(g.id)}
                className={cn('whitespace-nowrap rounded-control px-3 py-2 text-start text-sm font-medium', active === g.id ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg')}
              >
                {g.title}
              </button>
            ))}
          </nav>
          <Card title={guide.title} subtitle={guide.intro}>
            <CodeBlock language={guide.language} code={guide.code} />
          </Card>
        </div>
      </section>

      <Card title="Reference in README.md" className="mt-8">
        <p className="text-sm text-fg-muted">README.md has 34 sections. The ones people open most:</p>
        <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm text-fg sm:grid-cols-2 lg:grid-cols-3">
          {['5. Installation', '8. Production build', '9. Folder structure', '11. Theme customization', '13. Layout configuration', '15. Icons', '17. Forms', '20. Tables', '21. Charts', '23. Writing your own plugin', '28. Accessibility', '29. RTL', '30. Troubleshooting', '33. Sample pages and their data', '34. License'].map((s) => (
            <li key={s} className="flex items-center gap-2"><Icon name="file-text" size={14} className="text-fg-subtle" />{s}</li>
          ))}
        </ul>
      </Card>
    </>
  );
}
