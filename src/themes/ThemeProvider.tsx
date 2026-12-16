import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ColorMode, ResolvedMode, ThemeId } from '@/configuration/theme.config';
import {
  applyPreference,
  isHexColor,
  readPreference,
  watchSystemMode,
  writePreference,
  type ThemePreference,
} from './theme-manager';

export interface ThemeContextValue extends ThemePreference {
  /** The mode actually applied ("system" resolved to light or dark). */
  resolvedMode: ResolvedMode;
  setTheme: (theme: ThemeId) => void;
  setMode: (mode: ColorMode) => void;
  /** Pass null to return to the theme's built-in primary color. */
  setAccent: (accent: string | null) => void;
  reset: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPref] = useState<ThemePreference>(readPreference);
  const [resolvedMode, setResolvedMode] = useState<ResolvedMode>(() => applyPreference(pref));

  // Apply and persist on every change.
  useEffect(() => {
    setResolvedMode(applyPreference(pref));
    writePreference(pref);
  }, [pref]);

  // Follow the OS while in "system" mode.
  useEffect(() => {
    if (pref.mode !== 'system') return;
    return watchSystemMode(() => setResolvedMode(applyPreference(pref)));
  }, [pref]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key?.startsWith('codescrab:')) setPref(readPreference());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTheme = useCallback((theme: ThemeId) => setPref((p) => ({ ...p, theme })), []);
  const setMode = useCallback((mode: ColorMode) => setPref((p) => ({ ...p, mode })), []);
  const setAccent = useCallback(
    (accent: string | null) => setPref((p) => ({ ...p, accent: accent && isHexColor(accent) ? accent : null })),
    [],
  );
  const reset = useCallback(() => setPref({ theme: 'ocean-blue', mode: 'system', accent: null }), []);

  const value = useMemo<ThemeContextValue>(
    () => ({ ...pref, resolvedMode, setTheme, setMode, setAccent, reset }),
    [pref, resolvedMode, setTheme, setMode, setAccent, reset],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
