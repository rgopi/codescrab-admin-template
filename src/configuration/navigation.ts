/**
 * Centralized navigation tree, shared by the vertical sidebar, the
 * horizontal menu (with mega menu), breadcrumbs and the command palette.
 *
 * It lists the complete planned site map. `visibleNavigation()` drops every
 * link whose page is not registered in routes.tsx yet, so the menus never
 * show a dead link while the template is being built phase by phase.
 */

export type BadgeTone = 'primary' | 'success' | 'danger' | 'warning' | 'info';

export interface NavItem {
  id: string;
  label: string;
  icon?: string;
  path?: string;
  children?: NavItem[];
  badge?: { text: string; tone: BadgeTone };
  /** In the horizontal layout, show children as mega-menu columns. */
  mega?: boolean;
}

export interface NavSection {
  id: string;
  title: string;
  items: NavItem[];
  /** In the horizontal layout, give each menu its own dropdown instead of one for the section. */
  split?: boolean;
}

const leaf = (base: string, entries: [slug: string, label: string][]): NavItem[] =>
  entries.map(([slug, label]) => ({ id: `${base}/${slug}`, label, path: `${base}/${slug}` }));

/** Links to documentation pages, such as /ui/components/alert. */
const docs = (group: string, base: string, entries: [slug: string, label: string][]): NavItem[] =>
  entries.map(([slug, label]) => ({ id: `${group}/${slug}`, label, path: `${base}/${slug}` }));

/**
 * Every menu belongs to a parent; "Getting started" is the only single link.
 * Add a page to the menu that fits it instead of adding a link to a section.
 */
export const NAVIGATION: NavSection[] = [
  {
    id: 'main',
    title: 'Main',
    split: true,
    items: [
      { id: 'getting-started', label: 'Getting started', icon: 'home', path: '/getting-started' },
      {
        id: 'dashboards',
        label: 'Dashboard',
        icon: 'dashboard',
        badge: { text: '15', tone: 'primary' },
        children: [
          { id: '/dashboards/default', label: 'Default', path: '/dashboards/default' },
          {
            id: 'dashboard-variants',
            label: 'Variants',
            children: leaf('/dashboards', [
              ['analytics', 'Analytics'],
              ['support', 'Support'],
              ['ecommerce', 'E-commerce'],
              ['sales', 'Sales'],
              ['crm', 'CRM'],
              ['finance', 'Finance'],
              ['marketing', 'Marketing'],
              ['project', 'Project'],
              ['hr', 'HR'],
              ['education', 'Education'],
              ['healthcare', 'Healthcare'],
              ['saas', 'SaaS'],
              ['real-estate', 'Real estate'],
              ['logistics', 'Logistics'],
            ]),
          },
        ],
      },
      {
        id: 'applications',
        label: 'Applications',
        icon: 'apps',
        children: [
          { id: '/apps/feed', label: 'News feed', icon: 'newspaper', path: '/apps/feed' },
          { id: 'task-manager', label: 'Task manager', icon: 'clipboard', path: '/business/tasks' },
          { id: 'todo', label: 'To-do list', icon: 'check-square', path: '/apps/todo' },
          { id: 'calendar', label: 'Calendar', icon: 'calendar', path: '/apps/calendar' },
          { id: 'contacts', label: 'Contacts', icon: 'users', path: '/apps/contacts' },
          { id: 'file-manager', label: 'File manager', icon: 'folder', path: '/apps/file-manager' },
          { id: 'tickets', label: 'Support tickets', icon: 'ticket', path: '/apps/tickets' },
          { id: 'notifications', label: 'Notifications', icon: 'bell', path: '/apps/notifications' },
          { id: 'widgets', label: 'Widgets', icon: 'layers', path: '/dashboards/widgets' },
        ],
      },
      {
        id: 'chat',
        label: 'Chat',
        icon: 'chat',
        children: [
          { id: 'chat-full', label: 'Chat', path: '/apps/chat' },
          { id: '/apps/ai-chat', label: 'AI chat', path: '/apps/ai-chat' },
          { id: 'chat-widget', label: 'Floating widget', path: '/apps/chat-widget' },
        ],
      },
      {
        id: 'email',
        label: 'Email',
        icon: 'mail',
        children: [
          { id: 'email-inbox', label: 'Inbox', path: '/apps/email', badge: { text: '4', tone: 'danger' } },
          { id: 'email-compose', label: 'Compose', path: '/apps/email/compose' },
          { id: 'email-details', label: 'Email details', path: '/apps/email/details' },
        ],
      },
      {
        id: 'projects',
        label: 'Projects',
        icon: 'kanban',
        children: leaf('/projects', [
          ['list', 'Project list'],
          ['details', 'Project details'],
          ['kanban', 'Kanban board'],
          ['tasks', 'Task list'],
          ['task-details', 'Task details'],
          ['gantt', 'Gantt chart'],
          ['team-calendar', 'Team calendar'],
          ['timeline', 'Project timeline'],
        ]),
      },
      {
        id: 'pages',
        label: 'Pages',
        icon: 'file',
        mega: true,
        children: [
          { id: 'pricing', label: 'Pricing', icon: 'tag', path: '/pages/pricing' },
          {
            id: 'search',
            label: 'Search',
            icon: 'search',
            children: [
              { id: 'search-home', label: 'Search home', path: '/search' },
              { id: 'search-web', label: 'Web results', path: '/search/results' },
              { id: 'search-app', label: 'App search', path: '/pages/search' },
            ],
          },
          {
            id: 'landing',
            label: 'Landing pages',
            icon: 'rocket',
            children: [
              ...leaf('/landing', [
                ['saas', 'SaaS'],
                ['agency', 'Agency'],
                ['app', 'Mobile app'],
                ['contact', 'Contact and leads'],
              ]),
              ...leaf('/status', [
                ['coming-soon', 'Coming soon'],
                ['maintenance', 'Maintenance'],
              ]),
            ],
          },
          {
            id: 'portfolio',
            label: 'Portfolio pages',
            icon: 'images',
            children: leaf('/portfolio', [
              ['classic', 'Classic'],
              ['creative', 'Creative'],
              ['case-studies', 'Case studies'],
              ['minimal', 'Minimal'],
            ]),
          },
          {
            id: 'pages-site',
            label: 'Website',
            icon: 'globe',
            children: leaf('/pages', [
              ['faq', 'FAQ'],
              ['contact', 'Contact us'],
              ['about', 'About us'],
            ]),
          },
          {
            id: 'pages-auth',
            label: 'Authentication',
            icon: 'lock',
            children: leaf('/auth', [
              ['login', 'Login'],
              ['register', 'Register'],
              ['forgot-password', 'Forgot password'],
              ['reset-password', 'Reset password'],
              ['verify-email', 'Email verification'],
              ['otp', 'OTP verification'],
              ['two-factor', 'Two-factor auth'],
              ['lock', 'Lock screen'],
              ['session-expired', 'Session expired'],
              ['account-disabled', 'Account disabled'],
              ['error', 'Auth error'],
            ]),
          },
          {
            id: 'pages-errors',
            label: 'Errors',
            icon: 'alert-triangle',
            children: leaf('/errors', [
              ['404', '404 Not found'],
              ['500', '500 Server error'],
              ['403', '403 Forbidden'],
              ['401', '401 Unauthorized'],
            ]),
          },
          {
            id: 'pages-utility',
            label: 'Utility',
            icon: 'wrench',
            children: leaf('/pages', [
              ['blank', 'Empty page'],
              ['timeline', 'Timeline'],
              ['activity', 'Activity feed'],
              ['invoice', 'Invoice print'],
              ['sitemap', 'Sitemap'],
            ]),
          },
        ],
      },
    ],
  },
  {
    id: 'modules',
    title: 'Modules',
    items: [
      {
        id: 'web-product',
        label: 'Web Product',
        icon: 'globe',
        children: [
          {
            id: 'ecommerce',
            label: 'E-commerce',
            icon: 'shopping-cart',
            mega: true,
            children: [
              {
                id: 'ecommerce-products',
                label: 'Products',
                children: leaf('/ecommerce/products', [
                  ['list', 'Product list'],
                  ['grid', 'Product grid'],
                  ['details', 'Product details'],
                  ['add', 'Add product'],
                  ['edit', 'Edit product'],
                  ['categories', 'Categories'],
                  ['brands', 'Brands'],
                  ['attributes', 'Attributes'],
                  ['reviews', 'Reviews'],
                  ['inventory', 'Inventory'],
                  ['stock', 'Stock management'],
                ]),
              },
              {
                id: 'ecommerce-orders',
                label: 'Orders',
                children: leaf('/ecommerce/orders', [
                  ['list', 'Order list'],
                  ['details', 'Order details'],
                  ['create', 'Create order'],
                  ['edit', 'Edit order'],
                  ['tracking', 'Order tracking'],
                  ['returns', 'Returns'],
                  ['refunds', 'Refund management'],
                  ['statuses', 'Order statuses'],
                ]),
              },
              {
                id: 'ecommerce-customers',
                label: 'Customers',
                children: leaf('/ecommerce/customers', [
                  ['list', 'Customer list'],
                  ['details', 'Customer details'],
                  ['add', 'Add customer'],
                  ['edit', 'Edit customer'],
                  ['groups', 'Customer groups'],
                  ['addresses', 'Addresses'],
                  ['orders', 'Customer orders'],
                ]),
              },
              {
                id: 'ecommerce-marketing',
                label: 'Marketing',
                children: leaf('/ecommerce/marketing', [
                  ['coupons', 'Coupons'],
                  ['discounts', 'Discounts'],
                  ['promotions', 'Promotions'],
                  ['campaigns', 'Campaigns'],
                  ['gift-cards', 'Gift cards'],
                ]),
              },
              {
                id: 'ecommerce-sales',
                label: 'Sales and finance',
                children: leaf('/ecommerce/sales', [
                  ['overview', 'Sales overview'],
                  ['revenue', 'Revenue report'],
                  ['tax', 'Tax report'],
                  ['payment-methods', 'Payment methods'],
                  ['transactions', 'Transactions'],
                  ['invoices', 'Invoices'],
                  ['refunds', 'Refunds'],
                  ['shipping', 'Shipping'],
                ]),
              },
            ],
          },
          {
            id: 'business',
            label: 'Business',
            icon: 'briefcase',
            children: leaf('/business', [
              ['dashboard', 'Business dashboard'],
              ['companies', 'Companies'],
              ['departments', 'Departments'],
              ['employees', 'Employees'],
              ['projects', 'Projects'],
              ['meetings', 'Meetings'],
              ['events', 'Events'],
              ['clients', 'Clients'],
              ['vendors', 'Vendors'],
              ['suppliers', 'Suppliers'],
              ['contracts', 'Contracts'],
              ['invoices', 'Invoices'],
              ['quotations', 'Quotations'],
              ['expenses', 'Expenses'],
              ['purchase-orders', 'Purchase orders'],
              ['reports', 'Reports'],
              ['documents', 'Documents'],
            ]),
          },
          {
            id: 'app-crm',
            label: 'CRM',
            icon: 'handshake',
            children: leaf('/crm', [
              ['leads', 'Leads'],
              ['pipeline', 'Deal pipeline'],
              ['follow-ups', 'Follow-ups'],
            ]),
          },
          {
            id: 'app-hr',
            label: 'HR',
            icon: 'user-check',
            children: leaf('/hr', [
              ['attendance', 'Attendance'],
              ['leave', 'Leave'],
              ['payroll', 'Payroll'],
              ['hiring', 'Hiring'],
              ['org-chart', 'Organization chart'],
            ]),
          },
          {
            id: 'app-pos',
            label: 'Point of sale',
            icon: 'barcode',
            children: leaf('/pos', [
              ['billing', 'Billing counter'],
              ['sales', 'Counter sales'],
            ]),
          },
          {
            id: 'app-bookings',
            label: 'Bookings',
            icon: 'calendar-clock',
            children: [
              { id: '/bookings/calendar', label: 'Booking calendar', path: '/bookings/calendar' },
              { id: '/bookings/list', label: 'Booking list', path: '/bookings/list' },
              { id: '/book', label: 'Book online', path: '/book' },
            ],
          },
          {
            id: 'app-school',
            label: 'School',
            icon: 'school',
            children: leaf('/school', [
              ['students', 'Students'],
              ['timetable', 'Timetable'],
              ['results', 'Exam results'],
              ['fees', 'Fees'],
            ]),
          },
          {
            id: 'app-hospital',
            label: 'Hospital',
            icon: 'hospital',
            children: leaf('/hospital', [
              ['patients', 'Patients'],
              ['appointments', 'Appointments'],
              ['beds', 'Wards and beds'],
              ['prescriptions', 'Prescriptions'],
            ]),
          },
          {
            id: 'app-shop',
            label: 'Online store',
            icon: 'shopping-bag',
            children: [
              { id: '/shop', label: 'Shop', path: '/shop' },
              { id: '/shop/cart', label: 'Cart', path: '/shop/cart' },
              { id: '/shop/checkout', label: 'Checkout', path: '/shop/checkout' },
            ],
          },
          {
            id: 'app-market',
            label: 'Market',
            icon: 'chart-candlestick',
            children: leaf('/market', [
              ['overview', 'Market overview'],
              ['watchlist', 'Watchlist'],
              ['asset', 'Company chart'],
              ['portfolio', 'Portfolio performance'],
              ['alerts', 'Price alerts'],
            ]),
          },
          { id: '/real-estate/projects', label: 'Building projects', icon: 'building', path: '/real-estate/projects' },
          {
            id: 'app-seats',
            label: 'Cinema and bus',
            icon: 'film',
            children: [
              { id: '/cinema', label: 'Book cinema seats', path: '/cinema' },
              { id: '/cinema/halls', label: 'Hall builder', path: '/cinema/halls' },
              { id: '/bus', label: 'Book a bus', path: '/bus' },
            ],
          },
          {
            id: 'app-classifieds',
            label: 'Classifieds',
            icon: 'megaphone',
            children: [
              { id: '/classifieds/manage', label: 'Manage ads', path: '/classifieds/manage' },
              { id: '/classifieds', label: 'Classifieds site', path: '/classifieds' },
            ],
          },
          { id: '/workflows', label: 'Workflow studio', icon: 'git-fork', path: '/workflows' },
          {
            id: 'app-tools',
            label: 'Builders and tools',
            icon: 'workflow',
            children: leaf('/tools', [
              ['import', 'Import wizard'],
              ['dashboard-builder', 'Dashboard builder'],
              ['form-builder', 'Form builder'],
              ['filter-builder', 'Filter builder'],
              ['flow-builder', 'Flow builder'],
              ['codes', 'QR and barcode maker'],
              ['signature', 'Signature pad'],
              ['scheduler', 'Resource scheduler'],
              ['split-view', 'Split view and long list'],
            ]),
          },
          {
            id: 'app-workspace',
            label: 'Workspace',
            icon: 'webhook',
            children: leaf('/workspace', [
              ['api-keys', 'API keys'],
              ['webhooks', 'Webhooks'],
              ['billing', 'Subscription and billing'],
              ['audit-log', 'Audit log'],
              ['email-templates', 'Email templates'],
            ]),
          },
          {
            id: 'cms',
            label: 'Blog and CMS',
            icon: 'newspaper',
            children: leaf('/cms', [
              ['dashboard', 'Blog dashboard'],
              ['posts', 'Blog list'],
              ['posts/create', 'Create post'],
              ['posts/edit', 'Edit post'],
              ['posts/details', 'Post details'],
              ['categories', 'Categories'],
              ['tags', 'Tags'],
              ['comments', 'Comments'],
              ['media', 'Media library'],
              ['pages', 'Pages'],
              ['pages/create', 'Create page'],
              ['pages/edit', 'Edit page'],
              ['navigation', 'Navigation'],
              ['seo', 'SEO settings'],
            ]),
          },
        ],
      },
      {
        id: 'users',
        label: 'Users',
        icon: 'users',
        children: leaf('/users', [
          ['list', 'User management'],
          ['details', 'User details'],
          ['groups', 'User groups'],
          ['roles', 'Roles and permissions'],
        ]),
      },
      {
        id: 'account',
        label: 'My account',
        icon: 'user',
        children: leaf('/account', [
          ['profile', 'Profile'],
          ['profile/edit', 'Edit profile'],
          ['settings', 'Account settings'],
          ['security', 'Security'],
          ['password', 'Change password'],
          ['notifications', 'Notification settings'],
          ['privacy', 'Privacy'],
          ['connections', 'Connected accounts'],
          ['activity', 'Activity history'],
        ]),
      },
      {
        id: 'team',
        label: 'Team and profiles',
        icon: 'user-circle',
        children: [
          { id: 'team-teams', label: 'Teams', path: '/business/teams' },
          { id: 'team-profiles', label: 'Profile layouts', path: '/users/profiles' },
          { id: 'team-directory', label: 'User directory', path: '/users/directory' },
        ],
      },
    ],
  },
  {
    id: 'ui',
    title: 'Components',
    items: [
      {
        id: 'ui-elements',
        label: 'UI elements',
        icon: 'shapes',
        children: [
          { id: 'components', label: 'All components', path: '/ui/components' },
          ...docs('ui', '/ui/components', [
            ['alert', 'Alerts'],
            ['badge', 'Badges'],
            ['breadcrumbs', 'Breadcrumbs'],
            ['button', 'Buttons'],
            ['button-group', 'Button group'],
            ['card', 'Cards'],
            ['dropdown-menu', 'Dropdowns'],
            ['images', 'Images and figures'],
            ['links', 'Links and interactions'],
            ['list-group', 'List group'],
            ['nav', 'Navs'],
            ['tabs', 'Tabs'],
            ['object-fit', 'Object fit'],
            ['pagination', 'Pagination'],
            ['popover', 'Popovers'],
            ['progress', 'Progress'],
            ['spinner', 'Spinners'],
            ['toast', 'Toasts'],
            ['tooltip', 'Tooltips'],
            ['typography', 'Typography'],
          ]),
          { id: 'icons', label: 'Icons', path: '/ui/icons' },
          { id: 'loaders', label: 'Spinners and loaders', path: '/ui/loaders' },
        ],
      },
      {
        id: 'advanced-ui',
        label: 'Advanced UI',
        icon: 'sparkles',
        children: [
          { id: 'plugins', label: 'All plugins', path: '/ui/plugins' },
          { id: 'advanced/accordion', label: 'Accordion', path: '/ui/components/accordion' },
          { id: 'advanced/collapse', label: 'Collapse', path: '/ui/components/collapse' },
          { id: 'advanced/carousel', label: 'Carousel', path: '/ui/plugins/carousel' },
          { id: 'advanced/draggable-cards', label: 'Draggable cards', path: '/ui/plugins/draggable-cards' },
          { id: 'advanced/drag-and-drop', label: 'Sortable lists', path: '/ui/plugins/drag-and-drop' },
          { id: 'image-gallery', label: 'Image gallery', path: '/ui/gallery' },
          { id: 'advanced/media-player', label: 'Media player', path: '/ui/plugins/media-player' },
          { id: 'advanced/modal', label: 'Modals', path: '/ui/components/modal' },
          { id: 'advanced/navbar', label: 'Navbar', path: '/ui/components/navbar' },
          { id: 'advanced/drawer', label: 'Offcanvas', path: '/ui/components/drawer' },
          { id: 'advanced/skeleton', label: 'Placeholders', path: '/ui/components/skeleton' },
          { id: 'advanced/rating', label: 'Ratings', path: '/ui/components/rating' },
          { id: 'reviews', label: 'Ratings and reviews', path: '/pages/reviews' },
          { id: 'advanced/ribbon', label: 'Ribbons', path: '/ui/components/ribbon' },
          { id: 'advanced/tour', label: 'Guided tour', path: '/ui/plugins/tour' },
          { id: 'advanced/tree-view', label: 'Tree view', path: '/ui/plugins/tree-view' },
        ],
      },
      {
        id: 'forms-data',
        label: 'Forms and data',
        icon: 'table',
        children: [
          { id: 'forms', label: 'Forms', path: '/ui/forms' },
          { id: 'tables-basic', label: 'Basic tables', path: '/ui/components/table' },
          { id: 'tables-data', label: 'Data table', path: '/ui/plugins/data-table' },
          { id: 'tables-api', label: 'API data tables', path: '/ui/data-tables' },
          { id: 'charts', label: 'Charts', path: '/ui/charts' },
          { id: 'maps', label: 'Maps', path: '/ui/maps' },
        ],
      },
      {
        id: 'utilities',
        label: 'Utilities',
        icon: 'ruler',
        children: [
          { id: 'utilities-all', label: 'All utilities', path: '/ui/utilities' },
          { id: 'utilities-avatars', label: 'Avatars', path: '/ui/components/avatar' },
          ...docs('utilities', '/ui/utilities', [
            ['borders', 'Borders'],
            ['breakpoints', 'Breakpoints'],
            ['colors', 'Colors'],
            ['columns', 'Columns'],
            ['flex', 'Flex'],
            ['gutters', 'Gutters'],
            ['helpers', 'Helpers'],
            ['position', 'Position'],
            ['additional-content', 'Additional content'],
          ]),
        ],
      },
    ],
  },
  {
    id: 'resources',
    title: 'Resources',
    items: [
      {
        id: 'customize',
        label: 'Customize',
        icon: 'palette',
        children: [
          { id: 'theme-preview', label: 'Theme preview', icon: 'eye', path: '/system/theme-preview' },
          { id: 'theme-builder', label: 'Theme builder', icon: 'droplet', path: '/system/theme-builder' },
          { id: 'layout-settings', label: 'Layout settings', icon: 'sliders', path: '/settings/layout' },
          { id: 'languages', label: 'Languages', icon: 'translate', path: '/system/languages' },
          { id: 'access', label: 'Role-based access', icon: 'shield-check', path: '/system/access' },
          { id: 'offline', label: 'Installable app', icon: 'cloud-off', path: '/system/offline' },
        ],
      },
      {
        id: 'docs',
        label: 'Documentation',
        icon: 'book',
        children: [
          { id: 'documentation', label: 'Documentation', icon: 'code', path: '/documentation' },
          { id: 'page-explorer', label: 'Page explorer', icon: 'sitemap', path: '/ui/pages' },
          { id: 'layout-explorer', label: 'Layout explorer', icon: 'layout-columns', path: '/ui/layouts' },
        ],
      },
      {
        id: 'legal',
        label: 'Legal',
        icon: 'certificate',
        children: [
          { id: 'license', label: 'License', icon: 'file-text', path: '/legal/license' },
          { id: 'third-party', label: 'Third-party notices', icon: 'info', path: '/legal/third-party' },
          { id: 'third-party-updates', label: 'Third-party updates', icon: 'refresh', path: '/legal/updates', badge: { text: 'New', tone: 'info' } },
        ],
      },
    ],
  },
];

/** Returns the navigation with unregistered links (and empty groups) removed. */
export function visibleNavigation(isRegistered: (path: string) => boolean): NavSection[] {
  const prune = (items: NavItem[]): NavItem[] =>
    items.flatMap((item) => {
      if (item.children) {
        const children = prune(item.children);
        return children.length ? [{ ...item, children }] : [];
      }
      return item.path && isRegistered(item.path) ? [item] : [];
    });
  return NAVIGATION.map((s) => ({ ...s, items: prune(s.items) })).filter((s) => s.items.length > 0);
}

/**
 * Lifts menus out of a wrapper such as "Web Product", whose children are full
 * menus with their own icons, for layouts that show each menu as a column or card.
 */
export function unwrapMenus(items: NavItem[]): NavItem[] {
  return items.flatMap((item) => (item.children?.some((c) => c.icon && c.children) ? unwrapMenus(item.children) : [item]));
}

/** Chain of nav items from the root to the item whose path matches. */
export function findTrail(sections: NavSection[], path: string): NavItem[] {
  const walk = (items: NavItem[], trail: NavItem[]): NavItem[] | null => {
    for (const item of items) {
      const next = [...trail, item];
      if (item.path === path) return next;
      if (item.children) {
        const found = walk(item.children, next);
        if (found) return found;
      }
    }
    return null;
  };
  for (const s of sections) {
    const found = walk(s.items, []);
    if (found) return found;
  }
  return [];
}

/** True when `item` or any descendant links to `path`. */
export function containsPath(item: NavItem, path: string): boolean {
  return item.path === path || (item.children?.some((c) => containsPath(c, path)) ?? false);
}

/** Pages with two addresses: the menu links to the second one. */
const SAME_PAGE: Record<string, string> = { '/ecommerce/marketing/reviews': '/ecommerce/products/reviews' };

/**
 * Menu link to highlight for a page. Detail pages that are not in the menu,
 * such as /ui/components/kbd, highlight their closest parent link.
 * Empty when no menu fits.
 */
export function activeMenuPath(sections: NavSection[], pathname: string): string {
  const path = SAME_PAGE[pathname] ?? pathname;
  let best = '';
  const walk = (items: NavItem[]) => {
    for (const item of items) {
      if (item.path && (path === item.path || path.startsWith(`${item.path}/`)) && item.path.length > best.length) best = item.path;
      if (item.children) walk(item.children);
    }
  };
  sections.forEach((s) => walk(s.items));
  return best;
}
