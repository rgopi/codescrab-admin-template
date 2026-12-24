import { useSyncExternalStore } from 'react';

export interface Store<T> {
  get: () => T;
  set: (next: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
}

export interface StoreOptions<T> {
  /** localStorage key. Without it the value lasts until the page is reloaded. */
  key?: string;
  /** Checks a stored value. Return undefined to fall back to the initial value. */
  read?: (stored: unknown) => T | undefined;
}

/**
 * A value shared between pages, optionally kept in localStorage.
 * Swap `set` for a call to your API when you connect a server.
 */
export function createStore<T>(initial: T, { key, read }: StoreOptions<T> = {}): Store<T> {
  let value = initial;
  if (key && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw !== null) {
        const stored: unknown = JSON.parse(raw);
        value = (read ? read(stored) : (stored as T)) ?? initial;
      }
    } catch {
      /* storage unavailable or damaged: keep the initial value */
    }
  }
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next) => {
      value = typeof next === 'function' ? (next as (current: T) => T)(value) : next;
      if (key && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
        } catch {
          /* storage unavailable or full */
        }
      }
      listeners.forEach((l) => l());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const useStore = <T,>(store: Store<T>): T => useSyncExternalStore(store.subscribe, store.get, store.get);

/** Reads a stored array, keeping only the entries that pass the check. */
export const readArray = <T,>(ok: (v: Record<string, unknown>) => boolean) => (stored: unknown): T[] | undefined =>
  Array.isArray(stored) ? (stored.filter((v) => v && typeof v === 'object' && ok(v as Record<string, unknown>)) as T[]) : undefined;

let counter = 0;
/** Short unique id for records made in the browser. */
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}${(counter++).toString(36)}`;
