import { useEffect, useRef, useState } from 'react';
import { cn } from '@/utilities/cn';
import { GalleryTile } from './GalleryTile';
import { GAP, GAP_PX, type GalleryColumns, type GalleryImage, type GallerySpacing, type TileOptions } from './types';

export interface GalleryMasonryProps extends TileOptions {
  images: GalleryImage[];
  /** Most columns on wide screens. Default 4. */
  columns?: GalleryColumns;
  /** Narrowest a column may get before one is dropped. Default 220 px. */
  minColumnWidth?: number;
  spacing?: GallerySpacing;
  className?: string;
}

/** Columns that fit the container, from 1 up to `max`. */
function useColumnCount(max: number, minWidth: number, gap: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(Math.min(max, 2));
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = (w: number) => setCount(Math.max(1, Math.min(max, Math.floor((w + gap) / (minWidth + gap)))));
    measure(el.clientWidth);
    const ro = new ResizeObserver(([e]) => e && measure(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [max, minWidth, gap]);
  return [ref, count] as const;
}

/**
 * Pinterest-style masonry. Pictures keep their own shape and are placed, in
 * order, into the shortest column, so columns end at similar heights and
 * reading order stays left to right. Heights come from width and height, so
 * nothing moves while pictures load.
 */
export function GalleryMasonry({ images, columns = 4, minColumnWidth = 220, spacing = 'md', className, ...tile }: GalleryMasonryProps) {
  const gap = GAP_PX[spacing];
  const [ref, count] = useColumnCount(columns, minColumnWidth, gap);
  const cols: GalleryImage[][] = Array.from({ length: count }, () => []);
  const heights = new Array<number>(count).fill(0);
  for (const img of images) {
    const i = heights.indexOf(Math.min(...heights));
    cols[i]!.push(img);
    heights[i]! += img.height / img.width + (tile.captions === 'below' ? 0.15 : 0);
  }
  return (
    <div ref={ref} className={cn('flex items-start', GAP[spacing], className)}>
      {cols.map((col, c) => (
        <ul key={c} role="list" className={cn('flex min-w-0 flex-1 flex-col', GAP[spacing])}>
          {col.map((img) => (
            <li key={img.id} className="animate-fade-in">
              <GalleryTile image={img} {...tile} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
