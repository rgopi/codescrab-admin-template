import type { GalleryImage } from './galleryImages';

export type { GalleryImage };
export type GalleryColumns = 1 | 2 | 3 | 4 | 5;
export type GallerySpacing = 'none' | 'sm' | 'md' | 'lg';
export type GalleryRadius = 'none' | 'sm' | 'md' | 'lg' | 'full';
export type GalleryAspect = 'square' | '4/3' | '3/2' | '16/9' | '3/4';
/** Where titles go: over the picture, under it, or nowhere. */
export type GalleryCaptions = 'overlay' | 'below' | 'none';

/** Shared props for one picture tile in any layout. */
export interface TileOptions {
  radius: GalleryRadius;
  captions: GalleryCaptions;
  /** Clicking opens the lightbox. */
  interactive: boolean;
  /** Selection mode: clicking toggles selection. */
  selecting: boolean;
  isSelected: (id: string) => boolean;
  onOpen: (image: GalleryImage) => void;
  onToggle: (image: GalleryImage) => void;
}

export const GAP: Record<GallerySpacing, string> = { none: 'gap-0', sm: 'gap-2', md: 'gap-4', lg: 'gap-6' };
export const GAP_PX: Record<GallerySpacing, number> = { none: 0, sm: 8, md: 16, lg: 24 };
export const RADIUS: Record<GalleryRadius, string> = { none: 'rounded-none', sm: 'rounded-md', md: 'rounded-card', lg: 'rounded-2xl', full: 'rounded-3xl' };
