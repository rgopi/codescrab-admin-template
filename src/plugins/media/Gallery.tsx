import { useState } from 'react';
import { cn } from '@/utilities/cn';
import { Icon } from '@/icons/Icon';
import { ImageViewer } from './ImageViewer';
import type { MediaItem } from './sampleImages';

export interface GalleryProps {
  items: MediaItem[];
  /** 'grid' crops to equal tiles; 'masonry' keeps each picture's shape. Default 'grid'. */
  layout?: 'grid' | 'masonry';
  /** Columns on wide screens. Default 4. */
  columns?: 2 | 3 | 4 | 5;
  /** Show category filter chips. Default false. */
  filters?: boolean;
  /** Show titles under (masonry) or over (grid) each picture. Default true. */
  captions?: boolean;
  /** Open the viewer on click. Default true. */
  lightbox?: boolean;
  className?: string;
}

const COLS = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-3 lg:grid-cols-4', 5: 'sm:grid-cols-3 lg:grid-cols-5' };
const MASONRY = { 2: 'sm:columns-2', 3: 'sm:columns-2 lg:columns-3', 4: 'sm:columns-3 lg:columns-4', 5: 'sm:columns-3 lg:columns-5' };

/** Responsive image gallery (grid or masonry) with category filters and a built-in lightbox. */
export function Gallery({ items, layout = 'grid', columns = 4, filters, captions = true, lightbox = true, className }: GalleryProps) {
  const cats = [...new Set(items.map((i) => i.category).filter(Boolean))] as string[];
  const [cat, setCat] = useState<string>('All');
  const [open, setOpen] = useState<number | null>(null);
  const shown = cat === 'All' ? items : items.filter((i) => i.category === cat);

  const tile = (it: MediaItem, i: number) => {
    const inner = (
      <>
        <img
          src={it.thumb ?? it.src}
          alt={it.alt}
          loading="lazy"
          width={it.width}
          height={it.height}
          className={cn('w-full transition duration-300 group-hover:scale-105', layout === 'grid' ? 'aspect-[4/3] h-full object-cover' : 'h-auto')}
        />
        {lightbox && (
          <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100 group-focus-visible:bg-black/30 group-focus-visible:opacity-100">
            <Icon name="maximize" size={24} />
          </span>
        )}
        {captions && it.title && layout === 'grid' && (
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2 text-start text-sm font-medium text-white">{it.title}</span>
        )}
      </>
    );
    return (
      <figure key={it.id} className={cn(layout === 'masonry' && 'mb-4 break-inside-avoid')}>
        {lightbox ? (
          <button type="button" onClick={() => setOpen(i)} aria-label={`Open ${it.title ?? it.alt}`} className="group relative block w-full overflow-hidden rounded-card bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {inner}
          </button>
        ) : (
          <div className="group relative overflow-hidden rounded-card bg-surface-muted">{inner}</div>
        )}
        {captions && layout === 'masonry' && (it.title || it.caption) && (
          <figcaption className="mt-2 text-sm">
            <span className="font-medium text-fg">{it.title}</span>
            {it.caption && <span className="block text-xs text-fg-muted">{it.caption}</span>}
          </figcaption>
        )}
      </figure>
    );
  };

  return (
    <div className={className}>
      {filters && cats.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter pictures">
          {['All', ...cats].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={cn('rounded-full border px-3 py-1 text-sm font-medium transition', cat === c ? 'border-primary bg-primary text-on-primary' : 'border-border text-fg-muted hover:border-border-strong hover:text-fg')}
            >
              {c}
              <span className="ms-1.5 opacity-70">{c === 'All' ? items.length : items.filter((i) => i.category === c).length}</span>
            </button>
          ))}
        </div>
      )}
      {layout === 'grid' ? <div className={cn('grid grid-cols-1 gap-4', COLS[columns])}>{shown.map(tile)}</div> : <div className={cn('columns-1 gap-4', MASONRY[columns])}>{shown.map(tile)}</div>}
      {lightbox && <ImageViewer items={shown} index={open} onIndexChange={setOpen} />}
    </div>
  );
}
