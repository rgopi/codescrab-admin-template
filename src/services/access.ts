/**
 * Role-based access: roles, what each one may do, and the checks used by the
 * menus, the router and the buttons. The role and the permissions come from
 * this browser in the demo. Load them from your API after sign-in instead.
 *
 * Hiding a page in the browser is a convenience, not security. Your API must
 * check every request as well.
 */
import { createStore, useStore } from '@/utilities/store';

export type RoleId = 'admin' | 'manager' | 'editor' | 'support' | 'finance' | 'viewer';

export interface Role {
  id: RoleId;
  name: string;
  description: string;
  tone: 'primary' | 'danger' | 'success' | 'warning' | 'info' | 'secondary';
  system?: boolean;
}

export const ROLES: Role[] = [
  { id: 'admin', name: 'Administrator', description: 'Full access, including billing, users and security settings.', tone: 'danger', system: true },
  { id: 'manager', name: 'Manager', description: 'Manages team members, projects, orders and reports.', tone: 'primary' },
  { id: 'editor', name: 'Editor', description: 'Creates and edits products, posts and pages.', tone: 'info' },
  { id: 'finance', name: 'Finance', description: 'Invoices, payments, refunds and tax reports.', tone: 'success' },
  { id: 'support', name: 'Support agent', description: 'Answers tickets and views customers and orders.', tone: 'warning' },
  { id: 'viewer', name: 'Viewer', description: 'Read-only access to dashboards and reports.', tone: 'secondary', system: true },
];
export const roleById = (id: RoleId) => ROLES.find((r) => r.id === id)!;

export const MODULES = [
  { id: 'dashboard', label: 'Dashboards and reports' },
  { id: 'orders', label: 'Orders' },
  { id: 'products', label: 'Products and inventory' },
  { id: 'customers', label: 'Customers' },
  { id: 'invoices', label: 'Invoices and payments' },
  { id: 'content', label: 'Blog and pages' },
  { id: 'support', label: 'Support tickets' },
  { id: 'users', label: 'Users and roles' },
  { id: 'settings', label: 'Workspace settings' },
] as const;
export const ACTIONS = ['view', 'create', 'edit', 'delete', 'export'] as const;
export type ModuleId = (typeof MODULES)[number]['id'];
export type Action = (typeof ACTIONS)[number];
export type PermissionSet = Record<ModuleId, Action[]>;

const all: Action[] = [...ACTIONS];
const read: Action[] = ['view'];
const none: Action[] = [];
export const DEFAULT_PERMISSIONS: Record<RoleId, PermissionSet> = {
  admin: { dashboard: all, orders: all, products: all, customers: all, invoices: all, content: all, support: all, users: all, settings: all },
  manager: { dashboard: ['view', 'export'], orders: ['view', 'create', 'edit', 'export'], products: ['view', 'create', 'edit'], customers: ['view', 'create', 'edit', 'export'], invoices: ['view', 'export'], content: ['view', 'edit'], support: ['view', 'edit'], users: ['view', 'create', 'edit'], settings: read },
  editor: { dashboard: read, orders: read, products: ['view', 'create', 'edit'], customers: none, invoices: none, content: ['view', 'create', 'edit', 'delete'], support: none, users: none, settings: none },
  finance: { dashboard: ['view', 'export'], orders: ['view', 'export'], products: read, customers: read, invoices: all, content: none, support: none, users: none, settings: none },
  support: { dashboard: read, orders: ['view', 'edit'], products: read, customers: ['view', 'edit'], invoices: read, content: none, support: ['view', 'create', 'edit'], users: none, settings: none },
  viewer: { dashboard: read, orders: read, products: read, customers: read, invoices: none, content: read, support: none, users: none, settings: none },
};

/* ---------- which page belongs to which module ---------- */

/** Longest matching start wins. A page without a match is open to every role. */
const PAGE_MODULES: [start: string, module: ModuleId][] = [
  ['/dashboards', 'dashboard'],
  ['/dashboards/finance', 'invoices'],
  ['/ecommerce/products', 'products'],
  ['/ecommerce/orders', 'orders'],
  ['/ecommerce/customers', 'customers'],
  ['/ecommerce/marketing', 'products'],
  ['/ecommerce/sales', 'invoices'],
  ['/business/clients', 'customers'],
  ['/business/contracts', 'invoices'],
  ['/business/expenses', 'invoices'],
  ['/business/invoices', 'invoices'],
  ['/business/purchase-orders', 'invoices'],
  ['/business/quotations', 'invoices'],
  ['/business/reports', 'dashboard'],
  ['/cms', 'content'],
  ['/apps/tickets', 'support'],
  ['/users', 'users'],
  ['/crm', 'customers'],
  ['/pos', 'orders'],
  ['/school', 'customers'],
  ['/hospital', 'customers'],
  ['/hr', 'users'],
  ['/hr/payroll', 'invoices'],
  ['/bookings', 'orders'],
  ['/workspace', 'settings'],
  ['/workflows', 'settings'],
  ['/market', 'dashboard'],
  ['/real-estate', 'customers'],
  ['/cinema/halls', 'products'],
  ['/classifieds/manage', 'content'],
];

export function moduleFor(path: string): ModuleId | undefined {
  let best: [string, ModuleId] | undefined;
  for (const entry of PAGE_MODULES) if ((path === entry[0] || path.startsWith(`${entry[0]}/`)) && entry[0].length > (best?.[0].length ?? 0)) best = entry;
  return best?.[1];
}

/** The action a page needs. Pages that add or change records need more than "view". */
export function actionFor(path: string): Action {
  const end = path.split('/').pop();
  return end === 'add' || end === 'create' ? 'create' : end === 'edit' ? 'edit' : 'view';
}

/* ---------- state ---------- */

const isRole = (v: unknown): v is RoleId => ROLES.some((r) => r.id === v);
const roleStore = createStore<RoleId>('admin', { key: 'codescrab:role', read: (v) => (isRole(v) ? v : undefined) });

/** Fills gaps with the defaults and drops unknown actions. The administrator always has everything. */
export function normalizePermissions(input: unknown): Record<RoleId, PermissionSet> {
  const stored = (input && typeof input === 'object' ? input : {}) as Record<string, Record<string, unknown> | undefined>;
  return Object.fromEntries(
    ROLES.map(({ id }) => [
      id,
      Object.fromEntries(
        MODULES.map((m) => {
          const list = stored[id]?.[m.id];
          return [m.id, id !== 'admin' && Array.isArray(list) ? ACTIONS.filter((a) => list.includes(a)) : DEFAULT_PERMISSIONS[id][m.id]];
        }),
      ),
    ]),
  ) as Record<RoleId, PermissionSet>;
}
const permissionStore = createStore(DEFAULT_PERMISSIONS, { key: 'codescrab:permissions', read: normalizePermissions });

export const setRole = (role: RoleId) => roleStore.set(role);
export const setPermissions = (role: RoleId, set: PermissionSet) => {
  if (role !== 'admin') permissionStore.set((p) => ({ ...p, [role]: set }));
};
export const useRole = () => useStore(roleStore);
export const usePermissions = () => useStore(permissionStore);

/* ---------- checks ---------- */

export const allowed = (set: PermissionSet, module: ModuleId, action: Action = 'view') => set[module].includes(action);
export function pageAllowed(set: PermissionSet, path: string): boolean {
  const module = moduleFor(path);
  return !module || allowed(set, module, actionFor(path));
}

/** `can('orders', 'edit')` for the signed-in role. */
export function useCan() {
  const role = useRole();
  const set = usePermissions()[role];
  return (module: ModuleId, action: Action = 'view') => allowed(set, module, action);
}

/** `canOpen('/users/list')` for the signed-in role. */
export function useCanOpen() {
  const role = useRole();
  const set = usePermissions()[role];
  return (path: string) => pageAllowed(set, path);
}
