import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { findTrail, visibleNavigation, type NavItem, type NavSection } from '@/configuration/navigation';
import { isRegistered } from '@/configuration/pages';
import { useI18n } from '@/i18n';
import { useCanOpen, usePermissions, useRole } from '@/services/access';

/**
 * The navigation tree limited to built pages the signed-in role may open, in
 * the chosen language, plus the trail to the current page.
 */
export function useNavigation(): { sections: NavSection[]; trail: NavItem[]; pathname: string } {
  const { pathname } = useLocation();
  const { t, lang } = useI18n();
  const canOpen = useCanOpen();
  const role = useRole();
  const permissions = usePermissions();
  const sections = useMemo(() => {
    const translated = (items: NavItem[]): NavItem[] =>
      items.map((i) => ({ ...i, label: t(i.label), children: i.children && translated(i.children), badge: i.badge && { ...i.badge, text: t(i.badge.text) } }));
    return visibleNavigation((path) => isRegistered(path) && canOpen(path)).map((s) => ({ ...s, title: t(s.title), items: translated(s.items) }));
    // `t` and `canOpen` change only with the language, the role and its permissions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, role, permissions]);
  const trail = useMemo(() => findTrail(sections, pathname), [sections, pathname]);
  return { sections, trail, pathname };
}
