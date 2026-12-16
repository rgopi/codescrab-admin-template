import { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { findTrail, visibleNavigation, type NavItem, type NavSection } from '@/configuration/navigation';
import { isRegistered } from '@/configuration/pages';

/** The navigation tree limited to built pages, plus the trail to the current page. */
export function useNavigation(): { sections: NavSection[]; trail: NavItem[]; pathname: string } {
  const { pathname } = useLocation();
  const sections = useMemo(() => visibleNavigation(isRegistered), []);
  const trail = useMemo(() => findTrail(sections, pathname), [sections, pathname]);
  return { sections, trail, pathname };
}
