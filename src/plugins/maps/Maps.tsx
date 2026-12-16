import { useEffect, useState } from 'react';
import type { MapRegion } from './types';
import { VectorMap, type VectorMapProps } from './VectorMap';

type Data = { regions: MapRegion[]; viewBox: string };
const cache: Record<string, Promise<Data>> = {};

const loaders = {
  world: () => import('./data/world').then((m) => ({ regions: m.WORLD_REGIONS, viewBox: m.WORLD_VIEWBOX })),
  india: () => import('./data/india').then((m) => ({ regions: m.INDIA_REGIONS, viewBox: m.INDIA_VIEWBOX })),
};

/** Loads the map shapes once (they are split into their own chunk). */
export function useMapData(name: keyof typeof loaders) {
  const [data, setData] = useState<Data | null>(null);
  useEffect(() => {
    let alive = true;
    (cache[name] ??= loaders[name]()).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [name]);
  return data;
}

type Props = Omit<VectorMapProps, 'regions' | 'viewBox' | 'label'> & { label?: string; /** Leave out regions, e.g. ['AQ'] for Antarctica. */ exclude?: string[] };

function Loading({ ratio }: { ratio: string }) {
  return <div role="status" aria-label="Loading map" className="w-full animate-pulse rounded-card bg-surface-muted" style={{ aspectRatio: ratio }} />;
}

/** World map with every country (ISO 3166-1 ids). India's boundaries follow the Survey of India. */
export function WorldMap({ label = 'World map', exclude = ['AQ'], ...rest }: Props) {
  const data = useMapData('world');
  if (!data) return <Loading ratio="2 / 1" />;
  const regions = exclude.length ? data.regions.filter((r) => !exclude.includes(r.id)) : data.regions;
  return <VectorMap regions={regions} viewBox={exclude.includes('AQ') ? cropAntarctica(data.viewBox) : data.viewBox} label={label} {...rest} />;
}

/** Antarctica starts at y = 452; crop it away when it is excluded. */
function cropAntarctica(viewBox: string) {
  const [, , w] = viewBox.split(' ').map(Number);
  return `0 0 ${w} 445`;
}

/** Map of India's 28 states and 8 union territories (ISO 3166-2:IN ids such as IN-MH), with Survey of India boundaries. */
export function IndiaMap({ label = 'Map of India', exclude = [], ...rest }: Props) {
  const data = useMapData('india');
  if (!data) return <Loading ratio="600 / 671" />;
  const regions = exclude.length ? data.regions.filter((r) => !exclude.includes(r.id)) : data.regions;
  return <VectorMap regions={regions} viewBox={data.viewBox} label={label} {...rest} />;
}
