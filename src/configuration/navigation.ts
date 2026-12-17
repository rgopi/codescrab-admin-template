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
}

const leaf = (base: string, entries: [slug: string, label: string][]): NavItem[] =>
  entries.map(([slug, label]) => ({ id: `${base}/${slug}`, label, path: `${base}/${slug}` }));

export const NAVIGATION: NavSection[] = [
  {
    id: 'main',
    title: 'Main',
    items: [
      { id: 'getting-started', label: 'Getting started', icon: 'home', path: '/getting-started' },
      {
        id: 'dashboards',
        label: 'Dashboards',
        icon: 'dashboard',
        badge: { text: '15', tone: 'primary' },
        children: leaf('/dashboards', [
          ['default', 'Default'],
          ['analytics', 'Analytics'],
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
          ['support', 'Support'],
        ]),
      },
    ],
  },
  {
    id: 'apps',
    title: 'Apps',
    items: [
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
      { id: 'chat', label: 'Chat', icon: 'chat', path: '/apps/chat' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar', path: '/apps/calendar' },
      { id: 'contacts', label: 'Contacts', icon: 'users', path: '/apps/contacts' },
      { id: 'file-manager', label: 'File manager', icon: 'folder', path: '/apps/file-manager' },
      { id: 'tickets', label: 'Support tickets', icon: 'ticket', path: '/apps/tickets' },
      { id: 'notifications', label: 'Notifications', icon: 'bell', path: '/apps/notifications' },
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
    ],
  },
  {
    id: 'modules',
    title: 'Modules',
    items: [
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
              ['reviews', 'Product reviews'],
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
          ['teams', 'Teams'],
          ['projects', 'Projects'],
          ['tasks', 'Tasks'],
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
      {
        id: 'users',
        label: 'Users',
        icon: 'users',
        children: leaf('/users', [
          ['list', 'User management'],
          ['details', 'User details'],
          ['groups', 'User groups'],
          ['roles', 'Roles and permissions'],
          ['directory', 'User directory'],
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
    ],
  },
  {
    id: 'pages',
    title: 'Pages',
    items: [
      {
        id: 'pages-all',
        label: 'Pages',
        icon: 'file',
        mega: true,
        children: [
          {
            id: 'pages-auth',
            label: 'Authentication',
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
            label: 'Errors and status',
            children: [
              ...leaf('/errors', [
                ['404', '404 Not found'],
                ['500', '500 Server error'],
                ['403', '403 Forbidden'],
                ['401', '401 Unauthorized'],
              ]),
              ...leaf('/status', [
                ['coming-soon', 'Coming soon'],
                ['maintenance', 'Maintenance'],
              ]),
            ],
          },
          {
            id: 'pages-utility',
            label: 'Utility',
            children: leaf('/pages', [
              ['blank', 'Empty page'],
              ['timeline', 'Timeline'],
              ['activity', 'Activity feed'],
              ['search', 'Search results'],
              ['invoice', 'Invoice print'],
              ['sitemap', 'Sitemap'],
            ]),
          },
          {
            id: 'pages-site',
            label: 'Website',
            children: leaf('/pages', [
              ['pricing', 'Pricing'],
              ['faq', 'FAQ'],
              ['contact', 'Contact us'],
              ['about', 'About us'],
            ]),
          },
        ],
      },
    ],
  },
  {
    id: 'ui',
    title: 'UI kit',
    items: [
      { id: 'components', label: 'Components', icon: 'shapes', path: '/ui/components' },
      { id: 'plugins', label: 'Plugins', icon: 'plug', path: '/ui/plugins' },
      { id: 'charts', label: 'Charts', icon: 'chart-pie', path: '/ui/charts' },
      { id: 'forms', label: 'Forms', icon: 'check-square', path: '/ui/forms' },
      { id: 'image-gallery', label: 'Image gallery', icon: 'images', path: '/ui/gallery' },
      { id: 'icons', label: 'Icons', icon: 'grid', path: '/ui/icons' },
      { id: 'page-explorer', label: 'Page explorer', icon: 'layers', path: '/ui/pages' },
      { id: 'layout-explorer', label: 'Layout explorer', icon: 'layout-columns', path: '/ui/layouts' },
    ],
  },
  {
    id: 'customize',
    title: 'Customize',
    items: [
      { id: 'theme-preview', label: 'Theme preview', icon: 'palette', path: '/system/theme-preview' },
      { id: 'theme-builder', label: 'Theme builder', icon: 'droplet', path: '/system/theme-builder' },
      { id: 'layout-settings', label: 'Layout settings', icon: 'sliders', path: '/settings/layout' },
      { id: 'customize-layouts', label: 'Layout explorer', icon: 'layout-sidebar', path: '/ui/layouts' },
      { id: 'customize-pages', label: 'Page explorer', icon: 'sitemap', path: '/ui/pages' },
      { id: 'documentation', label: 'Documentation', icon: 'code', path: '/documentation' },
    ],
  },
  {
    id: 'legal',
    title: 'Legal',
    items: [
      { id: 'license', label: 'License', icon: 'certificate', path: '/legal/license' },
      { id: 'third-party', label: 'Third-party notices', icon: 'file-text', path: '/legal/third-party' },
      { id: 'third-party-updates', label: 'Third-party updates', icon: 'refresh', path: '/legal/updates', badge: { text: 'New', tone: 'info' } },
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
