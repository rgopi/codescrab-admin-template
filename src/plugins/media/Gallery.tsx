import { ImageGallery } from '@/plugins/gallery/ImageGallery';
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

/**
 * Short form of ImageGallery (`@/plugins/gallery/ImageGallery`), kept for
 * existing code. Use ImageGallery for selection, upload, spacing and more.
 */
export function Gallery({ items, layout = 'grid', columns = 4, filters, captions = true, lightbox = true, className }: GalleryProps) {
  return <ImageGallery images={items} layout={layout} columns={columns} showFilters={filters} showCaptions={captions} enableLightbox={lightbox} showToolbar={false} className={className} />;
}
