# CodeScrab Admin: Development Checklist

Tracks progress against `codescrab-admin-master-plan.md` (section 21 phases and section 22 acceptance criteria).
Legend: `[x]` done · `[~]` partly done · `[ ]` not started.

## Phase status

| Phase | Scope | Status |
|---|---|---|
| 1 | Project setup, Tailwind configuration, theme system, design tokens, folder structure | **Done** (2026-12-15) |
| 2 | Main layouts, sidebar, navbar, footer, navigation, responsive behavior | **Done** (2026-12-15) |
| 3 | Core component library and component explorer | **Done** (2026-12-16) |
| 4 | Custom SVG icon library (1000+) and icon explorer | **Done** (2026-12-16), flags and maps included |
| 5 | Custom plugins: date picker, calendar, data tables, charts, file manager | **Done** (2026-12-16) |
| 6 | Dashboard pages and analytics interfaces | **Done** (2026-12-16) |
| 7 | Authentication, user management, profile, account pages | **Done** (2026-12-16) |
| 8 | Complete e-commerce module | Done |
| 9 | Blog, CMS, business management modules | Done |
| 10 | Communication, project management, additional pages | Done |
| 11 | Page, plugin and layout explorers; complete documentation | Done |
| 12 | Testing, accessibility, responsive testing, performance, production build | Done |

## Phase 1 details

- [x] Vite 8 + React 19 + TypeScript 7 + Tailwind CSS 4 (`@tailwindcss/vite`), `@/` path alias
- [x] Scripts: `dev`, `build` (typecheck + Vite build), `preview`, `typecheck`
- [x] Folder structure from section 17 / 20 (`src/components`, `layouts`, `pages/*`, `plugins/*`, `icons/*`, `themes`, `hooks`, `utilities`, `services`, `documentation`, `examples`, `types`, `configuration`, `styles`; root `examples/`, `tests/`, `public/assets/`)
- [x] Shared token contract `src/themes/tokens.css` (brand, secondary, status, light/dark, neutral scale, surfaces, text, sidebar, navbar, chart series, fonts, radius, shadows, layout sizes)
- [x] Tailwind default color palette removed, so components can only use theme tokens
- [x] Four theme files with light and coordinated dark token sets: `ocean-blue.css` (default), `emerald-grove.css`, `violet-nova.css`, `amber-sunset.css`
- [x] Themes switch via `data-theme` on `<html>`; mode via `data-mode`; `dark:` variant bound to `data-mode`
- [x] Light / dark / system modes, live OS-change tracking in system mode
- [x] Persistence in localStorage with validation and Ocean Blue fallback; pre-paint script in `index.html` (no flash); cross-tab sync
- [x] Optional custom accent color derived into the full primary token set, without changing the four presets
- [x] Header theme switcher (name, swatch preview, selected state, keyboard support) and mode toggle
- [x] Theme preview page: theme cards, custom accent, side-by-side samples of all four themes in light or dark, token reference, typography scale
- [x] Centralized theme config (`src/configuration/theme.config.ts`) and route config (`src/configuration/routes.tsx`)
- [x] Production build succeeds (`npm run build`)
- [x] Verified in the browser: theme switch without reload, dark mode, persistence after refresh, no console errors

### Notes and decisions

- Amber Sunset uses a dark foreground on its primary (#D97706) because white text only reaches 3.2:1 contrast.
- A few UI glyphs needed by the theme controls live in `src/icons/ui-glyphs.tsx`; they moved into the central icon registry (done).
- Sidebar and navbar color options were added in Phase 2 as `data-bar` token overrides (see `src/themes/bar-variants.css`).

## Phase 2 details

- [x] Page registry `src/configuration/pages.ts` (title, category, description, icon, keywords, lazy loader); routes generated from it in `routes.tsx`, grouped by layout (app / auth / blank), with a route error screen
- [x] Central navigation tree `src/configuration/navigation.ts` with the full planned site map; menus only show links whose page is registered, so there are no dead links while phases are in progress
- [x] Layout settings (`layout.config.ts` + `LayoutProvider` + `useLayout`): vertical/horizontal, sidebar color, navbar color, compact sidebar, fixed/static sidebar, fixed navbar, fixed footer, full-width/boxed, LTR/RTL; validated, persisted, RTL applied before first paint
- [x] Sidebar and navbar color options as token overrides (`src/themes/bar-variants.css`: theme default, light, dark, brand), working in all themes and modes
- [x] Vertical sidebar: logo, menu search (Enter opens first match), nested groups with animated expand/collapse and auto-open of the active branch, active states, badges, user profile, footer, collapse button
- [x] Compact sidebar: icon rail with hover/focus fly-outs for labels and sub-menus
- [x] Mobile: off-canvas drawer for both layouts, overlay, Escape, closes on navigation, scroll lock
- [x] Navbar: sidebar toggle, search (opens palette), appearance toggle, RTL toggle, theme switcher, notification center (unread count, mark read, dismiss), customizer, user menu
- [x] Horizontal layout with dropdowns and mega menus (columns built from nested groups)
- [x] Footer with optional fixed position
- [x] Global command palette (Ctrl+K): pages, themes, modes, layout actions; ranked results, keyboard navigation
- [x] Customizer drawer and Layout settings page (shared `LayoutOptions`, live layout diagram, copy settings JSON, reset)
- [x] Breadcrumbs and `PageHeader` built from the navigation tree; skip link; document titles per page
- [x] Authentication layout (split brand panel + form column), used from Phase 7
- [x] Icon registry started (`src/icons`): `<Icon>` component, registry with categories and tags, `iconToSvg()` for copy/export; about 75 original icons so far
- [x] Pages: Getting started, Theme preview (now inside the shell), Layout settings, Empty page
- [x] Production build succeeds; checked in the browser: vertical, compact + dark sidebar + RTL, horizontal + dark navbar + mega menu, brand sidebar on mobile drawer, command palette, no console errors

### Notes

- A dev server that was already running while new files were added may serve stale Tailwind CSS (some new classes missing). Restarting `npm run dev` fixes it; production builds are not affected.

## Phase 3 details

- [x] Buttons (`components/buttons`): `Button` (8 tones, solid/outline/soft/ghost/link, xs–xl, 4 shapes, icons, icon-only, loading, block), `ButtonGroup`, `SegmentedControl`, `DropdownButton`, `SplitButton`, `FloatingActionButton` (speed dial)
- [x] Forms (`components/forms`): `Field` (label, hint, error, success, required/optional, horizontal), `Input`, `PasswordInput`, `FloatingInput`, `Textarea` (auto-resize, counter), `Select` (single/multiple), `InputGroup`, `Checkbox` (indeterminate), `Radio`, `ChoiceGroup`, `Switch`, `Range`, `FileInput`, `Dropzone` (drag and drop, type/size/count checks, previews, progress, remove), `FormWizard`
- [x] Validation (`forms/validation.ts`): `useForm` hook, rule builders (required, email, length, pattern, min/max, url, Indian mobile, matches, custom), `passwordStrength`
- [x] Feedback: `Alert` (4 styles, dismiss, actions), `Badge` (dot, icon, removable), `Indicator`, `Progress` (striped, animated, indeterminate), `ProgressRing`, `Spinner`, `Skeleton`, `EmptyState`, toast system (`ToastProvider` + `useToast`, 6 positions, actions, pause on hover)
- [x] Overlays: `Modal` (5 sizes, focus trap, scroll lock, animations), `ConfirmDialog`, `Drawer` (4 edges, RTL-aware), `Tooltip`, `Popover` (click/hover), `Dropdown` and `ContextMenu` with full keyboard support
- [x] Navigation: `Tabs` (line, pills, enclosed, segmented, vertical), `Accordion` (3 styles, single/multiple), `Pagination` (numbered, rounded, simple), `Stepper` (horizontal, vertical, progress), `Breadcrumbs`
- [x] Data display: `Card`, `StatCard`, `Table` (sort, select, striped, dense, bordered, sticky header, hidden columns, cards on phones), `Avatar`, `AvatarGroup`, `Timeline`, `Rating` (half stars, keyboard), `ListGroup`, `CodeBlock` (highlighting, copy, line numbers), `Kbd`
- [x] Shared utilities: `utilities/format.ts` (INR currency, numbers, bytes, dates, initials), `hooks/useFocusTrap.ts` (focus trap, scroll lock), animation tokens in `styles/animations.css`; about 30 more icons
- [x] Component explorer: `/ui/components` (search + category filter) and `/ui/components/:slug` for 38 components. Each page: import line, live examples with Preview / TSX / HTML tabs, per-preview dark mode and RTL switch, interactive playground with generated code (Button, Alert, Badge, Input), props table, accessibility notes, on-page contents, previous/next
- [x] Page registry supports hidden detail routes (`hidden: true`) that stay out of menus and search
- [x] Production build succeeds; browser-checked: all 38 component pages render without errors, HTML tab output, playground code updates, modal focus trap/Escape/focus return/scroll lock, toast, tooltip placement and aria-describedby, form validation focus and messages, wizard step validation, dark preview, phone layout (stepper, stacked table cards), no console errors

## Phase 4 details

- [x] Icon tooling: drawing helpers (`icons/registry/draw.ts`: shapes, polygons and stars, arcs, rotation, corner badges), 42 categories (`icons/registry/categories.ts`), category files auto-registered with `import.meta.glob`, duplicate-name warning in development
- [x] 1,328 unique original icons on one 24 × 24 grid (stroke 1.75, round caps) across 42 categories: general, navigation, arrows, dashboard, users, account, business, finance, e-commerce, products, payments, analytics, statistics, communication, email and chat, notifications, support, calendar and time, files, media, text editor, security, settings, development, database, cloud and network, devices, social, education, healthcare, travel, food, logistics, marketing, maps, weather, shapes, misc, India, Indian finance, Indian culture, religion
- [x] Every icon: width/height via `size`, `currentColor`, stroke or fill style, adjustable `strokeWidth`, accessible `label` (role=img + title) or decorative (aria-hidden), same viewBox, inline rendering, `iconToSvg()` for export
- [x] India pack: ₹ in a UI (stroke) and a standalone (fill) version plus 31 rupee/finance glyphs (UPI, GST, TDS, PAN, KYC, EMI, FD, SIP...), Ashoka Chakra (24 spokes), monochrome Tiranga in 3:2, national flower/bird/tree/fruit/animal, transport (auto-rickshaw, cycle-rickshaw, bullock cart, trains, metro card), postal (pillar box, speed post, PIN code, postcard, money order), public services (EVM, voter ink, LPG, ration card, 112, 108, panchayat, court, toll plaza), culture and heritage (diya, rangoli, kolam, toran, instruments, food, monuments)
- [x] Religion symbols with label, description, usage guidance and source: Baháʼí, Buddhist, Christian, Hindu (Om, Unicode glyph), Islamic (crescent and star, labelled as associated, not official), Jain (Ahimsa hand, labelled as part of the emblem), Jewish (Star of David, menorah), Sikh (Ik Onkar, Unicode glyph), Shinto, Taoist, Zoroastrian; neutral labelled icons for folded hands, interfaith, other or unlisted faiths and "no religion / prefer not to say"; places of worship for each. Listed alphabetically, no ranking
- [x] Icon explorer `/ui/icons`: grid and list views, search (name, tags, labels), category filter with counts, size, stroke and color controls, "show more" paging, detail panel (large preview on a grid, 16–48 px sizes, metadata and usage notes, tags), React and SVG source, copy SVG, copy JSX, download .svg; search, category and selected icon kept in the URL
- [x] Build splits the icon library and React into their own cached chunks (no chunk over 500 kB)
- [x] Browser-checked: 1,328 icons render with no SVG or console errors and no duplicate names, India and religion sets reviewed visually, detail panel, copy SVG toast, Escape close, list view, dark mode, phone layout without horizontal scroll
- [x] Flags for all 249 ISO 3166-1 entries plus EU, UN, ASEAN, Arab League, the UK nations and Kosovo (`public/flags/`, `Flag`, `countryName()` from Intl), from lipis/flag-icons (MIT)
- [x] World map from Natural Earth's India point of view (public domain) and India map of 28 states and 8 UTs from INDIAN-SHAPEFILES (MIT), both converted by `tools/geo/build.py`; India's outline checked to include the whole of Jammu and Kashmir and Ladakh (Survey of India). Notices in `THIRD_PARTY_NOTICES.md`
- [x] `VectorMap` engine: quantile or linear choropleth with legend, tooltip, selection with zoom to region, markers by longitude and latitude, zoom and pan, labels, keyboard navigation; `WorldMap` and `IndiaMap` load their shapes in a separate chunk
- [x] Browser-checked: all 258 flags load, flag search and filters, India map selection and details, world map zoom to India

### Notes

- Copying used a textarea fallback that moved focus to the page body, so Escape no longer reached an open drawer. `copyText()` now puts focus back where it was.
- Om and Ik Onkar are rendered from the real Unicode characters in a system font rather than redrawn by hand, so their shape follows the installed Devanagari or Gurmukhi font.

## Phase 5 details

All plugins are original React + Tailwind code in `src/plugins/`, with no third-party plugin package. Each one is documented with live examples, props, API and accessibility notes in the plugin explorer at `/ui/plugins` (29 plugins in 9 categories, including maps and flags).

- [x] Date and time (`datepicker/`): shared date maths and formatting (`dates.ts`), Calendar, DatePicker (single, multiple, range with presets including the Indian financial year, week, date and time), MonthPicker, YearPicker, TimePicker, TimeRangePicker; min/max, disabled dates, week start, locale, keyboard grid navigation
- [x] Charts (`charts/`): line and area, bar, pie and donut, polar area, radar, scatter and bubble, gauge, funnel, sparkline; SVG with token colours, tooltips, legends that toggle series, responsive width, table fallback for screen readers
- [x] Data table (`datatable/`): search, text, select and range filters, multi-sort, pagination, column visibility, density, selection with bulk actions, CSV/JSON export (CSV guarded against formula injection), print
- [x] Inputs (`inputs/`): colour picker (HSV area, hue, alpha, HEX/RGB/HSL, eye dropper, swatches, contrast), autocomplete (static or async with debounce and cancel), multi-select (groups, select all, max, create), tag input (separators, paste, validation, suggestions)
- [x] Editors (`editor/`): rich text editor with an allow-list HTML sanitizer, link form, source view, counts and max length; code editor with highlighting, gutter, auto-indent, bracket pairs, comment toggle and an Escape-then-Tab exit from the editor
- [x] Media (`media/`): image cropper (aspect presets, round mask, rotate, flip, keyboard, `cropImage()` to a Blob), image viewer lightbox (zoom, pan, rotate, swipe, thumbnails), gallery (grid or masonry, filters)
- [x] Boards and trees: `useDnd` drag and drop (pointer and touch with a ghost, keyboard pick up and move, handles, announcements), kanban board (WIP limits, inline add, labels, due dates, checklist progress), tree view (tri-state checkboxes, filter, lazy children, ARIA tree keys), event calendar (month, week, day, agenda, drag to reschedule, click to add, overlapping lanes, now line), file manager (folder tree, breadcrumbs, grid and list, sort, search, upload and drop, rename, move by drag, delete with confirm, details)
- [x] Notifications and dialogs: notification center (tabs, day groups, inline actions, read state), promise dialogs (`useDialogs()` confirm, type-to-confirm, prompt with validation, alert, queued), toast manager docs
- [x] Docs system shared between components and plugins (`DocPageView`, `DocsIndexView`); plugin explorer at `/ui/plugins`
- [x] Your logo (`public/logo.png`) in the sidebar, header and as the favicon
- [x] Browser-checked every plugin page (filters, sorting, export output, date presets, drag between kanban columns and the WIP limit, keyboard reordering, tree checkboxes, calendar views, file manager folders and sort, dialogs and prompt validation); `npm run build` passes

### Notes

- Pointer drags that finish within one frame could be missed because the drag state was read before React re-rendered; `useDnd` now keeps its state ref in step immediately.
- The calendar's drag to reschedule is a mouse shortcut. Keyboard users reschedule through the event click handler (for example an edit dialog), which the docs say.

## Phase 6 details

- [x] Shared kit (`src/pages/dashboards/kit.tsx`): header with period switch and export menu, panels with a more menu, ranked lists with avatars, flags, icons, change and progress, status badges, `inr()` with Indian digit grouping and `inrShort()` in K, lakh and crore, Indian financial year months, seeded sample data so numbers are stable
- [x] 15 dashboards under `/dashboards/*`, each with KPI cards, charts, tables and links: Default (now the home page), Analytics (world map of visitors, funnel, languages), E-commerce (India map of sales by state, payment methods with UPI, stock alert), Sales (target gauge, leaderboard, deal skills radar), CRM (pipeline funnel, lead scores, follow-ups, customer health), Finance (cash flow, P&L, invoices with GST, receivables ageing, tax calendar), Marketing (campaign ROAS, spend vs leads, attribution), Project (portfolio, burn-down, risks), HR (leave, attendance, hiring, payroll with PF/ESI/TDS), Education (attendance, results, fee defaulters, transport), Healthcare (bed occupancy, appointments, payer mix including PM-JAY; sample data only), SaaS (MRR movement, retention cohorts, unit economics), Real estate (listing cards, enquiries, price per sq ft, RERA), Logistics (India map with hubs, live shipments, fleet), Support (queue, agents, SLAs)
- [x] Every dashboard is registered in the page registry (menus, breadcrumbs, search) and lazy-loaded (about 5–7 kB each)
- [x] Browser-checked all 15: no console errors or unknown icons, no sideways scrolling at 375 px, dark mode, charts and maps render; `npm run build` passes
- [x] `tools/check-icons.py` lists unknown icon names in source files. It found and fixed broken `x` and `message` icon names in the tag input, image viewer and plugin docs

## Advanced components and industry pages (2026-12-24)

- [x] Improved: Button (loading line, progress), Modal (backdrop options), dialogs (work while open, icon), dropdown submenus, filter groups with "not", Carousel (drag, counter), OTP and maintenance pages
- [x] New components: transfer list, OTP verification, nested menu, filter pills, enquiry form
- [x] New plugins: flow builder, seat map, swipe viewer, uploader, message text
- [x] Pages: portfolio (4 layouts), flow builder, workflow studio, market, news feed, AI chat, building projects, cinema, bus, classifieds
- [x] Cinema and bus use one seat plan; the classifieds site and admin use one list
- [x] No new dependencies
- [x] Tests in `tests/advanced.test.ts` and `tests/industry.test.ts`

## Front-end expansion, part 2 (2026-12-24)

- [x] Foundations: role-based access (`src/services/access.ts`, `Can`), four languages (`src/i18n`), starter version (`tools/starter.mjs`)
- [x] Plugins: import wizard (CSV, Excel), filter builder with saved views, dashboard grid, form builder and renderer, QR code and barcodes, signature pad, organization chart, resource scheduler, split panels, long list, email HTML; heatmap, treemap and candlestick charts
- [x] Modules: CRM, HR, point of sale, bookings, school, hospital, online store
- [x] Workspace: API keys, webhooks, subscription and billing, audit log, email templates
- [x] Installable app with offline pages
- [x] Business sample dates follow the real date
- [x] No new dependencies
- [x] Tests in `tests/import-and-codes.test.ts`, `tests/builders.test.ts` and `tests/modules.test.ts`
- [ ] Left out on request: create, edit and delete example against an API

## Chat menu, table exports and email identity (2026-12-24)

- [x] Chat: options menu in the open conversation and on each row of the list: search with highlights and previous/next, export (JSON, TXT, CSV), mute, mark as read or unread, clear with confirmation, close
- [x] Tables: `ExportMenu` (CSV, JSON, Excel, print) for selected rows or all filtered results; `toXlsx` writes real workbooks without a library
- [x] `FilterChips` with **Clear all filters** in `DataTable` and on the API data tables page; date ranges use local days
- [x] `ServerTable` row selection that survives paging; `useServerTable` has `fetchAll`, and a filter change and its return to page 1 are one request
- [x] Mock API: `name`, `amount_min`, `amount_max`
- [x] The signed-in demo person uses `gopi@yourdomain.com` everywhere, also in the placeholders for "your email"
- [x] Tests in `tests/export-and-chat.test.ts`; no new dependencies

## Template expansion (2026-12-24)

- [x] New pages: widgets, to-do list, chat widget, search home and web results, ratings and reviews, profile layouts (6 designs), spinners and loaders, maps, API data tables, utilities (9 topics), four landing pages
- [x] Improved pages: task manager (board, list and compact views, filters, details), chat (search, images, emoji, day separators), pricing (compact list, phone comparison, scrolling table), teams, forms (floating labels), app search
- [x] New components: `Ribbon`, `RatingChoice`, `RatingSummary`, `ReviewCard`, `Highlight`, `SiteNavbar`, `Collapse`, `LoadingOverlay`, `PaginationBar`, `FloatingPasswordInput`, `FloatingTextarea`, `FloatingSelect`
- [x] New plugins: `Carousel`, `MediaPlayer`, `Tour`, `ChatWidget`, `ServerTable` with `useServerTable`, `MapEmbed`; map markers with popups and routes
- [x] Mock API `/api/records` with 200 records (`tools/make-records.py`); contract in `docs/data-table-api.md`
- [x] Sidebar regrouped by purpose; duplicate links removed, every old route kept
- [x] No new dependencies
- [x] Tests in `tests/expansion.test.ts`: records, API paging, sorting, filters and errors, task filters, to-do moves, search, menu documentation links

## Image gallery module (2026-12-17)

- [x] `src/plugins/gallery/`: `ImageGallery` plus `GalleryGrid`, `GalleryMasonry` (shortest-column placement, no layout shift), `GalleryLightbox`, `GalleryFilter`, `GalleryToolbar`, `GalleryEmptyState`, `GalleryTile`; 18 original SVG demo pictures in 6 categories with thumbnails
- [x] Options: layout, 1 to 5 columns, spacing, radius, tile shape, captions (overlay or below), filters, lightbox, selection mode with actions, upload, loading skeletons, empty state
- [x] `ImageViewer`: details panel (I), browser full screen (F), solid backdrop, counter stays visible on phones, thumbnail strip scrolls to the current picture and no longer clips the first ones, zoom and rotate buttons hidden on phones (double-tap still zooms)
- [x] `Gallery` kept as a short wrapper around `ImageGallery`
- [x] Page `/ui/gallery` (UI kit → Image gallery) with Grid, Masonry and Lightbox tabs; plugin docs page `/ui/plugins/gallery` with playground; README section
- [x] Checked in the browser: filters, lightbox keys (arrows, Escape, I), swipe, focus return, selection and delete, 375 px, dark mode and RTL

## Searchable dropdown module (2026-12-17)

- [x] `src/components/forms/searchSelect/`: `SearchSelect` UI, `useSearchResults` (debounce, cancellation, per-page cache, infinite scroll, hybrid merge without duplicates), `searchMatch` (startsWith, contains, endsWith; case-insensitive, trimmed, no regex), `providers` (`createApiProvider` for GET or POST, auth headers, parameter and response mapping, `SearchApiError`), shared `types`
- [x] Local, remote and hybrid sources; single and multiple selection with removable tags; custom value, label and description fields; `renderOption`; loading, empty, minimum-length, disabled and error-with-retry states; keyboard (arrows, Home, End, Enter, Escape, Tab, Backspace)
- [x] Mock API `src/services/mockApi/`: six JSON datasets (countries, states, cities, employees, customers, products) loaded on demand; server-side validation (400/404/422), filtering, pagination and simulated 401/429/500; `mockFetch` with realistic delays that honours AbortSignal; live request log for the demos
- [x] Docs page `/ui/components/searchable-dropdown` with 10 working sections; `docs/dynamic-search-dropdown-api.md`; Core PHP, Laravel and Express backends in `examples/search-api/` returning the same JSON; Documentation hub guide; README section
- [x] 4 new tests (search modes, symbols and spaces, mock API pagination and errors); checked in the browser: one request per typing burst, stale request cancelled, page 2 on scroll, hybrid dedupe, every error state, 375 px, dark mode

## Phase 12 details (2026-12-16)

- [x] Automated tests: 28 tests in `tests/` with Node's built-in runner (`npm test`), no new dependencies. Routes and menu links, icons (count, unique names and drawings, safe markup, names used in src), themes (token-only files, dark sets, WCAG contrast for 25 pairs), dependencies, flags, third-party versions, formatters
- [x] Contrast fixes: shared success and info fills darker in light mode, dark danger text darker; Golden Horizon accent text, focus ring and info; Crimson Pulse dark primary and info
- [x] Six brand pairs in the original four themes darkened slightly to reach 4.5:1 (owner approved): Ocean Blue accent `#0B7CAF` (light) and primary `#1B6DF5` (dark), Emerald Grove primary `#04855D` and accent `#0C8378` (light), Violet Nova primary `#8452F5` (dark), Amber Sunset accent `#CA4C0A` (light). All 312 pairs now pass
- [x] Menu links that pointed at unbuilt pages now have real pages: Charts (`/ui/charts`), Forms (`/ui/forms`), Theme builder (`/system/theme-builder`, export and import JSON), Documentation (`/documentation`)
- [x] 7 icons that duplicated another icon's drawing were redrawn (cube, apple-teacher, luggage, map-folded, brightness, package-npm, invoice-check)
- [x] Browser sweep of 234 routes (all pages plus every component and plugin page): desktop light, 375 px dark, 375 px RTL. Each renders with an h1 and no console errors or sideways scroll
- [x] Responsive fixes: charts no longer stick at 600 px on phones (chart frame), `.sr-only` pinned so hidden text cannot widen tables, auth layout, post details, project grid and review search
- [x] Accessibility fixes: variants tag input, file inputs and dropzone labelled; time range picker duplicate id; theme builder import box; doc examples labelled. Skip link, focus rings, palette and form error focus checked by keyboard
- [x] Performance: every page is its own lazy chunk; first load is React (98 kB gzip), icons (65 kB), app shell and CSS (22 kB)
- [x] Clean install test: `npm ci`, `npm test`, `npm run build` and `npm run preview` (deep links served) in a fresh copy
- [x] README: Testing section, theme builder, accessibility notes, troubleshooting

## Update after Phase 11 (2026-12-16)

- [x] Getting started: available pages split into one card per category (15 sections, menu order), each with icon, heading, description and page count; jump links and a filter
- [x] Legal pages added: License (`/legal/license`), Third-party notices with full licence texts (`/legal/third-party`), Third-party updates (`/legal/updates`); new Legal menu group; data in `src/pages/legal/data.ts`
- [x] flag-icons commits of 16 Dec 2026 (IST) checked on GitHub and reflected:
  - `6ab5517` Canada flag symmetry: `public/flags/4x3/ca.svg` and `1x1/ca.svg` replaced
  - `934c0a2` Safari glitch with detailed flags at multiples of 12 px: noted in Flags plugin docs and README
  - `0d7e1dc` flag IDs set in svgo: tooling only; all 258 flags already have `id="flag-icons-<code>"`
- [x] THIRD_PARTY_NOTICES.md: flag-icons changes table and runtime library list; README sections 22 and 33 updated
- [x] Customize menu links for the page and layout explorers now point to `/ui/pages` and `/ui/layouts`

## Phase 11 details (2026-12-16)

- [x] Explorers checked against spec section 15: component explorer (variants, playground, TSX and HTML with copy, props, dark/RTL preview), plugin explorer (demo, options, API, usage, source path) and icon explorer were already complete.
- [x] Component docs added for the six components that had none: OTP input, password strength, copy button, logo, theme controls, command palette (`src/documentation/components/extras.tsx`).
- [x] Page explorer `/ui/pages` (`src/pages/explorer/PageExplorerPage.tsx`): all 154 listed pages with title, category, description, path, layout badge, search, category filter, grid/list, live preview in a scaled iframe at desktop, tablet and phone widths (`PagePreview.tsx`), and link.
- [x] Layout explorer `/ui/layouts`: 11 layout setups (vertical, compact, dark sidebar, brand sidebar, brand navbar, horizontal, horizontal dark, boxed, static bars, fixed footer, RTL) with sketches, current marker, apply, add-to-current and reset; auth, blank and print layouts with preview; `DEFAULT_LAYOUT` code for the current setup. `LayoutDiagram` in LayoutSettingsPage now takes optional settings.
- [x] Both explorers added to UI kit in the menu.
- [x] README rewritten to cover all 33 sections of spec section 16, with working code examples checked against the real APIs.
- [x] Added a global `prefers-reduced-motion` rule (animations.css).
- [x] Fixed sideways scroll on phones in the page explorer and search results (category strip inside a single-column grid).
- [x] Checked in the browser: preview modal at desktop and phone widths, layout apply/reset and storage, the six new doc pages, 375 px dark mode with no sideways scroll; `npm run build` passes.

## Phase 10 details (2026-12-16)

32 new pages, all registered in `src/configuration/pages.ts` and in the menu.

- [x] Errors and status (`src/pages/status/`, blank layout): 404, 500, 403, 401, coming soon (countdown, notify form), maintenance. `StatusShell` and `ErrorPage` are shared. The app's catch-all route now uses the 404 page.
- [x] Website pages (`src/pages/site/`): pricing (monthly/yearly, comparison, FAQ), FAQ (search, topics, helpful votes), contact us (validated form, order number rule), about us.
- [x] Utility pages (`src/pages/utility/`): timeline (three layouts), activity feed (filters, load more), search results (`?q=`, searches pages, products, orders, customers, posts and people, with highlights), invoice print (A4 sheet), sitemap (built from the menu config).
- [x] Print CSS: when a page has a `.print-area` element, only that element prints; `.no-print` hides anything. Used by both invoice pages and the billing documents.
- [x] Email (`src/pages/apps/mail.ts` store): inbox with folders, labels, search, stars, bulk archive/read/delete, paging; compose with tag recipients, Cc, rich text, attachments (25 MB limit), drafts, reply and forward; details with thread, attachments, quick reply, next/previous. Email is now a menu group.
- [x] Chat (conversations, groups, typing indicator, files, phone layout), contacts (groups, favourites, grid/list A–Z, drawer, add/edit with validation), notifications (NotificationCenter plus delivery settings), support tickets (reply targets by priority, assign, internal notes, new ticket form), calendar (EventCalendar with calendars on/off and event form), file manager (FileManager plus storage use).
- [x] Projects (`src/pages/projects/`, using the business store): project list (grid/table), project details (milestones, budget, team, tasks, files tabs), Kanban (per project, filters, WIP limits), task list (group by due/status/project/person, quick add), task details (checklist, comments, time log), Gantt chart (CSS, three zoom levels, milestones, task rows, today line), team calendar (two-week workload, leave, holidays), project timeline (milestones by month).
- [x] Shared fixes: `Tabs` no longer shows a 1px vertical scrollbar; StatusShell no longer nests a link in the logo link; projects store gained an optional `startIn` for the Gantt chart; last "Northwind Traders" sample name replaced with "Sunrise Gifting Desk".
- [x] Checked in the browser: all 32 pages render with no undefined/NaN text and no console errors; no sideways scroll at 375 px in dark mode; compose, ticket and time-log validation; inbox archive; search; `npm run build` passes.

## Phase 9 details (2026-12-16)

- [x] Blog and CMS store `src/pages/cms/data.ts` (14 posts, comments, 10 site pages) and shared pieces in `src/pages/cms/shared.tsx` (cover tile, search preview, SEO fields with length guidance)
- [x] Blog (8): dashboard, post list (status views, bulk publish, duplicate), create and edit (shared PostForm: auto slug, uniqueness, 20-word minimum to publish, scheduling, tags, cover, SEO, unsaved-change warning), post details (sanitised content, comments, performance), categories, tags (tag cloud), comments (approve, reply, spam, trash, empty)
- [x] CMS (6): media library (filters, upload with 50 MB limit, alt text, folders tab with FileManager), pages, create and edit page (content, preview and SEO tabs, parent page, template), navigation (header, footer, mobile menus; reorder, indent, custom links, preview), SEO settings (general, content audit, redirects with loop check, robots.txt)
- [x] Business store `src/pages/business/data.ts`: 6 companies, 32 employees, 6 teams, 10 projects, 42 tasks, 52 invoices, quotations and purchase orders with GST totals
- [x] Business (19): dashboard, companies (GSTIN check), departments, employees, teams (member picker), projects (budget, progress, deadlines), tasks (Kanban board and list, my tasks, filter by project), meetings (clash check, notes, cancel), events (calendar with drag), clients, vendors and suppliers (shared PartyPage), contracts (renewal alerts), invoices, quotations and purchase orders (shared BillingDocsPage with line items, CGST/SGST or IGST, print, convert quote to invoice, receive PO), expenses (receipts rule, bulk approval), reports (P&L, receivables ageing, GST, spend, headcount, project budgets; CSV and email schedule), documents (FileManager)
- [x] `StatCard` now shows `changeLabel` on its own when there is no `change` (it was hidden before; this also fixes several e-commerce cards)
- [x] Checked: all 33 pages render with no console errors; no sideways scroll at 375px in dark mode; post publish, comment approval, invoice create, quote to invoice, meeting clash, task add, redirect loop and menu indent tested; `tsc`, icon check and production build pass

## Phase 8 details (2026-12-16)

- [x] Shared sample store `src/pages/ecommerce/data.ts`: 30 products, 24 customers, 64 orders, returns and refunds, generated from a fixed seed; `shop` actions and `useProducts/useCustomers/useOrders/useReturns/useRefunds` hooks; GST worked out from GST-inclusive prices, CGST + SGST for the seller's state and IGST otherwise
- [x] Shared pieces `src/pages/ecommerce/shared.tsx`: ProductImage (category icon tile, swap for real photos), Price (MRP and % off), order, payment and tone badges, InfoList, and `EntityManager` (stats, DataTable, export, add/edit/duplicate/delete modal with validation)
- [x] Products (11): list, grid (filters, sort, pages), details (variants, tabs for details, sales, orders, reviews), add and edit (shared form with GST and margin preview, SKU uniqueness, MRP check), categories, brands, attributes, reviews moderation (publish, hide, reply), inventory (warehouses, days of cover, reorder alert), stock management (receive, remove, transfer, count, movement log)
- [x] Orders (8): list (views, bulk status, print slips), details (timeline, GST split, cancel with reason, status update), create and edit (product search, quantities, coupons WELCOME10, FLAT200, DIWALI25, customer), tracking (stepper, India route map with markers, scan history, search by order or AWB), returns (approve, reject with reason, pickup, receive, refund), refund management (new refund with limits, retry failed), order statuses (reorder, colours, customer messages)
- [x] Customers (7): list, details (block, private note, orders, spending, activity), add and edit (PIN, GSTIN and phone checks), groups, addresses (default, add, edit, delete), customer orders
- [x] Marketing (6): coupons, discounts, promotions, campaigns (3-step composer), gift cards, product reviews (menu link)
- [x] Sales and finance (8): sales overview, revenue report (FY April to March, gross to net), tax report (by rate and place of supply), payment methods (toggles, gateway keys, COD limits), transactions (detail modal), invoices (printable GST tax invoice), refunds, shipping (rules, zones, couriers)
- [x] Checked: all 40 pages render with no console errors and no sideways scroll at 375px in dark mode; product add, order create, coupon validation, campaign composer and return approval work end to end; `tsc`, icon check and production build pass

## Update before Phase 8 (2026-12-16)

- [x] Demo user renamed from Ananya Sharma to **Gopi Ram** (initials GR, first name Gopi, email gopi@yourdomain.com) in the session user, navbar and sidebar menus, default dashboard greeting, auth demo screens, account pages, user management data and component docs. Other people who share the first name (Ananya Iyer, Ananya Pillai, Ananya Das) are separate demo records and were left as they are
- [x] Two new themes added without changing the original four: **Golden Horizon** (`golden-horizon.css`, primary #EAB308, dark text on gold buttons for contrast, warm-slate neutrals) and **Crimson Pulse** (`crimson-pulse.css`, primary #DC2626, deeper #B91C1C danger, cool-slate neutrals). Both have light and dark token sets and are registered in `theme.config.ts`, the pre-paint script in `index.html`, the theme switcher, customizer, command palette and theme explorer (now with card, error alert and modal samples)

- [x] Demo data made generic: phone numbers show `+91 9876XXXXXX`, emails use `@yourdomain.com` (gopi@yourdomain.com for the demo user), website and link examples use `https://yourdomain.com`, and the demo company is `Your Company/Business Name`. `CodeScrab` stays only as the template brand (logo, titles, product name)

## Phase 7 details

- [x] New form components: `OtpInput` (one box per character, paste fills all, arrow keys, SMS autofill, numeric or letters) and `PasswordStrength` (bar plus rule checklist)
- [x] 11 authentication pages in the auth layout (`/auth/*`): login (validation, show password, remember me, error and lockout after 3 tries, social buttons), register (strength rule, terms), forgot password (check-your-email state, resend timer), reset password, email verification (resend, verified state), OTP by SMS, two-factor (app, SMS or recovery code, trust device), lock screen, session expired (auto redirect, can cancel), account disabled, auth error (named error codes, copyable details). Demo inputs that trigger each state are explained on the page
- [x] Social sign-in uses original letter marks, not brand logos
- [x] User management (`/users/*`): users table (DataTable with filters, column chooser, CSV export, selection, bulk email, suspend and delete with confirm dialogs, invite modal with duplicate-email check), user details (role, 2FA requirement, groups, activity, effective permissions, sessions), groups (create, add and remove members), roles and permissions (editable modules × actions matrix with view dependency, unsaved-changes guard, restore defaults), directory (cards or list, search, department filter). A small in-memory store keeps changes in step across these pages
- [x] My account (`/account/*`) with a shared side menu: profile, edit profile (photo upload preview, date of birth picker, skills tags), account settings (language incl. Indian languages and RTL, time zone, date and number formats with lakh/crore, danger zone with type-to-confirm), security (score, 2FA setup with demo QR pattern, secret key, recovery codes copy and download, passkeys, alerts, devices), change password, notification settings (event × email/push/SMS/WhatsApp matrix, quiet hours, sound), privacy (visibility, what others see, cookies, blocked people, DPDP data requests), connected accounts (8 apps, API tokens), activity history (grouped by day, filter, CSV export)
- [x] All 25 pages registered (menus, breadcrumbs, search). Browser-checked: no console errors, no sideways scroll at 375 px, dark mode, login error flow, OTP paste, row menu does not open the row, roles matrix save; `npm run build` passes

## Final acceptance criteria (section 22)

- [ ] All pages are implemented
- [~] All layouts are working (vertical, compact, horizontal + mega menu, boxed, RTL, auth done; layout explorer in Phase 11)
- [x] All components have live examples (component and plugin explorers)
- [x] All custom plugins work (browser-checked in Phase 5)
- [x] Icon library contains at least 1000 unique original SVG icons (1,328; flags and maps are a separate asset collection)
- [x] Icon explorer works
- [x] Component explorer works
- [x] Plugin explorer works
- [ ] Page explorer works
- [~] All navigation links work (menus hide unbuilt pages)
- [ ] All buttons and interactions work
- [~] Dark mode works (token system done; applies to every page as pages are added)
- [ ] Responsive design works
- [~] RTL layout works (shell done; checked again as pages are added)
- [ ] `README.md` is complete
- [ ] Installation instructions are tested
- [x] Production build succeeds
- [x] No Bootstrap or AdminLTE dependency exists
- [x] No third-party UI component library exists
- [x] No third-party date picker, calendar, or chart library exists
- [x] All styling uses Tailwind CSS utility classes (theme files hold tokens only)

### Theme acceptance criteria (section 3)

- [x] Ocean Blue is selected on a fresh installation
- [x] Users can switch among all six themes without reloading
- [x] The selected theme persists after refresh and navigation
- [~] All pages and reusable components respond to theme changes (true for everything built so far)
- [x] Light, dark, and system modes work with every color theme
- [x] No theme introduces hard-coded component colors that bypass the token system
- [x] Theme CSS files contain tokens only
