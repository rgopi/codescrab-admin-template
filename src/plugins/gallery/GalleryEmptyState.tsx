import type { ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { EmptyState } from '@/components/feedback/Feedback';
import { cn } from '@/utilities/cn';

export interface GalleryEmptyStateProps {
  title?: ReactNode;
  description?: ReactNode;
  /** Shows a "Show all pictures" button. */
  onReset?: () => void;
  actions?: ReactNode;
  className?: string;
}

/** Shown when there is nothing to display (no pictures, or a filter matches none). */
export function GalleryEmptyState({ title = 'No pictures here yet', description = 'Try another category or upload a picture.', onReset, actions, className }: GalleryEmptyStateProps) {
  return (
    <EmptyState
      icon="image-off"
      title={title}
      description={description}
      className={cn('rounded-card border border-dashed border-border', className)}
      actions={
        (onReset || actions) && (
          <>
            {onReset && (
              <Button variant="outline" size="sm" icon="images" onClick={onReset}>
                Show all pictures
              </Button>
            )}
            {actions}
          </>
        )
      }
    />
  );
}
