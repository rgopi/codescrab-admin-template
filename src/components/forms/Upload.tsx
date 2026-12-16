import { useEffect, useId, useRef, useState, type DragEvent } from 'react';
import { Icon } from '@/icons/Icon';
import { useFieldControl } from './Field';
import { cn } from '@/utilities/cn';
import { formatBytes } from '@/utilities/format';

/** Styled native file input. */
export function FileInput({
  accept,
  multiple,
  onFiles,
  disabled,
  className,
  buttonLabel = 'Choose file',
}: {
  accept?: string;
  multiple?: boolean;
  onFiles?: (files: File[]) => void;
  disabled?: boolean;
  className?: string;
  buttonLabel?: string;
}) {
  const [names, setNames] = useState<string[]>([]);
  // Inside a <Field>, use its id so the field label points at this input.
  const fieldId = useFieldControl({}).id;
  const autoId = useId();
  const id = fieldId ?? autoId;
  return (
    <div className={cn('flex items-center overflow-hidden rounded-control border border-border-strong bg-surface text-sm', disabled && 'opacity-60', className)}>
      <label
        htmlFor={id}
        className={cn('shrink-0 cursor-pointer border-e border-border-strong bg-surface-muted px-3 py-2 font-medium text-fg hover:bg-border', disabled && 'cursor-not-allowed')}
      >
        {buttonLabel}
      </label>
      <span className="min-w-0 truncate px-3 text-fg-muted">{names.length ? names.join(', ') : 'No file chosen'}</span>
      <input
        id={id}
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          setNames(files.map((f) => f.name));
          onFiles?.(files);
        }}
      />
    </div>
  );
}

export interface DropzoneFile {
  id: string;
  file: File;
  /** Object URL for image previews. */
  preview?: string;
  progress: number;
  error?: string;
}

export interface DropzoneProps {
  accept?: string[];
  /** Maximum size per file in bytes. */
  maxSize?: number;
  maxFiles?: number;
  /** Simulate an upload with progress (demo). Replace with your API call. */
  simulateUpload?: boolean;
  onChange?: (files: File[]) => void;
  className?: string;
}

const matchesAccept = (file: File, accept?: string[]) =>
  !accept?.length ||
  accept.some((a) => (a.endsWith('/*') ? file.type.startsWith(a.slice(0, -1)) : a.startsWith('.') ? file.name.toLowerCase().endsWith(a) : file.type === a));

/** Drag-and-drop uploader with type/size validation, previews, progress and remove. */
export function Dropzone({ accept, maxSize = 5 * 1024 * 1024, maxFiles = 10, simulateUpload = true, onChange, className }: DropzoneProps) {
  const [files, setFiles] = useState<DropzoneFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach((id) => window.clearInterval(id));
  }, []);
  useEffect(() => () => files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const add = (list: File[]) => {
    const room = maxFiles - files.length;
    const next: DropzoneFile[] = list.slice(0, Math.max(room, 0)).map((file) => {
      const error = !matchesAccept(file, accept)
        ? 'File type not allowed'
        : file.size > maxSize
          ? `Larger than ${formatBytes(maxSize)}`
          : undefined;
      return {
        id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        preview: !error && file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
        progress: error ? 0 : simulateUpload ? 0 : 100,
        error,
      };
    });
    if (list.length > room) {
      next.push({ id: `limit-${Date.now()}`, file: list[room], progress: 0, error: `Only ${maxFiles} files allowed` });
    }
    setFiles((prev) => {
      const all = [...prev, ...next];
      onChange?.(all.filter((f) => !f.error).map((f) => f.file));
      return all;
    });
    if (simulateUpload) {
      for (const f of next.filter((x) => !x.error)) {
        const timer = window.setInterval(() => {
          setFiles((prev) =>
            prev.map((p) => (p.id === f.id ? { ...p, progress: Math.min(100, p.progress + 8 + Math.random() * 20) } : p)),
          );
        }, 180);
        timers.current.push(timer);
        window.setTimeout(() => window.clearInterval(timer), 3000);
      }
    }
  };

  const remove = (id: string) =>
    setFiles((prev) => {
      const gone = prev.find((f) => f.id === id);
      if (gone?.preview) URL.revokeObjectURL(gone.preview);
      const all = prev.filter((f) => f.id !== id);
      onChange?.(all.filter((f) => !f.error).map((f) => f.file));
      return all;
    });

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    add(Array.from(e.dataTransfer.files));
  };

  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files: drop them here or press Enter to browse"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-10 text-center transition-colors',
          dragging ? 'border-primary bg-primary-soft/60' : 'border-border-strong bg-surface hover:border-primary hover:bg-surface-muted/50',
        )}
      >
        <span className="grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-fg">
          <Icon name="cloud-upload" size={24} />
        </span>
        <p className="mt-3 text-sm font-medium text-fg">
          <span className="text-link">Click to upload</span> or drag and drop
        </p>
        <p className="mt-1 text-xs text-fg-muted">
          {accept?.length ? accept.join(', ') : 'Any file type'} · up to {formatBytes(maxSize)} · max {maxFiles} files
        </p>
        <input
          ref={inputRef}
          type="file"
          aria-label="Choose files to upload"
          multiple={maxFiles > 1}
          accept={accept?.join(',')}
          className="sr-only"
          tabIndex={-1}
          onChange={(e) => {
            add(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-3 space-y-2" aria-label="Selected files">
          {files.map((f) => (
            <li key={f.id} className={cn('flex items-center gap-3 rounded-control border p-2.5', f.error ? 'border-danger/40 bg-danger-soft/40' : 'border-border bg-surface')}>
              {f.preview ? (
                <img src={f.preview} alt="" className="size-10 shrink-0 rounded-md object-cover" />
              ) : (
                <span className="grid size-10 shrink-0 place-items-center rounded-md bg-surface-muted text-fg-subtle">
                  <Icon name="file" size={20} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium text-fg">{f.file?.name}</p>
                  <span className="shrink-0 text-xs text-fg-subtle">{f.file ? formatBytes(f.file.size) : ''}</span>
                </div>
                {f.error ? (
                  <p className="text-xs font-medium text-danger-soft-fg">{f.error}</p>
                ) : (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 rounded-full bg-surface-muted">
                      <div className={cn('h-1.5 rounded-full transition-all', f.progress >= 100 ? 'bg-success' : 'bg-primary')} style={{ width: `${f.progress}%` }} />
                    </div>
                    <span className="w-10 text-end text-xs text-fg-subtle">{f.progress >= 100 ? 'Done' : `${Math.round(f.progress)}%`}</span>
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => remove(f.id)}
                aria-label={`Remove ${f.file?.name ?? 'file'}`}
                className="grid size-8 shrink-0 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-danger"
              >
                <Icon name="trash" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
