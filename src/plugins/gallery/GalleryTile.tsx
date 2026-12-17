import { useState, type CSSProperties } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { RADIUS, type GalleryImage, type TileOptions } from './types';

export interface GalleryTileProps extends TileOptions {
  image: GalleryImage;
  /** Tailwind aspect class for cropped tiles; omit to keep the picture's own shape. */
  aspectClass?: string;
  className?: string;
}

/**
 * One picture: lazy image with a skeleton until it loads, hover overlay,
 * caption, and a selection mark. Used by GalleryGrid and GalleryMasonry.
 */
export function GalleryTile({ image, aspectClass, radius, captions, interactive, selecting, isSelected, onOpen, onToggle, className }: GalleryTileProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const selected = isSelected(image.id);
  const label = image.title ?? image.alt;
  // Masonry tiles reserve their height from the picture's own size, so nothing jumps while loading.
  const shape: CSSProperties | undefined = aspectClass ? undefined : { aspectRatio: `${image.width} / ${image.height}` };
  const clickable = selecting || interactive;

  const inner = (
    <>
      {!loaded && !failed && <span aria-hidden="true" className="absolute inset-0 animate-pulse bg-surface-muted" />}
      {failed ? (
        <span className="absolute inset-0 grid place-items-center bg-surface-muted text-fg-subtle">
          <Icon name="image-off" size={28} />
          <span className="sr-only">Picture could not be loaded</span>
        </span>
      ) : (
        <img
          src={image.thumb ?? image.src}
          alt={image.alt}
          loading="lazy"
          decoding="async"
          width={image.width}
          height={image.height}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn('absolute inset-0 size-full object-cover transition duration-500 ease-out group-hover:scale-105', loaded ? 'opacity-100' : 'opacity-0')}
        />
      )}
      {/* Hover overlay */}
      {clickable && !selecting && (
        <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100 group-focus-visible:bg-black/30 group-focus-visible:opacity-100">
          <span className="grid size-11 place-items-center rounded-full bg-black/40 backdrop-blur-sm">
            <Icon name="maximize" size={20} />
          </span>
        </span>
      )}
      {captions === 'overlay' && (
        <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-3 pt-8 pb-2.5 text-start text-white">
          <span className="block truncate text-sm font-medium">{label}</span>
          {image.description && <span className="mt-0.5 line-clamp-1 text-xs text-white/80 sm:line-clamp-2">{image.description}</span>}
        </span>
      )}
      {selecting && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute start-2.5 top-2.5 grid size-6 place-items-center rounded-full border-2 transition',
            selected ? 'border-primary bg-primary text-on-primary' : 'border-white bg-black/30 text-transparent',
          )}
        >
          <Icon name="check" size={14} />
        </span>
      )}
      {selected && <span aria-hidden="true" className={cn('pointer-events-none absolute inset-0 ring-3 ring-primary ring-inset', RADIUS[radius])} />}
    </>
  );

  const box = cn('group relative block w-full overflow-hidden bg-surface-muted', RADIUS[radius], aspectClass);

  return (
    <figure className={cn('min-w-0', className)}>
      {clickable ? (
        <button
          type="button"
          onClick={() => (selecting ? onToggle(image) : onOpen(image))}
          aria-pressed={selecting ? selected : undefined}
          aria-label={selecting ? `Select ${label}` : `Open ${label}`}
          className={cn(box, 'cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring')}
          style={shape}
        >
          {inner}
        </button>
      ) : (
        <div className={box} style={shape}>
          {inner}
        </div>
      )}
      {captions === 'below' && (
        <figcaption className="mt-2 px-0.5 text-sm">
          <span className="block truncate font-medium text-fg">{label}</span>
          {image.description && <span className="line-clamp-2 text-xs text-fg-muted">{image.description}</span>}
        </figcaption>
      )}
    </figure>
  );
}
