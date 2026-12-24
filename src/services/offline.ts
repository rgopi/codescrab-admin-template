/** Installing the app and working without a connection. The service worker is public/sw.js. */
import { createStore, useStore } from '@/utilities/store';

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
export interface AppState {
  online: boolean;
  /** The browser offers to install the app. */
  canInstall: boolean;
  installed: boolean;
  /** Pages are kept for offline use. */
  offlineReady: boolean;
}
const browser = typeof window !== 'undefined';
const state = createStore<AppState>({ online: !browser || navigator.onLine, canInstall: false, installed: browser && !!window.matchMedia?.('(display-mode: standalone)').matches, offlineReady: false });
const patch = (p: Partial<AppState>) => state.set((s) => ({ ...s, ...p }));
let prompt: InstallPrompt | null = null;

/** Call once at start. The service worker runs only in the built app, so it never gets in the way while you develop. */
export function startOffline() {
  window.addEventListener('online', () => patch({ online: true }));
  window.addEventListener('offline', () => patch({ online: false }));
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    prompt = e as InstallPrompt;
    patch({ canInstall: true });
  });
  window.addEventListener('appinstalled', () => {
    prompt = null;
    patch({ canInstall: false, installed: true });
  });
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`)
      .then(() => navigator.serviceWorker.ready)
      .then(() => patch({ offlineReady: true }))
      .catch(() => patch({ offlineReady: false }));
  }
}

/** Shows the install window of the browser. Returns true when the person installs the app. */
export async function installApp(): Promise<boolean> {
  if (!prompt) return false;
  const p = prompt;
  prompt = null;
  await p.prompt();
  const { outcome } = await p.userChoice;
  patch({ canInstall: false });
  return outcome === 'accepted';
}

/** Deletes the pages kept for offline use. They are saved again on the next visit. */
export async function clearOfflineCopy(): Promise<number> {
  if (!('caches' in window)) return 0;
  const names = (await caches.keys()).filter((n) => n.startsWith('codescrab-'));
  await Promise.all(names.map((n) => caches.delete(n)));
  return names.length;
}
/** Files kept for offline use. */
export async function offlineFiles(): Promise<number> {
  if (!('caches' in window)) return 0;
  let n = 0;
  for (const name of await caches.keys()) if (name.startsWith('codescrab-')) n += (await (await caches.open(name)).keys()).length;
  return n;
}
export const useAppState = () => useStore(state);
