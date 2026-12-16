import { useContext } from 'react';
import { ThemeContext, type ThemeContextValue } from '@/themes/ThemeProvider';

/** Access the current theme, appearance mode and custom accent. */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>.');
  return ctx;
}
