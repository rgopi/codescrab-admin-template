/** Upload queue without any UI: checks, states, totals and the code that sends one file. */
import { formatBytes } from '@/utilities/format';

export type UploadStatus = 'queued' | 'uploading' | 'done' | 'failed' | 'cancelled';
export type FileInfo = Pick<File, 'name' | 'size' | 'type'>;

export interface UploadItem<F extends FileInfo = File> {
  id: string;
  file: F;
  status: UploadStatus;
  /** 0 to 100. */
  progress: number;
  error?: string;
}

export interface UploadRules {
  /** Types such as "image/*", "application/pdf" or ".csv". Everything is allowed by default. */
  accept?: string[];
  /** Largest file in bytes. */
  maxSize?: number;
  maxFiles?: number;
}

/** Sends one file. Reject to mark it as failed; the message is shown to the user. */
export type UploadTransport = (file: File, options: { signal: AbortSignal; onProgress: (percent: number) => void }) => Promise<void>;

export const matchesAccept = (file: FileInfo, accept?: string[]) =>
  !accept?.length ||
  accept.some((a) => (a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : a.startsWith('.') ? file.name.toLowerCase().endsWith(a.toLowerCase()) : file.type === a));

const sameFile = (a: FileInfo, b: FileInfo) => a.name === b.name && a.size === b.size && a.type === b.type;

/** Splits new files into those to add and those to refuse, with the reason. */
export function checkFiles<F extends FileInfo>(current: UploadItem<F>[], files: F[], { accept, maxSize = Infinity, maxFiles = Infinity }: UploadRules): { accepted: F[]; refused: { name: string; reason: string }[] } {
  const accepted: F[] = [];
  const refused: { name: string; reason: string }[] = [];
  for (const file of files) {
    const reason = !matchesAccept(file, accept)
      ? `This type is not allowed. Use ${accept!.join(', ')}.`
      : file.size > maxSize
        ? `The file is ${formatBytes(file.size)}. The limit is ${formatBytes(maxSize)}.`
        : file.size === 0
          ? 'The file is empty.'
          : [...current.map((i) => i.file), ...accepted].some((f) => sameFile(f, file))
            ? 'This file is already in the list.'
            : current.length + accepted.length >= maxFiles
              ? `Only ${maxFiles} ${maxFiles === 1 ? 'file is' : 'files are'} allowed.`
              : undefined;
    if (reason) refused.push({ name: file.name, reason });
    else accepted.push(file);
  }
  return { accepted, refused };
}

/** Progress of the whole queue by size. Cancelled files do not count. */
export function overallProgress(items: UploadItem<FileInfo>[]): number {
  const counted = items.filter((i) => i.status !== 'cancelled');
  const total = counted.reduce((n, i) => n + i.file.size, 0);
  return total ? Math.round(counted.reduce((n, i) => n + (i.file.size * (i.status === 'done' ? 100 : i.status === 'failed' ? 0 : i.progress)) / 100, 0) / total * 100) : 0;
}

/**
 * Sends each file as multipart/form-data. The server should answer with a 2xx
 * status, or with an error status and `{ "message": "..." }`.
 */
export const xhrTransport =
  (url: string, { field = 'file', headers = {} }: { field?: string; headers?: Record<string, string> } = {}): UploadTransport =>
  (file, { signal, onProgress }) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);
      Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) return resolve();
        let message = `The server refused the file (${xhr.status}).`;
        try {
          message = (JSON.parse(xhr.responseText) as { message?: string }).message ?? message;
        } catch {
          /* not JSON: keep the default message */
        }
        reject(new Error(message));
      };
      xhr.onerror = () => reject(new Error('The connection was lost.'));
      xhr.onabort = () => reject(new DOMException('Cancelled', 'AbortError'));
      signal.addEventListener('abort', () => xhr.abort(), { once: true });
      const body = new FormData();
      body.append(field, file);
      xhr.send(body);
    });

/** Pretends to upload, for demos: nothing leaves the browser. A file with "fail" in its name fails the first time. */
export function demoTransport(msPerStep = 120): UploadTransport {
  const failed = new Set<string>();
  return (file, { signal, onProgress }) =>
    new Promise((resolve, reject) => {
      let pct = 0;
      const stop = () => {
        clearInterval(timer);
        reject(new DOMException('Cancelled', 'AbortError'));
      };
      const timer = setInterval(() => {
        pct = Math.min(100, pct + 4 + Math.random() * 9);
        onProgress(pct);
        if (pct > 55 && /fail/i.test(file.name) && !failed.has(file.name)) {
          failed.add(file.name);
          clearInterval(timer);
          signal.removeEventListener('abort', stop);
          return reject(new Error('The connection was lost.'));
        }
        if (pct >= 100) {
          clearInterval(timer);
          signal.removeEventListener('abort', stop);
          resolve();
        }
      }, msPerStep);
      signal.addEventListener('abort', stop, { once: true });
    });
}
