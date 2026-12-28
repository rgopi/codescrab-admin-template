# CodeScrab Admin

🚀 **Live Demo:** [https://admin-template.codescrab.com/](https://admin-template.codescrab.com/)

---

A complete, responsive admin dashboard template built with **React, TypeScript, Vite and Tailwind CSS only**. It uses no Bootstrap and no third-party UI, chart, date picker or icon libraries. Every component, plugin and icon is written for this template.

See [DEVELOPMENT_CHECKLIST.md](DEVELOPMENT_CHECKLIST.md) for build progress, phase by phase.

## Contents

1. [Introduction](#1-introduction)
2. [Features](#2-features)
3. [Technology stack](#3-technology-stack)
4. [Requirements](#4-requirements)
5. [Installation](#5-installation)
6. [Setup](#6-setup)
7. [Development server](#7-development-server)
8. [Production build](#8-production-build)
9. [Folder structure](#9-folder-structure)
10. [Tailwind configuration](#10-tailwind-configuration)
11. [Theme customization](#11-theme-customization)
12. [Dark mode](#12-dark-mode)
13. [Layout configuration](#13-layout-configuration)
14. [Sidebar configuration](#14-sidebar-configuration)
15. [Icons](#15-icons)
16. [Components](#16-components)
17. [Forms](#17-forms)
18. [Date picker](#18-date-picker)
19. [Calendar](#19-calendar)
20. [Tables](#20-tables)
21. [Charts](#21-charts)
22. [Plugins](#22-plugins)
23. [Writing your own plugin](#23-writing-your-own-plugin)
24. [Adding pages](#24-adding-pages)
25. [Adding components](#25-adding-components)
26. [Adding icons](#26-adding-icons)
27. [Responsive design](#27-responsive-design)
28. [Accessibility](#28-accessibility)
29. [RTL](#29-rtl)
30. [Troubleshooting](#30-troubleshooting)
31. [Development guidelines](#31-development-guidelines)
32. [Roadmap](#32-roadmap)
33. [Sample pages and their data](#33-sample-pages-and-their-data)
34. [License](#34-license)

## 1. Introduction

CodeScrab Admin is a starting point for back-office apps: dashboards, stores, CMS, business tools, communication apps and project management. Every page runs on sample data with a small in-memory store, so you can click through real flows (add a product, raise an invoice, move a task). To go live, replace the store functions with calls to your API.

The template has three built-in explorers, so you can find what is there without reading code:

| Explorer | Where | What it shows |
|---|---|---|
| Page explorer | `/ui/pages` | Every page, with category, description, live preview at desktop, tablet and phone size, and a link |
| Component explorer | `/ui/components` | Every component, with variants, a playground, TSX and HTML code, props, and a dark-mode preview |
| Plugin explorer | `/ui/plugins` | Every plugin, with a live demo, options, API, usage and source path |
| Icon explorer | `/ui/icons` | All icons, with search, categories, size and stroke controls, and copy or download |
| Layout explorer | `/ui/layouts` | Every layout and sidebar setup, applied with one click |

## 2. Features

- **Six color themes**: Ocean Blue (default), Emerald Grove, Violet Nova, Amber Sunset, Golden Horizon and Crimson Pulse. Each has light and dark modes, and you can add an optional custom accent color.
- **Light, dark and system modes.** The choice is saved and applied before first paint, so the page does not flash.
- **Layouts**: vertical or horizontal menu, compact sidebar, sidebar and navbar colors, fixed or static bars, boxed width, RTL, plus the auth, blank and print layouts.
- **200+ pages**:
  - 15 dashboards
  - authentication, users and account
  - a 40-page e-commerce module
  - blog and CMS
  - business management
  - email, chat, contacts, notifications, tickets, calendar and file manager
  - project management with Kanban and a Gantt chart
  - error and status pages, website pages and utility pages
  - business modules: CRM, HR, point of sale, bookings, school, hospital and an online store
  - builders and tools: import wizard, dashboard, form and filter builders, QR and barcodes, signatures, scheduler
  - workspace: API keys, webhooks, subscription and billing, audit log, email templates
  - industry pages: market dashboard, building projects, cinema and bus booking, classifieds, news feed, AI chat, workflow studio and four portfolio layouts
- **Role-based access**: menus, pages and buttons follow the role. **Four languages** (English, Tamil, Hindi, Arabic) for menus, page titles and shared controls.
- **Installable app** that opens visited pages without a connection, and a **starter version** without the sample pages (`npm run starter -- ../my-app`).
- **60+ components** and **54 plugins**. The plugins include a date picker, charts, data table, rich text editor, Kanban board, calendar, file manager, an image gallery with lightbox, maps and flags.
- **1,300+ original SVG icons**, including India and religion sets, plus 258 flags and India and world maps.
- **Indian defaults**: ₹ in lakh and crore, GST (CGST, SGST, IGST), UPI, Indian states and the April to March financial year.
- **Accessible**: keyboard support, focus management, ARIA roles and visible focus rings throughout.

## 3. Technology stack

| Part | Choice |
|---|---|
| Framework | React 19 with TypeScript |
| Build tool | Vite 8 (`@vitejs/plugin-react`) |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`), configured in CSS |
| Routing | React Router 7 |
| Everything else | Written for this template: components, plugins, icons, charts, state stores |

Those three packages, React, React DOM and React Router, are the only runtime dependencies.

## 4. Requirements

- Node.js 20 or newer (tested with Node 26)
- npm 10 or newer
- A current browser: Chrome, Edge, Firefox or Safari (last two versions)

## 5. Installation

```bash
git clone <your-repository-url> codescrab-admin
cd codescrab-admin
npm install
```

## 6. Setup

Most setup is done in a few configuration files:

| What | File |
|---|---|
| Default theme and mode | `src/configuration/theme.config.ts` |
| Default layout | `src/configuration/layout.config.ts` (`DEFAULT_LAYOUT`) |
| Menu | `src/configuration/navigation.ts` |
| Pages and routes | `src/configuration/pages.ts` and `src/configuration/routes.tsx` |
| Logo and favicon | `public/logo.png` (square PNG, 128 px or larger) |
| App name | `index.html` `<title>` and `src/components/navigation/Logo.tsx` |

Sample data lives next to each module, for example `src/pages/ecommerce/data.ts` and `src/pages/business/data.ts`. Each file exports a small store (`shop`, `biz`, `cms`…) and `use…` hooks; swap them for API calls when you connect a backend. The demo contact details use placeholders such as `gopi@yourdomain.com`, `https://yourdomain.com` and `+91 9876XXXXXX`.

## 7. Development server

```bash
npm run dev            # http://localhost:5173 with hot reload
npm run dev -- --port 3000
npm run typecheck      # TypeScript only, no output files
npm test               # automated checks, see "Testing" below
npm run contrast       # list theme colour pairs below WCAG AA
```

### Testing

`npm test` runs the suite in `tests/` with Node's built-in test runner, so it needs no extra packages. `tests/setup/register.mjs` lets Node load the app's TypeScript files (the `@/` alias and Vite-only `import.meta.glob` are handled there). The 28 tests check:

| File | What it checks |
|---|---|
| `routes.test.ts` | Every page has a unique path, metadata and an existing component file; every menu link points to a real page; menu ids are unique |
| `icons.test.ts` | 1,000+ icons with unique names and unique drawings; icon markup is safe static SVG; every icon name used in `src/` exists |
| `themes.test.ts` | Six themes, token-only theme files, a dark set for each, and WCAG text contrast for 25 colour pairs in every theme and mode |
| `dependencies.test.ts` | Only React, React DOM and React Router at run time; no UI, chart, date picker, icon or map library; no CSS outside the token files |
| `data.test.ts` | Every flag file exists with its ID; third-party notices match installed versions; formatters and `cn()` |

Before a release, also open the app at 375 px in dark mode and in RTL, and use it with the keyboard only.

## 8. Production build

```bash
npm run build      # typecheck, then build into dist/
npm run preview    # serve dist/ locally to test it
```

`dist/` is a static site. Upload it to any static host. Because the app uses browser routing, configure the host to serve `index.html` for unknown paths (on Netlify, add a `_redirects` file with `/* /index.html 200`; on nginx, use `try_files $uri /index.html;`).

The build splits each page into its own chunk and keeps React and the icon library in long-lived chunks, so a visitor downloads only what a page needs.

## 9. Folder structure

```text
public/
  flags/          258 flag SVGs (4x3 and 1x1)
  logo.png        brand mark and favicon
tools/            build scripts (icon checker, map and flag converter)
tests/            automated checks run by `npm test`
src/
  components/     reusable UI: buttons, forms, feedback, modals, overlays, navigation, cards, data, theme
  configuration/  theme, layout, navigation, page registry and routes
  documentation/  component, plugin and utility docs that power the explorers
  hooks/          useTheme, useLayout, useFloating, useFocusTrap, useDismiss, useNavigation
  icons/          <Icon>, registry, drawing helpers and category files
  layouts/        AppLayout, AuthLayout, LayoutProvider, sidebar, navbar, footer, customizer
  pages/          one folder per module (dashboards, ecommerce, cms, business, apps, projects, search, feedback, landing, site, utility, explorer...)
  plugins/        custom plugins (datepicker, charts, datatable, editor, kanban, calendar, filemanager, maps, carousel, tour, chat...)
  services/       mock API with JSON data (replace with your backend)
  styles/         Tailwind entry (index.css) and animations
  themes/         token contract, six theme files, theme runtime
  utilities/      cn(), tone class maps, formatting (INR, dates, bytes)
```

## 10. Tailwind configuration

Tailwind 4 is configured in CSS, so the project has no `tailwind.config.js`. The entry is `src/styles/index.css`:

```css
@import 'tailwindcss';
@import '../themes/tokens.css';      /* @theme tokens: colors, radius, fonts, shadows, sizes */
@import '../themes/ocean-blue.css';  /* one file per theme */

/* dark: follows data-mode on <html> */
@custom-variant dark (&:where([data-mode='dark'], [data-mode='dark'] *));
```

- `src/themes/tokens.css` declares every design token in `@theme`, so each one becomes a utility: `bg-primary`, `text-on-primary`, `bg-surface`, `text-fg-muted`, `border-border`, `rounded-card`, `shadow-card`, `bg-sidebar-active`, `fill-chart-1`…
- Tailwind's default color palette is switched off, so only theme colors exist. A hard-coded `bg-blue-500` produces no CSS, and every screen follows the theme.
- To add a token, declare it in `@theme` in `tokens.css` and give it a value in each theme file:

```css
/* tokens.css */
@theme { --color-highlight: #fde68a; }

/* ocean-blue.css */
[data-theme='ocean-blue'] { --color-highlight: #bfdbfe; }
[data-theme='ocean-blue'][data-mode='dark'] { --color-highlight: #1e3a8a; }
```

Then use `bg-highlight` anywhere.

## 11. Theme customization

| Theme | Primary | Character |
|---|---|---|
| Ocean Blue (default) | `#2563EB` | Clean, trusted, modern SaaS |
| Emerald Grove | `#04855D` | Calm, finance and operations |
| Violet Nova | `#7C3AED` | Creative, premium, analytics |
| Amber Sunset | `#D97706` | Energetic, commerce and content |
| Golden Horizon | `#EAB308` | Premium, warm, elegant business |
| Crimson Pulse | `#DC2626` | Strong, confident, modern business |

Change the theme from React:

```tsx
import { useTheme } from '@/hooks/useTheme';

const { theme, setTheme, mode, setMode, resolvedMode, setAccent } = useTheme();
setTheme('emerald-grove');
setAccent('#0F766E');  // custom accent derived into the full primary scale; null removes it
```

Without React, set the attribute yourself: `<html data-theme="violet-nova">`.

To **add a theme**:

1. Copy `src/themes/ocean-blue.css` to `src/themes/my-theme.css`.
2. Change the selector to `[data-theme='my-theme']` and edit the values, for both light and dark.
3. Import the file in `src/styles/index.css`.
4. Add the theme to the list in `src/configuration/theme.config.ts`. The switcher picks it up.

The theme is stored in `localStorage` under `codescrab:theme` and synced across tabs. **Customize → Theme preview** shows every theme side by side.

**Customize → Theme builder** (`/system/theme-builder`) changes the theme, mode, primary colour, sidebar and navbar colours, corner radius, font and density live, and shows the button-text contrast of a custom primary. It exports and imports the settings as JSON:

```json
{
  "$schema": "codescrab-theme/1",
  "theme": "ocean-blue",
  "mode": "system",
  "accent": null,
  "sidebarColor": "default",
  "navbarColor": "default",
  "radius": "default",
  "font": "inter",
  "density": "default"
}
```

Radius, font and density are kept in `codescrab:builder` and applied by `src/themes/builder-settings.ts` before the first paint. Run `npm run contrast` after you add or change a theme.

## 12. Dark mode

There are three modes: `light`, `dark` and `system` (follows the operating system, and updates live). The resolved mode is written to `<html data-mode="dark">`, and the `dark:` variant follows it.

```tsx
const { mode, setMode, resolvedMode } = useTheme();
setMode('system');
```

```tsx
<div className="bg-surface text-fg">Follows the theme in both modes, so it needs no dark: class</div>
<img className="dark:opacity-80" src="..." alt="" />
```

Prefer theme tokens over `dark:` classes. Each theme already defines its own dark colors. A small script in `index.html` sets `data-theme` and `data-mode` before first paint, so the page never flashes the wrong colors. To change the default mode for new visitors, edit `src/configuration/theme.config.ts`.

## 13. Layout configuration

All layout options live in `src/configuration/layout.config.ts`:

| Option | Values | Default |
|---|---|---|
| `layout` | `'vertical'` or `'horizontal'` | `'vertical'` |
| `sidebarColor`, `navbarColor` | `'default'`, `'light'`, `'dark'`, `'brand'` | `'default'` |
| `sidebarCompact` | icon-only sidebar on desktop | `false` |
| `sidebarFixed`, `navbarFixed`, `footerFixed` | stay in view while scrolling | `true`, `true`, `false` |
| `width` | `'fluid'` or `'boxed'` | `'fluid'` |
| `direction` | `'ltr'` or `'rtl'` | `'ltr'` |

Users can change these in the customizer (gear icon in the navbar), at **Customize → Layout settings**, or in the **Layout explorer** (`/ui/layouts`). The choice is saved in `localStorage`. From code:

```tsx
import { useLayout } from '@/hooks/useLayout';

const { settings, update, reset } = useLayout();
update({ layout: 'horizontal', navbarColor: 'dark' });
update({ sidebarCompact: !settings.sidebarCompact });
reset();
```

To change what new visitors see, edit `DEFAULT_LAYOUT`. The layout explorer shows the values for the current layout, ready to paste.

Each page picks its shell in the page registry:

- `layout: 'app'`: the default, with sidebar and navbar.
- `'auth'`: the split screen used by sign-in.
- `'blank'`: no chrome, used by error and status pages.

## 14. Sidebar configuration

The menu is data in `src/configuration/navigation.ts`, used by both the sidebar and the horizontal menu:

```ts
export const NAVIGATION: NavSection[] = [
  {
    id: 'main',
    title: 'Main',
    split: true,
    items: [
      {
        id: 'applications',
        label: 'Applications',
        icon: 'apps',
        children: [
          { id: 'calendar', label: 'Calendar', icon: 'calendar', path: '/apps/calendar' },
          { id: 'tickets', label: 'Support tickets', icon: 'ticket', path: '/apps/tickets' },
        ],
      },
    ],
  },
];
```

- `icon` is any icon name from the icon explorer.
- `badge` takes a text and a tone.
- `children` can nest.
- `mega: true` shows the children as mega-menu columns in the horizontal layout.
- `split: true` on a section gives each of its menus its own dropdown in the horizontal layout.

Every page belongs to a menu. Only Getting started is a single link, and a test checks this.

The menu has these groups:

| Group | Contents |
|---|---|
| Main | Getting started, Dashboard (default, variants), Applications (news feed, tasks, to-do, calendar, contacts, files, tickets, notifications, widgets), Chat, Email, Projects, Pages (pricing, search, landing, portfolio, website, sign-in, errors, utility) |
| Modules | Web Product (e-commerce, business, industry modules, builders, workspace, blog and CMS), users, my account, team and profiles |
| Components | UI elements, advanced UI, forms and data, utilities |
| Resources | Customize, documentation, legal |

The sidebar opens the branch of the current page, closes the others and scrolls the active link into view. Arrow keys, Home and End move through the menu.

Menu items whose page is not registered are hidden automatically, so the menu never links to a missing page. The menu search, the active-item highlight and the breadcrumbs all come from this file.

## 15. Icons

The template ships its own library of **1,300+ original SVG icons** in 42 categories, all drawn on one 24 × 24 grid. Browse them at **UI kit → Icons** (`/ui/icons`). There you can search, filter by category, change the size, stroke and color, and copy the SVG or the React usage, or download the `.svg` file.

```tsx
import { Icon } from '@/icons/Icon';

<Icon name="rupee" />                                                   // decorative, 20 px, currentColor
<Icon name="shopping-cart" size={24} strokeWidth={1.5} />
<Icon name="alert-circle" label="Warning" className="text-warning" />   // announced to screen readers
```

```ts
import { iconToSvg } from '@/icons/Icon';
const svg = iconToSvg('download', 24); // standalone <svg> markup for non-React code
```

How icons behave:

- Icons take the current text color.
- Without `label`, an icon is hidden from screen readers.
- With `label`, it gets `role="img"` and a `<title>`.

Special sets:

- **India**: the ₹ symbol and finance glyphs (UPI, GST, PAN, KYC, EMI), national symbols, transport, postal and culture icons.
- **Religion**: symbols for many traditions, each with a label, description, usage guidance and source. They are listed alphabetically, and the order implies no ranking.
- **Flags and maps** are separate assets. See [Maps and flags](#maps-and-flags).

## 16. Components

The component explorer at **UI kit → Components** (`/ui/components`) covers every component. Each one comes with live examples, a playground, TSX and HTML code with copy, props, accessibility notes and a light or dark preview switch.

| Group | Components |
|---|---|
| Buttons | Button, ButtonGroup, SegmentedControl, DropdownButton, SplitButton, FloatingActionButton |
| Forms | Field, Input, PasswordInput, FloatingInput, Textarea, Select, InputGroup, Checkbox, Radio, ChoiceGroup, Switch, Range, FileInput, Dropzone, FormWizard, OtpInput, PasswordStrength, `useForm` and `rules` |
| Feedback | Alert, Badge, Indicator, Progress, ProgressRing, Spinner, Skeleton, EmptyState, Toast (`useToast`) |
| Overlays | Modal, ConfirmDialog, Drawer, Tooltip, Popover, Dropdown, ContextMenu |
| Navigation | Tabs, Accordion, Pagination, Stepper, Breadcrumbs, PageHeader, Logo, theme controls, command palette |
| Data display | Card, StatCard, Table, Avatar, AvatarGroup, Timeline, Rating, ListGroup, CodeBlock, CopyButton, Kbd |

```tsx
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Modal } from '@/components/modals/Modal';

function Example() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  return (
    <Card title="Orders" actions={<Badge tone="success">Live</Badge>}>
      <Button icon="plus" onClick={() => setOpen(true)}>New order</Button>
      <Modal open={open} onClose={() => setOpen(false)} title="New order"
        footer={<Button onClick={() => { setOpen(false); toast.success('Order created'); }}>Save</Button>}>
        ...
      </Modal>
    </Card>
  );
}
```

Shared props you will see across components:

- `tone`: `'primary'`, `'secondary'`, `'success'`, `'warning'`, `'danger'`, `'info'` and others.
- `variant`: `'solid'`, `'soft'`, `'outline'`, `'ghost'`.
- `size`: `'xs'` to `'lg'`.
- `icon`: any icon name.

## 17. Forms

Forms are built from `Field` (label, hint, error and required marker), the input components, and `useForm` for values and validation:

```tsx
import { useForm, rules } from '@/components/forms/validation';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { Button } from '@/components/buttons/Button';

const SCHEMA = {
  name: [rules.required('Enter your name.')],
  email: [rules.required(), rules.email()],
  phone: [rules.phoneIN()],
  confirm: [rules.matches('password', 'Passwords do not match.')],
};

function SignupForm() {
  const { bind, error, handleSubmit, submitting } = useForm({ name: '', email: '', phone: '', password: '', confirm: '' }, SCHEMA);
  return (
    <form onSubmit={handleSubmit(async (values) => { await save(values); })} noValidate>
      <Field label="Name" required error={error('name')}><Input {...bind('name')} /></Field>
      <Field label="Email" required error={error('email')}><Input type="email" {...bind('email')} /></Field>
      <Field label="Mobile" optional error={error('phone')}><Input type="tel" placeholder="+91 9876XXXXXX" {...bind('phone')} /></Field>
      <Button type="submit" loading={submitting}>Create account</Button>
    </form>
  );
}
```

Built-in rules: `required`, `email`, `minLength`, `maxLength`, `pattern`, `min`, `max`, `url`, `phoneIN`, `matches` and `custom`. Define the schema outside the component so it is not recreated on every render. Errors show after a field is touched or after submit, and the first invalid field gets focus. **UI kit → Forms** (`/ui/forms`) has complete examples, including a multi-step wizard.

### Searchable dropdown

`SearchSelect` (`src/components/forms/searchSelect/`) is a searchable select for local JSON, a server API, or both (hybrid). It supports `startsWith`, `contains` and `endsWith` matching, single and multiple selection, debounced and cancellable server requests, infinite scroll, and loading, empty and error states with retry.

```tsx
<SearchSelect options={countries} searchMode="startsWith" />                   // local
<SearchSelect api={{ url: '/api/customers' }} debounce={300} pageSize={20} />  // remote
<SearchSelect dataSource="hybrid" options={popular} api={{ url: '/api/cities' }} />
```

The demos run against a mock API in `src/services/mockApi/` (JSON datasets, server-side filtering and pagination, simulated delays and errors). Remove `fetcher: mockFetch` to call a real server. The request and response contract, plus Core PHP, Laravel and Express backends that all return the same JSON, are in `docs/dynamic-search-dropdown-api.md` and `examples/search-api/`. Live demos: **Components → Searchable dropdown**.

## 18. Date picker

```tsx
import { DatePicker, DEFAULT_RANGE_PRESETS, type DateRange } from '@/plugins/datepicker/Pickers';

const [date, setDate] = useState<Date | null>(null);
const [range, setRange] = useState<DateRange>({ start: null, end: null });

<DatePicker value={date} onChange={setDate} placeholder="dd/mm/yyyy" />
<DatePicker value={date} onChange={setDate} showTime timeStep={15} />
<DatePicker mode="range" value={range} onChange={setRange} presets={DEFAULT_RANGE_PRESETS} />
<DatePicker value={date} onChange={setDate} min={new Date()} disabledDates={(d) => d.getDay() === 0} />
```

Modes:

- `single`, with an optional time.
- `multiple`.
- `range`, with presets including the Indian financial year.
- `week`.

`MonthPicker`, `YearPicker`, `TimePicker` and `TimeRangePicker` are in the same file. All of them support typing a date, the keyboard (arrows, Page Up and Page Down, Home and End), `min` and `max`, disabled dates, locales and the `format` option (for example `"d MMM yyyy"`).

## 19. Calendar

`EventCalendar` has month, week, day and agenda views, drag to move, click to add, and "+N more" in month cells.

```tsx
import { EventCalendar, type CalendarEventItem } from '@/plugins/calendar/EventCalendar';

const [events, setEvents] = useState<CalendarEventItem[]>([
  { id: '1', title: 'Design review', start: new Date(2026, 11, 17, 11), end: new Date(2026, 11, 17, 12), tone: 'primary' },
  { id: '2', title: 'Christmas', start: new Date(2026, 11, 25), end: new Date(2026, 11, 25), allDay: true, tone: 'danger' },
]);

<EventCalendar
  events={events}
  defaultView="month"
  onEventClick={(e) => openEditor(e)}
  onSlotClick={(start, allDay) => openEditor(undefined, start, allDay)}
  onEventChange={(e) => setEvents((list) => list.map((x) => (x.id === e.id ? e : x)))}
/>
```

`/apps/calendar` is a complete example with calendar lists and an event form. For a small month grid without events, use `Calendar` from `@/plugins/datepicker/Calendar`.

## 20. Tables

For simple tables, use the `Table` component. For anything with sorting, filtering or paging, use `DataTable`:

```tsx
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';

const columns: DataColumn<Order>[] = [
  { key: 'number', header: 'Order', sortable: true },
  { key: 'customer', header: 'Customer', filter: 'text', sortable: true },
  { key: 'date', header: 'Date', sortable: true },
  { key: 'status', header: 'Status', filter: 'select', cell: (o) => <Badge tone={TONE[o.status]}>{o.status}</Badge> },
  { key: 'total', header: 'Total', align: 'end', sortable: true, cell: (o) => formatCurrency(o.total) },
];

<DataTable
  data={orders}
  columns={columns}
  rowKey={(o) => o.id}
  searchable
  selectable
  defaultPageSize={20}
  exportFileName="orders"
  onRowClick={(o) => navigate(`/ecommerce/orders/details?id=${o.id}`)}
  bulkActions={(selected, clear) => <Button onClick={() => { ship(selected); clear(); }}>Mark shipped</Button>}
/>
```

`DataTable` includes:

- global search, and per-column text, select and range filters
- multi-column sort with Shift-click
- column show and hide
- row selection and bulk actions
- export of the selected rows or of all filtered results to CSV, JSON or Excel (`.xlsx`), and print
- chips for the active filters, with **Clear all filters**
- an optional sticky header (`stickyHeader`)
- sideways scrolling inside its card on narrow screens

When the data is on a server, use `useServerTable` with `ServerTable`. Search, filters, sorting and paging then run in your API, and the table handles loading, empty and error states:

```tsx
const table = useServerTable<Customer>({ url: '/api/customers', pageSize: 25, filters: { status: '' } });

<ServerTable table={table} columns={columns} rowKey={(r) => r.id} caption="Customers" />
```

`/ui/data-tables` shows both kinds on the same 200 records. The request and answer format, and how to swap the mock for your API, are in [docs/data-table-api.md](docs/data-table-api.md).

## 21. Charts

The charts are SVG components that take their colors from the theme's chart palette (`--color-chart-1` to `--color-chart-8`). They follow dark mode and RTL, and they have tooltips, legends and a hidden data table for screen readers.

```tsx
import { LineChart, BarChart, PieChart } from '@/plugins/charts/Charts';

<LineChart
  title="Revenue"
  labels={['Apr', 'May', 'Jun', 'Jul']}
  series={[{ name: 'This year', data: [42, 51, 48, 63] }, { name: 'Last year', data: [35, 40, 44, 50] }]}
  area
  format={(v) => `₹${v} L`}
/>
<BarChart title="Orders by region" labels={['North', 'South', 'East', 'West']} series={[{ name: 'Orders', data: [120, 210, 90, 160] }]} horizontal />
<PieChart title="Payment methods" data={[{ label: 'UPI', value: 58 }, { label: 'Cards', value: 24 }, { label: 'COD', value: 18 }]} innerRatio={0.6} />
```

Also available: `PolarAreaChart`, `RadarChart`, `ScatterChart` (with bubbles), `GaugeChart`, `FunnelChart` and `Sparkline`. **UI kit → Charts** (`/ui/charts`) shows them all with options.

## 22. Plugins

The plugin explorer at **UI kit → Plugins** (`/ui/plugins`) lists 54 plugins. Each one has a live demo, configuration options, API, usage and source code.

| Category | Plugins |
|---|---|
| Date and time | DatePicker, MonthPicker, YearPicker, TimePicker, TimeRangePicker, Calendar |
| Inputs | ColorPicker, Autocomplete (async), MultiSelect, TagInput, Uploader and UploadModal |
| Editors | RichTextEditor (sanitized HTML), CodeEditor |
| Media | ImageCropper, ImageViewer, ImageGallery (grid, masonry, lightbox), SwipeViewer |
| Boards and trees | `useDnd` drag and drop, KanbanBoard, TreeView, EventCalendar, FileManager |
| Builders and tools | ImportWizard, FilterBuilder, DashboardGrid, FormBuilder, QrCode and Barcode, SignaturePad, OrgChart, ResourceScheduler, SplitPane, VirtualList, `emailHtml`, FlowBuilder, SeatMap |
| Notifications and dialogs | NotificationCenter, `useDialogs` (confirm, prompt, alert), toast manager, MessageText |
| Charts | Line, area, bar, pie, donut, polar area, radar, scatter, bubble, gauge, funnel, sparkline, heatmap, treemap, candlestick |
| Maps and flags | WorldMap, IndiaMap, VectorMap, Flag |
| Data | DataTable |

```tsx
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { KanbanBoard } from '@/plugins/kanban/KanbanBoard';
import { RichTextEditor } from '@/plugins/editor/RichTextEditor';

const dialogs = useDialogs();
if (await dialogs.confirm({ title: 'Delete 3 invoices?', confirmLabel: 'Delete' })) remove();

<RichTextEditor value={html} onChange={setHtml} minHeight="16rem" />
<KanbanBoard columns={columns} cards={cards} onChange={setCards} onCardClick={open} />
```

### Image gallery

**UI kit → Image gallery** (`/ui/gallery`) shows three variations built from one component, each in its own tab:

- **Grid gallery**: equal tiles in 2 to 5 columns and a choice of tile shapes, with category filters, captions, a loading skeleton and an empty state. A second demo adds selection mode (select, select all, delete) and image upload.
- **Masonry gallery**: each picture keeps its own shape. Pictures go into the shortest column in order, and their width and height reserve the space, so nothing jumps while they load.
- **Lightbox gallery**: a featured picture with thumbnails that opens the full lightbox. It has previous and next buttons, a counter, zoom, swipe, thumbnails, download, full screen and a details panel.

Lightbox keys: ← and → move between pictures, Esc closes, + and − zoom (0 resets), I shows details, F switches to full screen and R rotates. On phones, swipe to move and double-tap to zoom.

```tsx
import { ImageGallery } from '@/plugins/gallery/ImageGallery';

<ImageGallery images={photos} layout="grid" columns={4} showFilters showCaptions enableLightbox />
<ImageGallery images={photos} layout="masonry" columns={3} spacing="lg" radius="lg" />
<ImageGallery images={photos} selectable onUpload={addFiles} selectionActions={(ids, clear) => <DeleteButton ids={ids} onDone={clear} />} />
```

| Option | Values | Default |
|---|---|---|
| `layout` | `'grid'`, `'masonry'` | `'grid'` |
| `columns` | 1 to 5 (fewer on small screens) | 4 |
| `spacing` | `'none'`, `'sm'`, `'md'`, `'lg'` | `'md'` |
| `radius` | `'none'`, `'sm'`, `'md'` (theme card radius), `'lg'`, `'full'` | `'md'` |
| `aspect` (grid) | `'square'`, `'4/3'`, `'3/2'`, `'16/9'`, `'3/4'` | `'4/3'` |
| `showCaptions` | `true`, `false`, `'overlay'`, `'below'` | `true` |
| `showFilters`, `defaultCategory` | boolean, category name | `false`, `'All'` |
| `enableLightbox`, `lightbox` | boolean; `{ thumbnails, loop, download, details, fullscreen }` | `true` |
| `selectable`, `onSelectionChange`, `selectionActions` | selection mode and the buttons shown while pictures are selected | off |
| `onUpload` | `(files: File[]) => void`; adds an Upload button | none |
| `loading`, `skeletonCount`, `emptyState` | loading skeletons and a custom empty state | off |

Each image is `{ id, src, thumb?, alt, title?, description?, category?, tags?, width, height }`. Tiles show `thumb` and the lightbox shows `src`. `width` and `height` are the picture's real size and are used to reserve space. The building blocks (`GalleryGrid`, `GalleryMasonry`, `GalleryLightbox`, `GalleryFilter`, `GalleryToolbar`, `GalleryEmptyState`) are in `src/plugins/gallery/` for custom layouts. The demo pictures in `galleryImages.ts` are original SVG illustrations drawn in code, so they work offline and include no third-party photos. Replace them with your own URLs. No extra dependency is needed.

### Carousel, media player, tour and chat widget

| Plugin | Import | Docs |
|---|---|---|
| `Carousel` | `@/plugins/carousel/Carousel` | `/ui/plugins/carousel` |
| `MediaPlayer` | `@/plugins/media/MediaPlayer` | `/ui/plugins/media-player` |
| `Tour` | `@/plugins/tour/Tour` | `/ui/plugins/tour` |
| `ChatWidget` | `@/plugins/chat/ChatWidget` | `/ui/plugins/chat-widget` |

The sample video in `public/assets/media/` and the audio tunes were made for this template, so you can keep or delete them.

### Map markers, routes and providers

`WorldMap` and `IndiaMap` take `markers` (with an optional `popup`) and `routes`. They need no key and no network. `/ui/maps` shows every option.

To show a street map from a provider, use `MapEmbed` and set one variable in `.env.local`:

```bash
VITE_MAP_EMBED_URL="https://maps.yourdomain.com/embed?lat={lat}&lon={lon}"
```

`{lat}` and `{lon}` are replaced with the position. The address must start with `https://`. When the variable is missing, `MapEmbed` shows the built-in map of India. Values that start with `VITE_` are visible to every visitor, so do not put a secret key there. If your provider needs a key in the address, restrict that key to your domain. If your site sends a Content-Security-Policy header, allow the provider in `frame-src`.

### Maps and flags

Map shapes and flags come from public data, converted once into the template's own files:

- **World**: Natural Earth, India point of view, so India's borders follow India's official map.
- **India**: all 36 states and union territories, as on Survey of India maps.
- **Flags**: 258 SVG flags in `public/flags/`, from flag-icons 7.8.0 plus the Canada flag fix of 16 Dec 2026 (commit `6ab5517`).

Safari can draw detailed flags such as Spain, Portugal and Malta with glitches at sizes that are a multiple of 12 px (12, 24, 36). This is a Safari bug that the SVG files cannot fix. Use a nearby size such as 13 px or 20 px. Recent upstream changes and how each was handled are on the **Third-party updates** page (`/legal/updates`).

Sources and licences are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). To rebuild the data, put the downloads in `.data-downloads/` and run `python -I tools/geo/build.py .data-downloads`.

## 23. Writing your own plugin

A plugin is a folder in `src/plugins/` with a React component or hook that uses theme tokens for its colors. Here is an example star-rating input:

```tsx
// src/plugins/rating/StarInput.tsx
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface StarInputProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  label?: string;
}

export function StarInput({ value, onChange, max = 5, label = 'Rating' }: StarInputProps) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} of ${max}`}
          onClick={() => onChange(n)} className={cn('rounded-control p-0.5', n <= value ? 'text-warning' : 'text-fg-subtle')}>
          <Icon name="star" className={n <= value ? 'fill-current' : undefined} />
        </button>
      ))}
    </div>
  );
}
```

To list it in the plugin explorer, add a `ComponentDoc` to a file in `src/documentation/plugins/` and include it in `src/documentation/plugins/index.ts`:

```tsx
{
  slug: 'star-input',
  name: 'Star input',
  category: 'Inputs',
  icon: 'star',
  description: 'Pick a rating with the mouse or keyboard.',
  importCode: "import { StarInput } from '@/plugins/rating/StarInput';",
  source: 'src/plugins/rating/StarInput.tsx',
  examples: [{ title: 'Basic', render: () => <StarDemo />, code: '<StarInput value={v} onChange={setV} />' }],
  props: [{ name: 'max', type: 'number', default: '5', description: 'Number of stars.' }],
}
```

Plugin guidelines:

- Use only theme tokens, never fixed colors.
- Use logical properties (`ms-`, `ps-`, `start-`) so RTL works.
- Support the keyboard.
- Keep it free of outside libraries.
- Use the shared hooks (`useFloating` for popovers, `useFocusTrap`, `useDismiss`) instead of writing your own.

## 24. Adding pages

1. Create the page component with a default export:

```tsx
// src/pages/reports/StockAgeingPage.tsx
import { PageHeader } from '@/components/navigation/PageHeader';

export default function StockAgeingPage() {
  return (
    <>
      <PageHeader title="Stock ageing" description="How long stock has been sitting in each warehouse." breadcrumbs={[{ label: 'Reports' }, { label: 'Stock ageing' }]} />
      ...
    </>
  );
}
```

2. Register it in `src/configuration/pages.ts`. The route, lazy loading, page title, command palette search and page explorer entry are all created from this:

```ts
{
  path: '/reports/stock-ageing',
  title: 'Stock ageing',
  category: 'Reports',
  description: 'How long stock has been sitting in each warehouse.',
  icon: 'package',
  keywords: ['inventory', 'aging'],
  load: () => import('@/pages/reports/StockAgeingPage'),
},
```

3. Add it to the menu in `src/configuration/navigation.ts` (see [section 14](#14-sidebar-configuration)).

Notes:

- Use `layout: 'auth'` or `layout: 'blank'` for pages without the app shell.
- Use `hidden: true` for detail pages that should not appear in menus or search.
- For a detail view, read an id from the query string, for example `?id=…` with `useSearchParams`.

## 25. Adding components

1. Put the component in the matching folder of `src/components/`. Use theme tokens and the `cn()` helper, and pass through `className`:

```tsx
// src/components/data/Stat.tsx
import { cn } from '@/utilities/cn';

export function Stat({ label, value, className }: { label: string; value: string; className?: string }) {
  return (
    <div className={cn('rounded-card border border-border bg-surface p-4', className)}>
      <p className="text-sm text-fg-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-fg">{value}</p>
    </div>
  );
}
```

2. Document it by adding a `ComponentDoc` in `src/documentation/components/*.tsx`. It appears in the component explorer automatically, with the HTML tab and the dark preview.

## 26. Adding icons

Add one line to a file in `src/icons/categories/`. Any exported array there is registered automatically:

```ts
import { circle, path } from '../registry/draw';
import { defineIcons } from '../registry/types';

export const myIcons = defineIcons('general', [
  ['target-dot', circle(12, 12, 9) + path('M12 8v8M8 12h8'), ['aim', 'goal']],
]);
```

Rules for new icons:

- Use a unique kebab-case name.
- Stay inside the 24 × 24 grid.
- Draw with the 2 px stroke style.
- Use `defineSymbols()` when an icon needs a label, a description and usage notes.

To catch unknown icon names in your files, run `python -I tools/check-icons.py src/pages/my-folder/*.tsx`.

## 27. Responsive design

The layout is mobile-first with Tailwind breakpoints (`sm` 640 px, `md` 768 px, `lg` 1024 px, `xl` 1280 px, `2xl` 1536 px).

| Screen | Behavior |
|---|---|
| Phones | The sidebar is a slide-in drawer; wide tables scroll inside their card; chat and mail show one panel at a time |
| Tablets | The horizontal menu folds into the drawer; wide tables and the Gantt chart scroll sideways inside their card |
| Desktops | Full sidebar or compact rail; boxed width caps content on very wide screens |

Tips:

- Inside grids, use `grid-cols-[minmax(0,1fr)_20rem]` rather than `1fr`, so long content cannot push the page wider than the screen.
- Add `min-w-0` to flex children that hold truncated text.
- Test pages at 375 px. Every page in the template is checked for sideways scrolling at that width.

## 28. Accessibility

The template targets WCAG 2.1 AA:

- **Semantics**: landmarks (`header`, `nav`, `main`, `aside`), a skip link, and a heading order on every page.
- **Keyboard**: everything works by keyboard. Menus, tabs, listboxes, date grids and the command palette follow the WAI-ARIA patterns (arrow keys, Home and End, Escape).
- **Focus**: dialogs and drawers trap focus and return it to the trigger. Focus rings are always visible.
- **Labels**: icon-only buttons have labels. Form errors are linked with `aria-describedby`, and the first invalid field gets focus.
- **Announcements**: toasts and live regions announce changes, and charts include a data table for screen readers.
- **Color**: every text and background token pair meets AA contrast (4.5:1, or 3:1 for large text and focus rings) in all six themes, light and dark. `npm test` fails if a change breaks this, and `npm run contrast` lists any pair below the minimum.
- **Screen-reader text**: `.sr-only` is pinned to the start edge, so hidden labels inside scrolling tables never widen the page.
- **Motion**: animations respect `prefers-reduced-motion`.

When you build new UI, use the existing components. They already handle these details.

## 29. RTL

Switch direction in the customizer or from code: `update({ direction: 'rtl' })`. This sets `<html dir="rtl">`, and the whole UI mirrors, including the sidebar, drawers, menus, charts, the date picker and the Gantt chart.

To keep it working in your own code:

- Use logical utilities: `ms-*` and `me-*` instead of `ml-*` and `mr-*`, `ps-*` and `pe-*`, `start-*` and `end-*`, `text-start` and `text-end`, `border-s` and `border-e`.
- For icons that point a direction, add `rtl:-scale-x-100`.
- The component explorer's preview has an RTL switch for checking one example.

## 30. Troubleshooting

| Problem | Fix |
|---|---|
| `npm run dev` says the port is in use | Stop the other server, or run `npm run dev -- --port 5174` |
| A color class like `bg-blue-500` does nothing | The default palette is off on purpose. Use a theme token such as `bg-primary` or `bg-info` |
| An icon renders empty | Check the name in the icon explorer, or run `python -I tools/check-icons.py <file>` |
| A new page shows "Page not found" | Add it to `src/configuration/pages.ts`, and give the component a default export |
| A menu item does not appear | Its `path` must match a registered page exactly |
| Dates are a day off | Avoid `toISOString().slice(0, 10)` for local dates. Use `isoDate()` from `src/pages/business/data.ts` or `formatDate()` |
| The page scrolls sideways on phones | Look for `grid-cols-[1fr_…]`, a `grid` with no columns set, fixed widths or long words. Use `grid-cols-[minmax(0,1fr)]`, `min-w-0` and `truncate` or `break-words` |
| Theme or layout looks wrong after an update | Clear the `codescrab:*` keys in localStorage, or click Reset in the customizer |
| Deep links give 404 on the server | Configure the host to serve `index.html` for unknown paths (see [section 8](#8-production-build)) |

## 31. Development guidelines

- **TypeScript strict**: no `any`; `npm run typecheck` must pass, and unused code fails the build.
- **Styling**: Tailwind utilities with theme tokens only, and logical properties for RTL. Do not write CSS for one-off styling.
- **Components**: function components, props interfaces exported, `className` passed through, and sensible defaults.
- **State**: local state first. Module stores (`useSyncExternalStore`) for data shared between pages.
- **Pages**: one default export per file, registered in `pages.ts`, starting with `PageHeader`.
- **Copy**: plain, short UI text in sentence case. Errors say what to do ("Enter a valid email address.").
- **Demo data**: placeholders only (`@yourdomain.com`, `+91 9876XXXXXX`, "Your Company/Business Name"), with no real brands.
- **Before you commit**: run `npm test` and `npm run build`, check the page at 375 px in dark mode and in RTL, and check that it works with the keyboard.

## 32. Roadmap

- Optional backend adapters (REST and GraphQL examples) to replace the sample stores.
- Translations for the text inside the sample pages (menus, titles and shared controls are done).
- More dashboard variants and page templates.

See [DEVELOPMENT_CHECKLIST.md](DEVELOPMENT_CHECKLIST.md) for the status of each phase.

## 33. Sample pages and their data

These pages work fully in the browser with fictional data. Changes stay in memory, so a page reload restores the samples. Nothing is sent to a server.

| Page | Route | Data to replace |
|---|---|---|
| Task manager | `/business/tasks` | `Task` and `saveTask()` in `src/pages/business/data.ts` |
| To-do list | `/apps/todo` | `TodoList`, `TodoItem` and `todoStore` in `src/pages/apps/todo.ts` |
| Chat, full page | `/apps/chat` | `Conv` and `Msg` in `src/pages/apps/chatConversation.ts`; samples in `ChatPage.tsx` |
| Chat widget | `/apps/chat-widget` | `respond` prop; sample answers in `src/pages/apps/chatScript.ts` |
| Search home, web results | `/search`, `/search/results?q=` | `src/pages/search/results.json` and `searchResults()` in `search.ts` |
| Ratings and reviews | `/pages/reviews` | `src/pages/feedback/reviews.json` (type `Review`) |
| Teams, profile layouts | `/business/teams`, `/users/profiles` | `TEAMS` and `EMPLOYEES` in `src/pages/business/data.ts` |
| API data tables | `/ui/data-tables` | see [docs/data-table-api.md](docs/data-table-api.md) |
| Pricing | `/pages/pricing` | `PLANS` and `ROWS` in `src/pages/site/PricingPage.tsx` |
| Widgets | `/dashboards/widgets` | figures inside `src/pages/dashboards/WidgetsPage.tsx` |
| Landing pages | `/landing/saas`, `/landing/agency`, `/landing/app`, `/landing/contact` | text inside each page; shared sections in `src/pages/landing/kit.tsx` |

### Business modules, tools and workspace

Everything runs in the browser. Items marked "saved" stay in this browser after a reload (`createStore` in `src/utilities/store.ts`). To connect a server, replace the store in the data file with your API calls. The pages do not change.

| Module | Routes | Data and rules |
|---|---|---|
| CRM | `/crm/leads`, `/pipeline`, `/follow-ups` | `src/pages/crm/data.ts` |
| HR | `/hr/attendance`, `/leave`, `/payroll`, `/hiring`, `/org-chart` | `src/pages/hr/data.ts`; salary and tax rules in `pay.ts` |
| Point of sale | `/pos/billing`, `/pos/sales` | `src/pages/pos/data.ts` (saved); GST and rounding in `bill.ts` |
| Bookings | `/bookings/calendar`, `/bookings/list`, `/book` | `src/pages/bookings/data.ts`; free times in `slots.ts` |
| School | `/school/students`, `/timetable`, `/results`, `/fees` | `src/pages/school/data.ts` |
| Hospital | `/hospital/patients`, `/appointments`, `/beds`, `/prescriptions` | `src/pages/hospital/data.ts` |
| Online store | `/shop`, `/shop/cart`, `/shop/checkout` | products and orders of the e-commerce module; cart in `src/pages/shop/cart.ts` (saved) |
| Workspace | `/workspace/*` | API keys, plan and emails are saved; `audit()` in `src/services/audit.ts` writes the log |

### Industry pages

| Page | Routes | Data and rules |
|---|---|---|
| Portfolio | `/portfolio/classic`, `/creative`, `/case-studies`, `/minimal`, `/project/:slug` | `src/pages/portfolio/data.ts`; one list of projects for all four layouts |
| Market | `/market/overview`, `/watchlist`, `/asset/:symbol`, `/portfolio`, `/alerts` | `src/pages/market/data.ts`; prices are invented and move in the browser |
| News feed | `/apps/feed` | `src/pages/feed/data.ts` (saved) |
| AI chat | `/apps/ai-chat` | `src/pages/assistant/data.ts` (saved); answers in `src/services/assistant.ts` |
| Building projects | `/real-estate/projects`, `/:slug` | `src/pages/realestate/data.ts` |
| Cinema | `/cinema`, `/cinema/halls` | `src/pages/cinema/data.ts` (saved); halls are seat plans |
| Bus | `/bus` | `src/pages/bus/data.ts` (bookings saved); buses are seat plans |
| Classifieds | `/classifieds`, `/classifieds/ad/:id`, `/classifieds/manage` | `src/pages/classifieds/data.ts` (saved); the public site and the admin page share one list |
| Workflow studio | `/workflows`, `/workflows/:id` | `src/pages/workflows/data.ts` (saved) |
| Flow builder | `/tools/flow-builder` | `src/plugins/flow/flow.ts` |

**Connect an AI model.** Replace the body of `streamReply()` in `src/services/assistant.ts` with a call to your own server and yield the text as it arrives. The file has an example. Keep the provider's key on the server, never in this project.

**Connect real prices.** Fill `quotes` and return candles from `series()` in `src/pages/market/data.ts`. Remove `startFeed()` and the "Simulated data" note when the prices are real.

The JSON these builders save:

```ts
// Seat plan (src/plugins/seats/seats.ts), used by the hall builder, cinema and bus
{ version: 1, id, name, front: 'screen' | 'driver',
  types: [{ id, label, price, kind: 'seat' | 'accessible' | 'blocked', tone: 1 to 5 }],
  rows: [{ label: 'A', cells: [{ id: 'A1', type: 'standard' }, null /* aisle */] }] }

// Flow (src/plugins/flow/flow.ts)
{ version: 1, name, fields: [{ key, label, type }],
  nodes: [{ id, type, x, y, label, branches?: [{ id, label, when /* rules */, fallback? }] }],
  edges: [{ id, from, port /* 'out', a branch id, 'approved' or 'rejected' */, to }] }

// Workflow (src/pages/workflows/data.ts)
{ id, name, status, owner, updated, fields, steps: [{ id, type, name, config, when?, yes?: [], no?: [] }] }
```

Workflows and flows are only simulated: a test run shows what would happen and sends nothing. Bookings, uploads and enquiries stay in the browser, and booking references are made up.

Know the limits before you go live:

- The tax, provident fund and allergy rules are examples, not professional advice. Check them for your business.
- Role-based access hides pages and buttons. Your server must check every request again.
- API keys, webhook messages, payments and emails are simulated. No request leaves the browser.
- Ask a native speaker to review the translations in `src/i18n`.

### Installable app

`npm run build` includes `public/sw.js` and `public/manifest.webmanifest`. It works on https and on localhost, not in the development server. Change the name, colours and icons in the manifest, and raise `VERSION` in `sw.js` when you want to delete old copies. Requests to `/api` are never saved.

### Starter version

`npm run starter -- ../my-app` copies the layouts, components, themes, icons and plugins without the sample pages. Then run `npm install` and `npm run dev` in the new folder.

### Data structures

```ts
// Task manager
{ id, title, projectId, assignee, status: 'todo' | 'doing' | 'review' | 'done',
  priority: 'low' | 'medium' | 'high' | 'urgent', dueIn /* days from today */, estimate, labels, description?, updatedAt? }

// To-do list
{ id, name, icon, shared?, items: [{ id, title, done, priority: 'low' | 'medium' | 'high', category, dueIn /* or null */, notes? }] }

// Chat conversation
{ id, name, group? /* names */, online, unread, muted?, messages: [{ id, from, text, at, file?, image?, system? }] }

// Search result
{ id, type: 'web' | 'news' | 'image' | 'video', title, url, category, description, date?, duration?, image? }

// Review
{ id, author, rating /* 1 to 5 */, title, body, date, subject?, kind?: 'product' | 'service', verified?, helpful?, reply? }
```

### How they behave, and what is simulated

- **Task manager**: drag cards between columns, or focus a card, press Space and use the arrow keys. Filters and counts update together.
- **To-do list**: deleted items can be restored from **Recently deleted** until the page is reloaded.
- **Chat**: replies and typing are scripted, and the call window is a demo. No call is made. The options button (three dots) searches, exports (JSON, TXT, CSV), mutes, marks as read or unread, clears and closes a conversation. Muting stops the pop-up for new messages. These choices last until the page is reloaded.
- **Chat widget**: answers come from a script. It is not an AI service or a support agent. Return your own answer from `respond`, which may be async.
- **Search**: ranks 44 local records. It is not a web search. Recent searches are kept in the browser.
- **Reviews, contact and message forms**: they validate, then show a success message. Nothing is sent.
- **Pricing**: the buttons open a demo dialog. No payment is taken.

## 34. License

To be decided by the project owner. Until then, all rights in the template's own code are reserved by the owner.

The app has three Legal pages:

| Page | Path | Shows |
| --- | --- | --- |
| License | `/legal/license` | The template's licence status and a summary of every included licence |
| Third-party notices | `/legal/third-party` | Copyright notices and full licence texts for libraries and data |
| Third-party updates | `/legal/updates` | Upstream changes (last 12 hours, 24 hours, 7 days, all) and how each was handled |

Their data is in `src/pages/legal/data.ts`. The same notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). When you pull an upstream change, add it to `UPDATES` and set `LAST_CHECKED` in that file.
