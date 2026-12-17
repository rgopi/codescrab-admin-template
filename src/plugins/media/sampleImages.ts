/**
 * Original placeholder pictures drawn as SVG data URLs, so demos work
 * offline and carry no third-party photos. Replace with real images.
 */

export interface MediaItem {
  id: string;
  src: string;
  /** Smaller version for grids; defaults to src. */
  thumb?: string;
  alt: string;
  title?: string;
  caption?: string;
  /** Longer text for the viewer and details panel. */
  description?: string;
  /** Extra labels shown in the details panel. */
  tags?: string[];
  category?: string;
  width: number;
  height: number;
}

export const svg = (w: number, h: number, body: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}`;

export function hills(w: number, h: number, sky: [string, string], land: string[], sun: string) {
  const layers = land
    .map((c, i) => {
      const base = h * (0.55 + i * 0.12);
      const amp = h * (0.12 - i * 0.02);
      const d = `M0 ${base} C ${w * 0.2} ${base - amp}, ${w * 0.35} ${base + amp * 0.6}, ${w * 0.55} ${base - amp * 0.4} S ${w * 0.85} ${base - amp}, ${w} ${base - amp * 0.2} V ${h} H 0 Z`;
      return `<path d="${d}" fill="${c}"/>`;
    })
    .join('');
  return svg(w, h, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/><circle cx="${w * 0.72}" cy="${h * 0.32}" r="${h * 0.1}" fill="${sun}"/>${layers}`);
}

export function sea(w: number, h: number, sky: [string, string], water: string, boat: boolean) {
  const waves = Array.from({ length: 6 }, (_, i) => `<path d="M0 ${h * 0.62 + i * h * 0.06} q ${w / 16} -${h * 0.02} ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0 t ${w / 8} 0" fill="none" stroke="#fff" stroke-opacity="${0.35 - i * 0.04}" stroke-width="3"/>`).join('');
  const b = boat ? `<path d="M${w * 0.3} ${h * 0.6} h ${w * 0.12} l -${w * 0.02} ${h * 0.04} h -${w * 0.08} Z" fill="#1f2937"/><path d="M${w * 0.36} ${h * 0.6} V ${h * 0.44} L ${w * 0.41} ${h * 0.58} Z" fill="#f8fafc"/>` : '';
  return svg(w, h, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/><circle cx="${w * 0.5}" cy="${h * 0.56}" r="${h * 0.12}" fill="#fde68a"/><rect y="${h * 0.58}" width="${w}" height="${h * 0.42}" fill="${water}"/>${waves}${b}`);
}

export function city(w: number, h: number, sky: [string, string], tone: string) {
  let x = 0;
  let i = 0;
  let blocks = '';
  while (x < w) {
    const bw = w * (0.06 + ((i * 37) % 7) / 100);
    const bh = h * (0.25 + ((i * 53) % 40) / 100);
    blocks += `<rect x="${x}" y="${h - bh}" width="${bw - 4}" height="${bh}" fill="${tone}"/>`;
    for (let wy = h - bh + 12; wy < h - 12; wy += 18) for (let wx = x + 8; wx < x + bw - 14; wx += 14) if ((wx + wy + i) % 3) blocks += `<rect x="${wx}" y="${wy}" width="6" height="8" fill="#fde68a" fill-opacity="0.8"/>`;
    x += bw;
    i++;
  }
  return svg(w, h, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/><circle cx="${w * 0.2}" cy="${h * 0.2}" r="${h * 0.05}" fill="#f8fafc"/>${blocks}`);
}

export function pattern(w: number, h: number, a: string, b: string) {
  const cells = Array.from({ length: 48 }, (_, i) => {
    const cx = (i % 8) * (w / 8) + w / 16;
    const cy = Math.floor(i / 8) * (h / 6) + h / 12;
    return `<circle cx="${cx}" cy="${cy}" r="${(Math.min(w / 8, h / 6) / 2) * (0.4 + ((i * 7) % 5) / 10)}" fill="${i % 3 ? a : b}" fill-opacity="0.85"/>`;
  }).join('');
  return svg(w, h, `<rect width="${w}" height="${h}" fill="#0f172a"/>${cells}`);
}

export const SAMPLE_IMAGES: MediaItem[] = [
  { id: 'hills-dawn', src: hills(1200, 800, ['#fde68a', '#fb923c'], ['#a16207', '#78350f', '#451a03'], '#fff7ed'), alt: 'Rolling hills at sunrise under an orange sky', title: 'Western Ghats dawn', caption: 'Illustration · warm palette', category: 'Nature', width: 1200, height: 800 },
  { id: 'sea-noon', src: sea(1200, 800, ['#7dd3fc', '#e0f2fe'], '#0369a1', true), alt: 'A sailing boat on a calm blue sea', title: 'Konkan coast', caption: 'Illustration · boat at noon', category: 'Travel', width: 1200, height: 800 },
  { id: 'city-night', src: city(800, 1000, ['#1e1b4b', '#4338ca'], '#0f172a'), alt: 'City skyline at night with lit windows', title: 'Night skyline', caption: 'Illustration · portrait', category: 'City', width: 800, height: 1000 },
  { id: 'hills-green', src: hills(1200, 800, ['#bae6fd', '#ecfeff'], ['#4ade80', '#16a34a', '#14532d'], '#fef9c3'), alt: 'Green tea hills under a pale sky', title: 'Tea garden', caption: 'Illustration · cool palette', category: 'Nature', width: 1200, height: 800 },
  { id: 'pattern-dots', src: pattern(1000, 1000, '#38bdf8', '#f472b6'), alt: 'Abstract pattern of blue and pink circles', title: 'Rangoli dots', caption: 'Pattern · square', category: 'Abstract', width: 1000, height: 1000 },
  { id: 'sea-dusk', src: sea(1200, 700, ['#7c3aed', '#f472b6'], '#312e81', false), alt: 'Purple sunset over the sea', title: 'Dusk at the beach', caption: 'Illustration · wide', category: 'Travel', width: 1200, height: 700 },
  { id: 'city-day', src: city(1200, 800, ['#93c5fd', '#dbeafe'], '#475569'), alt: 'City skyline in daylight', title: 'Business district', caption: 'Illustration · daylight', category: 'City', width: 1200, height: 800 },
  { id: 'pattern-warm', src: pattern(800, 1100, '#facc15', '#fb7185'), alt: 'Abstract pattern of yellow and coral circles', title: 'Festival lights', caption: 'Pattern · portrait', category: 'Abstract', width: 800, height: 1100 },
];
