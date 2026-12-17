import { useRef, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { cn } from '@/utilities/cn';

export interface GalleryToolbarProps {
  /** Pictures shown after filtering. */
  shown: number;
  total: number;
  /** Shows the Select button. */
  selectable?: boolean;
  selecting?: boolean;
  onSelectingChange?: (on: boolean) => void;
  selectedCount?: number;
  onSelectAll?: () => void;
  onClearSelection?: () => void;
  /** Extra buttons shown while pictures are selected (for example Delete). */
  selectionActions?: ReactNode;
  /** Shows an Upload button; receives the chosen image files. */
  onUpload?: (files: File[]) => void;
  /** Anything else on the start side, usually the category filter. */
  children?: ReactNode;
  className?: string;
}

/** Filter slot, result count, selection controls and upload. */
export function GalleryToolbar({
  shown,
  total,
  selectable,
  selecting,
  onSelectingChange,
  selectedCount = 0,
  onSelectAll,
  onClearSelection,
  selectionActions,
  onUpload,
  children,
  className,
}: GalleryToolbarProps) {
  const file = useRef<HTMLInputElement>(null);
  return (
    <div className={cn('mb-4 flex flex-wrap items-center gap-3', className)}>
      <div className="min-w-0 flex-1">{children}</div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm text-fg-muted tabular-nums" aria-live="polite">
          {selecting ? `${selectedCount} selected` : shown === total ? `${total} pictures` : `${shown} of ${total} pictures`}
        </p>
        {selecting && (
          <>
            <Button size="sm" variant="ghost" onClick={onSelectAll}>
              Select all
            </Button>
            <Button size="sm" variant="ghost" onClick={onClearSelection} disabled={!selectedCount}>
              Clear
            </Button>
            {selectionActions}
          </>
        )}
        {selectable && (
          <Button size="sm" variant={selecting ? 'solid' : 'outline'} tone={selecting ? 'primary' : 'light'} icon={selecting ? 'close' : 'check-square'} aria-pressed={!!selecting} onClick={() => onSelectingChange?.(!selecting)}>
            {selecting ? 'Done' : 'Select'}
          </Button>
        )}
        {onUpload && (
          <>
            <input
              ref={file}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(e) => {
                const files = [...(e.target.files ?? [])].filter((f) => f.type.startsWith('image/'));
                if (files.length) onUpload(files);
                e.target.value = '';
              }}
            />
            <Button size="sm" icon="upload" onClick={() => file.current?.click()}>
              Upload
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
