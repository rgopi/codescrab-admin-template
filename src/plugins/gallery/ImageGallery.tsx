import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { ImageViewerProps } from '@/plugins/media/ImageViewer';
import { cn } from '@/utilities/cn';
import { GalleryEmptyState } from './GalleryEmptyState';
import { GalleryFilter } from './GalleryFilter';
import { ASPECT, GalleryGrid } from './GalleryGrid';
import { GalleryLightbox } from './GalleryLightbox';
import { GalleryMasonry } from './GalleryMasonry';
import { GalleryToolbar } from './GalleryToolbar';
import { GAP, RADIUS, type GalleryAspect, type GalleryCaptions, type GalleryColumns, type GalleryImage, type GalleryRadius, type GallerySpacing } from './types';

export interface ImageGalleryProps {
  images: GalleryImage[];
  /** 'grid' crops every picture to one shape; 'masonry' keeps each picture's own shape. Default 'grid'. */
  layout?: 'grid' | 'masonry';
  /** Columns on wide screens (fewer on small screens). Default 4. */
  columns?: GalleryColumns;
  /** Space between pictures. Default 'md'. */
  spacing?: GallerySpacing;
  /** Corner rounding. Default 'md' (the theme's card radius). */
  radius?: GalleryRadius;
  /** Tile shape in the grid layout. Default '4/3'. */
  aspect?: GalleryAspect;
  /** Titles and descriptions: true picks 'overlay' for grid and 'below' for masonry. Default true. */
  showCaptions?: boolean | Exclude<GalleryCaptions, 'none'>;
  /** Category chips built from each picture's `category`. Default false. */
  showFilters?: boolean;
  /** Category selected first. Default 'All'. */
  defaultCategory?: string;
  /** Open the lightbox on click. Default true. */
  enableLightbox?: boolean;
  /** Options passed to the lightbox. */
  lightbox?: Pick<ImageViewerProps, 'thumbnails' | 'loop' | 'download' | 'details' | 'fullscreen'>;
  /** Show the toolbar (count, selection, upload). Default: on when filters, selection or upload are on. */
  showToolbar?: boolean;
  /** Adds a Select button; clicking a picture then toggles it. */
  selectable?: boolean;
  /** Called with the selected ids whenever the selection changes. */
  onSelectionChange?: (ids: string[]) => void;
  /** Buttons shown while pictures are selected; receives the selected ids and a function that clears the selection. */
  selectionActions?: (ids: string[], clear: () => void) => ReactNode;
  /** Adds an Upload button; receives the chosen image files. */
  onUpload?: (files: File[]) => void;
  /** Shows skeleton tiles instead of pictures. */
  loading?: boolean;
  /** Number of skeleton tiles. Default columns × 2. */
  skeletonCount?: number;
  /** Replaces the default empty state. */
  emptyState?: ReactNode;
  /** Masonry only: narrowest column width before one is dropped. Default 220. */
  minColumnWidth?: number;
  className?: string;
}

const ALL = 'All';
const SKELETON_SHAPES = ['aspect-[4/3]', 'aspect-[3/4]', 'aspect-square', 'aspect-[3/2]', 'aspect-[4/5]'];

/**
 * Image gallery: grid or masonry layout, category filters, captions, lazy
 * loading with skeletons, empty state, selection mode, upload and a lightbox
 * with keyboard, swipe, zoom, details and full screen.
 */
export function ImageGallery({
  images,
  layout = 'grid',
  columns = 4,
  spacing = 'md',
  radius = 'md',
  aspect = '4/3',
  showCaptions = true,
  showFilters = false,
  defaultCategory = ALL,
  enableLightbox = true,
  lightbox,
  showToolbar,
  selectable = false,
  onSelectionChange,
  selectionActions,
  onUpload,
  loading = false,
  skeletonCount,
  emptyState,
  minColumnWidth,
  className,
}: ImageGalleryProps) {
  const [category, setCategory] = useState(defaultCategory);
  const [open, setOpen] = useState<number | null>(null);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  const { categories, counts } = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const img of images) if (img.category) counts[img.category] = (counts[img.category] ?? 0) + 1;
    return { categories: Object.keys(counts), counts };
  }, [images]);

  // A category can disappear (for example after a delete); fall back to everything.
  const active = category === ALL || counts[category] ? category : ALL;
  const shown = active === ALL ? images : images.filter((i) => i.category === active);

  const captions: GalleryCaptions = showCaptions === false ? 'none' : showCaptions === true ? (layout === 'grid' ? 'overlay' : 'below') : showCaptions;
  const toolbar = showToolbar ?? (showFilters || selectable || !!onUpload);

  // Report selection changes (not the first render).
  const reported = useRef(selected);
  useEffect(() => {
    if (reported.current === selected) return;
    reported.current = selected;
    onSelectionChange?.(selected);
  }, [selected, onSelectionChange]);

  const clear = () => setSelected([]);
  const tile = {
    radius,
    captions,
    interactive: enableLightbox,
    selecting,
    isSelected: (id: string) => selected.includes(id),
    onOpen: (img: GalleryImage) => setOpen(shown.findIndex((i) => i.id === img.id)),
    onToggle: (img: GalleryImage) => setSelected((cur) => (cur.includes(img.id) ? cur.filter((id) => id !== img.id) : [...cur, img.id])),
  };

  let body: ReactNode;
  if (loading) {
    const n = skeletonCount ?? columns * 2;
    body = (
      <div className={cn(layout === 'grid' ? 'grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4' : 'columns-2 md:columns-3 xl:columns-4', GAP[spacing])} aria-busy="true" aria-label="Loading pictures">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className={cn('animate-pulse bg-surface-muted', RADIUS[radius], layout === 'grid' ? ASPECT[aspect] : cn('mb-4 break-inside-avoid', SKELETON_SHAPES[i % SKELETON_SHAPES.length]))} />
        ))}
      </div>
    );
  } else if (!shown.length) {
    body = emptyState ?? <GalleryEmptyState onReset={active !== ALL ? () => setCategory(ALL) : undefined} />;
  } else if (layout === 'grid') {
    body = <GalleryGrid key={active} images={shown} columns={columns} aspect={aspect} spacing={spacing} {...tile} />;
  } else {
    body = <GalleryMasonry key={active} images={shown} columns={columns} spacing={spacing} minColumnWidth={minColumnWidth} {...tile} />;
  }

  return (
    <div className={className}>
      {toolbar && (
        <GalleryToolbar
          shown={shown.length}
          total={images.length}
          selectable={selectable}
          selecting={selecting}
          onSelectingChange={(on) => {
            setSelecting(on);
            if (!on) clear();
          }}
          selectedCount={selected.length}
          onSelectAll={() => setSelected(shown.map((i) => i.id))}
          onClearSelection={clear}
          selectionActions={selected.length > 0 ? selectionActions?.(selected, clear) : undefined}
          onUpload={onUpload}
        >
          {showFilters && categories.length > 1 && <GalleryFilter categories={categories} counts={counts} total={images.length} value={active} onChange={setCategory} />}
        </GalleryToolbar>
      )}
      {!toolbar && showFilters && categories.length > 1 && <GalleryFilter className="mb-4" categories={categories} counts={counts} total={images.length} value={active} onChange={setCategory} />}
      {body}
      {enableLightbox && <GalleryLightbox items={shown} index={open} onIndexChange={setOpen} {...lightbox} />}
    </div>
  );
}
