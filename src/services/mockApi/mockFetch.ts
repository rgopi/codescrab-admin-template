/**
 * A fetch() stand-in that routes /api/:resource to the mock search backend
 * (and /api/records to the paginated list behind the data table demo)
 * with a realistic network delay. Abort signals are honoured, so request
 * cancellation behaves as with a real server. Every request is logged for
 * the demos (sent, finished, cancelled).
 */
import { useSyncExternalStore } from 'react';

export interface MockRequestLogEntry {
  id: number;
  url: string;
  method: string;
  status: 'pending' | 'done' | 'cancelled';
  httpStatus?: number;
  ms?: number;
}

let log: MockRequestLogEntry[] = [];
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const update = (id: number, patch: Partial<MockRequestLogEntry>) => {
  log = log.map((e) => (e.id === id ? { ...e, ...patch } : e));
  emit();
};

/** Live list of mock requests (newest first), for request counters in demos. */
export function useMockRequestLog() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => log,
  );
}
export function clearMockRequestLog() {
  log = [];
  emit();
}

/** Latency range in ms. Change it to test slow networks. */
export const mockLatency = { min: 350, max: 750 };

export const mockFetch: typeof fetch = (input, init = {}) => {
  const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input.href : input.url, globalThis.location?.origin ?? 'http://localhost');
  const method = (init.method ?? 'GET').toUpperCase();
  const signal = init.signal ?? undefined;
  const id = ++seq;
  const started = performance.now();
  log = [{ id, url: url.pathname + url.search, method, status: 'pending' as const }, ...log].slice(0, 50);
  emit();

  return new Promise<Response>((resolve, reject) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const abort = () => {
      clearTimeout(timer);
      update(id, { status: 'cancelled', ms: Math.round(performance.now() - started) });
      reject(new DOMException('The request was cancelled.', 'AbortError'));
    };
    if (signal?.aborted) return abort();
    signal?.addEventListener('abort', abort, { once: true });

    const delay = mockLatency.min + Math.random() * (mockLatency.max - mockLatency.min);
    timer = setTimeout(async () => {
      signal?.removeEventListener('abort', abort);
      const m = url.pathname.match(/^\/api\/([a-z-]+)\/?$/);
      const headers: Record<string, string> = {};
      new Headers(init.headers).forEach((v, k) => (headers[k] = v));
      let result;
      if (!m) result = { status: 404, body: { success: false as const, message: 'Not found.' } };
      else if (method !== 'GET' && method !== 'POST') result = { status: 405, body: { success: false as const, message: 'Use GET or POST.' } };
      else {
        let input: Record<string, unknown> = Object.fromEntries(url.searchParams);
        if (method === 'POST') {
          try {
            input = { ...input, ...JSON.parse(String(init.body ?? '{}')) };
          } catch {
            result = { status: 400, body: { success: false as const, message: 'The request body is not valid JSON.' } };
          }
        }
        // The datasets load on the first request, so pages that never search do not download them.
        if (m[1] === 'records') {
          const { handleRecords } = await import('./recordsHandler');
          if (signal?.aborted) return;
          result ??= handleRecords(input);
        } else {
          const { handleSearch } = await import('./searchHandler');
          if (signal?.aborted) return;
          result ??= handleSearch(m[1]!, input, headers);
        }
      }
      update(id, { status: 'done', httpStatus: result.status, ms: Math.round(performance.now() - started) });
      resolve(new Response(JSON.stringify(result.body), { status: result.status, headers: { 'Content-Type': 'application/json' } }));
    }, delay);
  });
};
