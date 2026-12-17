import { ImageViewer, type ImageViewerProps } from '@/plugins/media/ImageViewer';

export type GalleryLightboxProps = ImageViewerProps;

/**
 * The gallery's lightbox: the ImageViewer with the details panel and full
 * screen turned on. Arrow keys move, Escape closes, + / − zoom, I shows
 * details, F toggles full screen; swipe works on touch screens.
 */
export function GalleryLightbox({ details = true, fullscreen = true, ...rest }: GalleryLightboxProps) {
  return <ImageViewer details={details} fullscreen={fullscreen} {...rest} />;
}
