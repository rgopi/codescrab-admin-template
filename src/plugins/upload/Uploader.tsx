import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Alert, Badge, Progress } from '@/components/feedback/Feedback';
import { Modal, type ModalProps } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { formatBytes } from '@/utilities/format';
import type { Tone } from '@/utilities/tones';
import { newId } from '@/utilities/store';
import { checkFiles, demoTransport, overallProgress, type UploadItem, type UploadRules, type UploadStatus, type UploadTransport } from './uploads';

const STATUS: Record<UploadStatus, [label: string, tone: Tone, icon: string]> = {
  queued: ['Waiting', 'secondary', 'clock'],
  uploading: ['Uploading', 'primary', 'upload'],
  done: ['Done', 'success', 'check'],
  failed: ['Failed', 'danger', 'alert-triangle'],
  cancelled: ['Cancelled', 'warning', 'close'],
};

/** Upload queue state. `Uploader` is the ready-made screen for it. */
export function useUploads({ transport, parallel = 2, ...rules }: UploadRules & { transport: UploadTransport; parallel?: number }) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const [refused, setRefused] = useState<{ name: string; reason: string }[]>([]);
  const [running, setRunning] = useState(false);
  const aborts = useRef(new Map<string, AbortController>());
  const patch = useCallback((id: string, p: Partial<UploadItem>) => setItems((l) => l.map((i) => (i.id === id ? { ...i, ...p } : i))), []);

  useEffect(() => {
    const map = aborts.current;
    return () => map.forEach((a) => a.abort());
  }, []);

  // Start waiting files while there is room.
  useEffect(() => {
    if (!running) return;
    const busy = items.filter((i) => i.status === 'uploading').length;
    const waiting = items.filter((i) => i.status === 'queued');
    if (!busy && !waiting.length) return setRunning(false);
    for (const item of waiting.slice(0, Math.max(0, parallel - busy))) {
      if (aborts.current.has(item.id)) continue;
      const abort = new AbortController();
      aborts.current.set(item.id, abort);
      patch(item.id, { status: 'uploading', progress: 0, error: undefined });
      transport(item.file, { signal: abort.signal, onProgress: (p) => !abort.signal.aborted && patch(item.id, { progress: p }) })
        .then(() => patch(item.id, { status: 'done', progress: 100 }))
        .catch((e: unknown) => patch(item.id, abort.signal.aborted ? { status: 'cancelled' } : { status: 'failed', error: e instanceof Error && e.message ? e.message : 'The upload failed.' }))
        .finally(() => aborts.current.delete(item.id));
    }
  }, [items, running, parallel, patch, transport]);

  return {
    items,
    refused,
    running,
    progress: overallProgress(items),
    add: (files: File[]) => {
      const { accepted, refused: no } = checkFiles(items, files, rules);
      setRefused(no);
      setItems((l) => [...l, ...accepted.map((file): UploadItem => ({ id: newId('up'), file, status: 'queued', progress: 0 }))]);
    },
    start: () => setRunning(true),
    cancel: (id: string) => (aborts.current.has(id) ? aborts.current.get(id)!.abort() : patch(id, { status: 'cancelled' })),
    cancelAll: () => {
      aborts.current.forEach((a) => a.abort());
      setItems((l) => l.map((i) => (i.status === 'queued' ? { ...i, status: 'cancelled' } : i)));
    },
    retry: (id?: string) => {
      setItems((l) => l.map((i) => ((id ? i.id === id : i.status === 'failed') ? { ...i, status: 'queued', progress: 0, error: undefined } : i)));
      setRunning(true);
    },
    remove: (id: string) => {
      aborts.current.get(id)?.abort();
      setItems((l) => l.filter((i) => i.id !== id));
    },
    clearFinished: () => setItems((l) => l.filter((i) => i.status !== 'done' && i.status !== 'cancelled')),
    dismissRefused: () => setRefused([]),
  };
}

export interface UploaderProps extends UploadRules {
  /** Sends one file. The default only pretends; use `xhrTransport('/api/files')` for a real server. */
  transport?: UploadTransport;
  /** Files sent at the same time. */
  parallel?: number;
  /** Start as soon as files are added. */
  autoStart?: boolean;
  /** Called after every change, for example to keep a dialog open while files are being sent. */
  onChange?: (items: UploadItem[]) => void;
  className?: string;
}

/** File picker with drag and drop, a queue, progress for each file and in total, cancel and retry. */
export function Uploader({ transport, parallel, autoStart, onChange, className, accept, maxSize = 10 * 1024 * 1024, maxFiles = 10 }: UploaderProps) {
  const demo = useMemo(() => demoTransport(), []);
  const up = useUploads({ transport: transport ?? demo, parallel, accept, maxSize, maxFiles });
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { items } = up;
  const count = (s: UploadStatus) => items.filter((i) => i.status === s).length;
  const changed = useRef(onChange);
  changed.current = onChange;
  useEffect(() => changed.current?.(items), [items]);
  const add = (files: File[]) => {
    up.add(files);
    if (autoStart) up.start();
  };
  return (
    <div className={cn('grid gap-4', className)}>
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(Array.from(e.dataTransfer.files)); }}
        className={cn('grid justify-items-center rounded-card border-2 border-dashed px-6 py-8 text-center transition-colors', over ? 'border-primary bg-primary-soft' : 'border-border-strong')}
      >
        <Icon name="cloud-upload" size={30} className="text-fg-subtle" />
        <p className="mt-2 font-medium text-fg">Drop {maxFiles === 1 ? 'a file' : 'files'} here</p>
        <p className="mt-0.5 text-xs text-fg-muted">{accept?.length ? accept.join(', ') : 'Any type'}, up to {formatBytes(maxSize)} each{maxFiles > 1 && `, ${maxFiles} files at most`}</p>
        <Button size="sm" variant="outline" className="mt-3" onClick={() => input.current?.click()}>Choose {maxFiles === 1 ? 'a file' : 'files'}</Button>
        <input ref={input} type="file" className="sr-only" tabIndex={-1} aria-label="Choose files to upload" multiple={maxFiles > 1} accept={accept?.join(',')} onChange={(e) => { add(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
      </div>
      {up.refused.length > 0 && (
        <Alert tone="danger" title={up.refused.length === 1 ? 'One file was not added' : `${up.refused.length} files were not added`} dismissible onDismiss={up.dismissRefused}>
          <ul>{up.refused.map((r, i) => <li key={i} className="break-words"><b>{r.name}</b>: {r.reason}</li>)}</ul>
        </Alert>
      )}
      {items.length > 0 && (
        <>
          <div>
            <Progress value={up.progress} label={`${count('done')} of ${items.length} uploaded`} showValue tone={count('failed') ? 'warning' : 'primary'} />
            <div className="mt-3 flex flex-wrap gap-2">
              {up.running ? <Button size="sm" variant="outline" tone="danger" icon="close" onClick={up.cancelAll}>Cancel all</Button> : <Button size="sm" icon="upload" disabled={!count('queued')} onClick={up.start}>Upload{count('queued') > 0 && ` ${count('queued')}`}</Button>}
              {count('failed') > 0 && <Button size="sm" variant="outline" icon="refresh" onClick={() => up.retry()}>Try failed again</Button>}
              {count('done') + count('cancelled') > 0 && <Button size="sm" variant="ghost" tone="secondary" onClick={up.clearFinished}>Clear finished</Button>}
            </div>
          </div>
          <ul className="grid gap-2" aria-label="Files">
            {items.map((i) => {
              const [label, tone, icon] = STATUS[i.status];
              return (
                <li key={i.id} className="rounded-control border border-border p-3">
                  <div className="flex items-center gap-3">
                    <Icon name={i.file.type.startsWith('image/') ? 'image' : 'file'} className="shrink-0 text-fg-subtle" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-fg">{i.file.name}</p>
                      <p className="truncate text-xs text-fg-muted">{formatBytes(i.file.size)}{i.file.type && `, ${i.file.type}`}</p>
                    </div>
                    <Badge tone={tone} size="sm" icon={icon}>{label}</Badge>
                    {i.status === 'failed' && <Button size="sm" variant="ghost" icon="refresh" iconOnly aria-label={`Try ${i.file.name} again`} onClick={() => up.retry(i.id)} />}
                    {i.status === 'uploading' ? (
                      <Button size="sm" variant="ghost" tone="secondary" icon="close" iconOnly aria-label={`Cancel ${i.file.name}`} onClick={() => up.cancel(i.id)} />
                    ) : (
                      <Button size="sm" variant="ghost" tone="secondary" icon="trash" iconOnly aria-label={`Remove ${i.file.name}`} onClick={() => up.remove(i.id)} />
                    )}
                  </div>
                  {i.status === 'uploading' && <Progress className="mt-2" size="sm" value={i.progress} label={`Uploading ${i.file.name}`} hideLabel />}
                  {i.error && <p role="alert" className="mt-2 text-xs text-danger-soft-fg">{i.error}</p>}
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!transport && <p className="text-xs text-fg-muted">Demo: the progress is simulated and no file leaves this browser.</p>}
    </div>
  );
}

export interface UploadModalProps extends UploaderProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  /** See Modal: `false` keeps the page behind visible and ignores clicks outside. */
  backdrop?: ModalProps['backdrop'];
}

/** The uploader in a dialog. While files are being sent it asks before closing, because closing stops them. */
export function UploadModal({ open, onClose, title = 'Upload files', backdrop, onChange, ...rest }: UploadModalProps) {
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState(false);
  const close = () => {
    setAsk(false);
    onClose();
  };
  return (
    <Modal
      open={open}
      onClose={() => (busy && !ask ? setAsk(true) : close())}
      title={title}
      size="lg"
      backdrop={backdrop}
      footer={
        ask && busy ? (
          <>
            <span role="alert" className="me-auto text-sm text-fg">Files are still being sent. Closing stops them.</span>
            <Button size="sm" variant="outline" onClick={() => setAsk(false)}>Keep uploading</Button>
            <Button size="sm" tone="danger" onClick={close}>Stop and close</Button>
          </>
        ) : (
          <Button variant="outline" onClick={() => (busy ? setAsk(true) : close())}>Close</Button>
        )
      }
    >
      <Uploader
        {...rest}
        onChange={(items) => {
          setBusy(items.some((i) => i.status === 'uploading'));
          onChange?.(items);
        }}
      />
    </Modal>
  );
}
