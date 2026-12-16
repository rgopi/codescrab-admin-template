import { useContext } from 'react';
import { LayoutContext, type LayoutContextValue } from '@/layouts/LayoutProvider';

/** Access layout settings (sidebar, navbar, width, direction) and shell UI state. */
export function useLayout(): LayoutContextValue {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error('useLayout must be used inside <LayoutProvider>.');
  return ctx;
}
