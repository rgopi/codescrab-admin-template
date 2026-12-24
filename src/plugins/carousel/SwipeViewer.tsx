import { useState } from 'react';
import { EmptyState } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { ImageViewer } from '@/plugins/media/ImageViewer';
import type { MediaItem } from '@/plugins/media/sampleImages';
import { cn } from '@/utilities/cn';
import { Carousel } from './Carousel';

export interface SwipeViewerProps {
  items: MediaItem[];
  /** Accessible name, such as "Photos of the flat". */
  label: string;
  /** `cover` fills the frame, `contain` shows the whole image. */
  fit?: 'cover' | 'contain';
  /** CSS aspect ratio of the frame, such as "16 / 9". */
  ratio?: string;
  thumbnails?: boolean;
  captions?: boolean;
  /** Seconds between images. Adds a pause button. */
  autoplay?: number;
  loop?: boolean;
  /** Open the full-screen viewer when an image is pressed. Default true. */
  lightbox?: boolean;
  className?: string;
}

/** One image at a time: swipe, drag, arrow keys or thumbnails, with the position and an optional full-screen view. */
export function SwipeViewer({ items, label, fit = 'cover', ratio = '16 / 9', thumbnails = true, captions = true, autoplay, loop = false, lightbox = true, className }: SwipeViewerProps) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  if (!items.length) return <EmptyState icon="images" title="No images yet" description="Images show here once they are added." className={className} />;
  const current = items[Math.min(index, items.length - 1)]!;
  const picture = (item: MediaItem, i: number) => <img src={item.src} alt={item.alt} loading={i ? 'lazy' : undefined} draggable={false} className={cn('size-full select-none', fit === 'cover' ? 'object-cover' : 'object-contain')} />;
  return (
    <div className={cn('min-w-0', className)}>
      <div className="relative">
        <Carousel
          label={label}
          index={index}
          onChange={setIndex}
          autoplay={autoplay}
          loop={loop}
          dots={!thumbnails && items.length <= 8}
          gap={0}
          slides={items.map((item, i) => (
            <div key={item.id} className="overflow-hidden rounded-card bg-surface-muted" style={{ aspectRatio: ratio }}>
              {lightbox ? <button type="button" aria-label={`Open ${item.title ?? item.alt} full screen`} onClick={() => setOpen(i)} className="block size-full cursor-zoom-in">{picture(item, i)}</button> : picture(item, i)}
            </div>
          ))}
        />
        <span className="pointer-events-none absolute end-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-medium text-fg tabular-nums shadow-card">
          <Icon name="image" size={13} />
          {index + 1} of {items.length}
        </span>
      </div>
      {captions && (current.title || current.caption) && (
        <p aria-live="polite" className="mt-3 text-sm text-fg-muted">
          {current.title && <b className="me-2 font-medium text-fg">{current.title}</b>}
          {current.caption}
        </p>
      )}
      {thumbnails && items.length > 1 && (
        <div role="group" aria-label={`${label}, thumbnails`} className="mt-3 flex gap-2 overflow-x-auto p-1">
          {items.map((item, i) => (
            <button key={item.id} type="button" aria-label={`Show image ${i + 1}: ${item.title ?? item.alt}`} aria-current={i === index ? 'true' : undefined} onClick={() => setIndex(i)} className={cn('h-14 w-20 shrink-0 overflow-hidden rounded-control ring-2 transition', i === index ? 'ring-primary' : 'opacity-75 ring-transparent hover:opacity-100')}>
              <img src={item.thumb ?? item.src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
      {lightbox && <ImageViewer items={items} index={open} onIndexChange={(i) => { setOpen(i); if (i !== null) setIndex(i); }} />}
    </div>
  );
}
