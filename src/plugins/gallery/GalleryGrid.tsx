import { cn } from '@/utilities/cn';
import { GalleryTile } from './GalleryTile';
import { GAP, type GalleryAspect, type GalleryColumns, type GalleryImage, type GallerySpacing, type TileOptions } from './types';

export interface GalleryGridProps extends TileOptions {
  images: GalleryImage[];
  /** Columns on wide screens; fewer on small screens. Default 4. */
  columns?: GalleryColumns;
  /** Every tile is cropped to this shape. Default '4/3'. */
  aspect?: GalleryAspect;
  spacing?: GallerySpacing;
  className?: string;
}

const COLS: Record<GalleryColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 min-[420px]:grid-cols-2',
  3: 'grid-cols-1 min-[420px]:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
  5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
};
export const ASPECT: Record<GalleryAspect, string> = { square: 'aspect-square', '4/3': 'aspect-[4/3]', '3/2': 'aspect-[3/2]', '16/9': 'aspect-video', '3/4': 'aspect-[3/4]' };

/** Equal tiles in a responsive grid. */
export function GalleryGrid({ images, columns = 4, aspect = '4/3', spacing = 'md', className, ...tile }: GalleryGridProps) {
  return (
    <ul className={cn('grid', COLS[columns], GAP[spacing], className)} role="list">
      {images.map((img) => (
        <li key={img.id} className="animate-fade-in">
          <GalleryTile image={img} aspectClass={ASPECT[aspect]} {...tile} />
        </li>
      ))}
    </ul>
  );
}
