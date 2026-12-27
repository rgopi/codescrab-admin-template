/**
 * The menu, shared by the sidebar, the horizontal menu and the breadcrumbs.
 * Links to pages that are not registered in pages.ts are left out.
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

export const NAVIGATION: NavSection[] = [
  {
    id: 'main',
    title: 'Main',
    items: [
      { id: 'home', label: 'Home', icon: 'home', path: '/home' },
      // A group: { id: 'orders', label: 'Orders', icon: 'cart', children: [{ id: 'order-list', label: 'Order list', path: '/orders' }] },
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
  return items.flatMap((item) => (item.children?.some((c) => c.icon) ? unwrapMenus(item.children) : [item]));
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
