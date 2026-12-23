import { Badge } from '@/components/feedback/Feedback';
import { cn } from '@/utilities/cn';
import { IndiaMap } from './Maps';
import { projectIndia } from './projections';

export interface MapEmbedProps {
  /** Accessible name of the map. */
  title: string;
  lon: number;
  lat: number;
  /** Name of the marked place. */
  label: string;
  /**
   * Embed address of your provider with {lat} and {lon} placeholders.
   * Defaults to VITE_MAP_EMBED_URL. Everything named VITE_ ends up in the
   * public bundle, so use an address without a secret key.
   */
  url?: string;
  className?: string;
}

/** Fills in the coordinates. Returns null unless the result is a valid https address. */
export function embedUrl(template: string | undefined, lat: number, lon: number): string | null {
  if (!template?.trim()) return null;
  try {
    const u = new URL(template.trim().replaceAll('{lat}', String(lat)).replaceAll('{lon}', String(lon)));
    return u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

/** Street map from an external provider, or the built-in map of India when none is configured. */
export function MapEmbed({ title, lon, lat, label, url = import.meta.env.VITE_MAP_EMBED_URL as string | undefined, className }: MapEmbedProps) {
  const src = embedUrl(url, lat, lon);
  if (src)
    return (
      <div className={className}>
        <iframe title={title} src={src} loading="lazy" referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin allow-popups" className="aspect-[4/3] w-full rounded-card border border-border" />
        <p className="mt-2 text-sm text-fg-muted">Live map from the configured provider.</p>
      </div>
    );
  const [x, y] = projectIndia(lon, lat);
  return (
    <div className={cn('relative', className)}>
      <IndiaMap label={`${title}: ${label}`} markers={[{ id: 'place', label, x, y, tone: 'danger', size: 6, popup: <p className="font-semibold">{label}</p> }]} className="mx-auto max-w-md" />
      <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-fg-muted">
        <Badge tone="warning">Local map</Badge> No map provider is set up, so the built-in map is shown.
      </p>
    </div>
  );
}
