import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_LAYOUT,
  LAYOUT_STORAGE_KEY,
  normalizeLayout,
  type LayoutSettings,
} from '@/configuration/layout.config';

export interface LayoutContextValue {
  settings: LayoutSettings;
  update: (patch: Partial<LayoutSettings>) => void;
  reset: () => void;
  /** Mobile off-canvas sidebar. */
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  /** Global command palette (Ctrl+K). */
  paletteOpen: boolean;
  setPaletteOpen: (open: boolean) => void;
  /** Layout customizer drawer. */
  customizerOpen: boolean;
  setCustomizerOpen: (open: boolean) => void;
}

export const LayoutContext = createContext<LayoutContextValue | null>(null);

function readLayout(): LayoutSettings {
  try {
    const raw = window.localStorage.getItem(LAYOUT_STORAGE_KEY);
    return raw ? normalizeLayout(JSON.parse(raw)) : DEFAULT_LAYOUT;
  } catch {
    return DEFAULT_LAYOUT;
  }
}

export function LayoutProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<LayoutSettings>(readLayout);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [customizerOpen, setCustomizerOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dir = settings.direction;
    try {
      window.localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* storage unavailable */
    }
  }, [settings]);

  // Global shortcuts: Ctrl/Cmd+K opens the command palette.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const update = useCallback((patch: Partial<LayoutSettings>) => setSettings((s) => ({ ...s, ...patch })), []);
  const reset = useCallback(() => setSettings(DEFAULT_LAYOUT), []);

  const value = useMemo<LayoutContextValue>(
    () => ({
      settings,
      update,
      reset,
      mobileOpen,
      setMobileOpen,
      paletteOpen,
      setPaletteOpen,
      customizerOpen,
      setCustomizerOpen,
    }),
    [settings, update, reset, mobileOpen, paletteOpen, customizerOpen],
  );

  return <LayoutContext.Provider value={value}>{children}</LayoutContext.Provider>;
}
