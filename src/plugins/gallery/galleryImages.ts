/**
 * Demo pictures for the image gallery: 18 original SVG illustrations in six
 * categories and several shapes. They are drawn in code, so they always load,
 * work offline and carry no third-party photos. Replace them with your own
 * images (any URL works for src and thumb).
 */
import { city, hills, pattern, sea, svg } from '@/plugins/media/sampleImages';
import type { MediaItem } from '@/plugins/media/sampleImages';

export type GalleryImage = MediaItem;

const sky = (a: string, b: string) => `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>`;

/** Row of arches, as in a stepwell or colonnade. */
function arches(w: number, h: number, wall: string, shade: string, glow: string) {
  const n = 5;
  const aw = w / n;
  let body = `<rect width="${w}" height="${h}" fill="${wall}"/>`;
  for (let i = 0; i < n; i++) {
    const x = i * aw + aw * 0.18;
    const iw = aw * 0.64;
    const top = h * 0.28;
    body += `<path d="M${x} ${h * 0.86} V ${top + iw / 2} A ${iw / 2} ${iw / 2} 0 0 1 ${x + iw} ${top + iw / 2} V ${h * 0.86} Z" fill="${shade}"/>`;
    body += `<path d="M${x + iw * 0.2} ${h * 0.86} V ${top + iw * 0.6} A ${iw * 0.3} ${iw * 0.3} 0 0 1 ${x + iw * 0.8} ${top + iw * 0.6} V ${h * 0.86} Z" fill="${glow}" fill-opacity="0.55"/>`;
  }
  body += `<rect y="${h * 0.86}" width="${w}" height="${h * 0.14}" fill="${shade}" fill-opacity="0.6"/><rect y="${h * 0.12}" width="${w}" height="${h * 0.04}" fill="${shade}" fill-opacity="0.5"/>`;
  return svg(w, h, body);
}

/** Stepped temple tower against the sky. */
function tower(w: number, h: number, a: string, b: string, stone: string, trim: string) {
  let body = `${sky(a, b)}<rect width="${w}" height="${h}" fill="url(#s)"/>`;
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const tw = w * (0.62 - i * 0.07);
    const th = h * 0.085;
    const y = h * 0.9 - (i + 1) * th;
    body += `<rect x="${(w - tw) / 2}" y="${y}" width="${tw}" height="${th - 3}" fill="${stone}"/><rect x="${(w - tw) / 2}" y="${y}" width="${tw}" height="4" fill="${trim}"/>`;
  }
  body += `<path d="M${w * 0.44} ${h * 0.31} Q ${w / 2} ${h * 0.18} ${w * 0.56} ${h * 0.31} Z" fill="${trim}"/><rect y="${h * 0.9}" width="${w}" height="${h * 0.1}" fill="${stone}" fill-opacity="0.8"/><rect x="${w * 0.46}" y="${h * 0.8}" width="${w * 0.08}" height="${h * 0.1}" fill="#1f2937" fill-opacity="0.6"/>`;
  return svg(w, h, body);
}

/** Circuit board traces with glowing nodes. */
function circuit(w: number, h: number, bg: string, line: string, node: string) {
  let body = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
  for (let i = 0; i < 22; i++) {
    const y = ((i * 97) % 19) / 19 * h + 20;
    const x1 = ((i * 53) % 11) / 11 * w;
    const x2 = x1 + w * (0.15 + ((i * 31) % 5) / 12);
    const dy = (i % 2 ? 1 : -1) * h * 0.08;
    body += `<path d="M${x1} ${y} H ${x2} l ${Math.abs(dy)} ${dy} H ${x2 + w * 0.12}" fill="none" stroke="${line}" stroke-width="3" stroke-opacity="0.7"/><circle cx="${x1}" cy="${y}" r="6" fill="${node}"/><circle cx="${x2 + w * 0.12}" cy="${y + dy}" r="6" fill="${node}"/>`;
  }
  body += `<rect x="${w * 0.38}" y="${h * 0.36}" width="${w * 0.24}" height="${h * 0.28}" rx="10" fill="${bg}" stroke="${node}" stroke-width="4"/><rect x="${w * 0.43}" y="${h * 0.42}" width="${w * 0.14}" height="${h * 0.16}" rx="4" fill="${line}" fill-opacity="0.35"/>`;
  return svg(w, h, body);
}

/** Desk with a laptop and a phone. */
function devices(w: number, h: number, wall: string, desk: string, screen: string) {
  const body = `<rect width="${w}" height="${h}" fill="${wall}"/><rect y="${h * 0.7}" width="${w}" height="${h * 0.3}" fill="${desk}"/>
<rect x="${w * 0.25}" y="${h * 0.3}" width="${w * 0.42}" height="${h * 0.38}" rx="12" fill="#1f2937"/><rect x="${w * 0.27}" y="${h * 0.33}" width="${w * 0.38}" height="${h * 0.32}" rx="4" fill="${screen}"/>
<rect x="${w * 0.3}" y="${h * 0.38}" width="${w * 0.16}" height="${h * 0.03}" rx="3" fill="#fff" fill-opacity="0.8"/><rect x="${w * 0.3}" y="${h * 0.44}" width="${w * 0.3}" height="${h * 0.14}" rx="4" fill="#fff" fill-opacity="0.25"/>
<path d="M${w * 0.2} ${h * 0.68} H ${w * 0.72} l ${w * 0.03} ${h * 0.04} H ${w * 0.17} Z" fill="#374151"/>
<rect x="${w * 0.78}" y="${h * 0.48}" width="${w * 0.09}" height="${h * 0.22}" rx="10" fill="#111827"/><rect x="${w * 0.79}" y="${h * 0.5}" width="${w * 0.07}" height="${h * 0.17}" rx="4" fill="${screen}" fill-opacity="0.8"/>`;
  return svg(w, h, body);
}

/** Group of abstract people. */
function people(w: number, h: number, bg: string, tones: string[]) {
  let body = `<rect width="${w}" height="${h}" fill="${bg}"/>`;
  tones.forEach((c, i) => {
    const cx = (w / (tones.length + 1)) * (i + 1);
    const s = h * (0.11 + (i % 2) * 0.02);
    const base = h * 0.95;
    body += `<path d="M${cx - s * 1.5} ${base} V ${base - s * 2.2} a ${s * 1.5} ${s * 1.3} 0 0 1 ${s * 3} 0 V ${base} Z" fill="${c}"/><circle cx="${cx}" cy="${base - s * 3.6}" r="${s * 0.9}" fill="#f5d0b5"/><path d="M${cx - s * 0.9} ${base - s * 3.7} a ${s * 0.9} ${s * 0.95} 0 0 1 ${s * 1.8} 0 Z" fill="#292524"/>`;
  });
  return svg(w, h, body);
}

/** Head-and-shoulders portrait. */
function portrait(w: number, h: number, a: string, b: string, top: string, hair: string) {
  const cx = w / 2;
  const body = `${sky(a, b)}<rect width="${w}" height="${h}" fill="url(#s)"/>
<path d="M${cx - w * 0.36} ${h} V ${h * 0.86} a ${w * 0.36} ${h * 0.2} 0 0 1 ${w * 0.72} 0 V ${h} Z" fill="${top}"/>
<rect x="${cx - w * 0.07}" y="${h * 0.52}" width="${w * 0.14}" height="${h * 0.16}" fill="#e8b996"/>
<ellipse cx="${cx}" cy="${h * 0.42}" rx="${w * 0.17}" ry="${h * 0.15}" fill="#f2c9a5"/>
<path d="M${cx - w * 0.19} ${h * 0.42} a ${w * 0.19} ${h * 0.17} 0 0 1 ${w * 0.38} 0 q -${w * 0.06} -${h * 0.08} -${w * 0.19} -${h * 0.07} q -${w * 0.13} 0 -${w * 0.19} ${h * 0.07} Z" fill="${hair}"/>`;
  return svg(w, h, body);
}

/** Cup and plant on a table. */
function still(w: number, h: number, wall: string, table: string, cup: string, leaf: string) {
  const body = `<rect width="${w}" height="${h}" fill="${wall}"/><rect y="${h * 0.66}" width="${w}" height="${h * 0.34}" fill="${table}"/>
<path d="M${w * 0.2} ${h * 0.48} h ${w * 0.2} l -${w * 0.02} ${h * 0.2} h -${w * 0.16} Z" fill="${cup}"/><path d="M${w * 0.4} ${h * 0.52} a ${w * 0.05} ${h * 0.05} 0 0 1 0 ${h * 0.1}" fill="none" stroke="${cup}" stroke-width="${w * 0.015}"/>
<path d="M${w * 0.25} ${h * 0.44} q ${w * 0.02} -${h * 0.05} 0 -${h * 0.1} M${w * 0.32} ${h * 0.44} q ${w * 0.02} -${h * 0.05} 0 -${h * 0.1}" fill="none" stroke="#fff" stroke-opacity="0.7" stroke-width="4" stroke-linecap="round"/>
<path d="M${w * 0.6} ${h * 0.5} h ${w * 0.18} l -${w * 0.02} ${h * 0.18} h -${w * 0.14} Z" fill="#c2410c"/>
${[-0.12, -0.05, 0.02, 0.09].map((d, i) => `<ellipse cx="${w * (0.69 + d * 0.8)}" cy="${h * (0.36 - (i % 2) * 0.06)}" rx="${w * 0.035}" ry="${h * 0.12}" transform="rotate(${d * 200} ${w * (0.69 + d * 0.8)} ${h * 0.44})" fill="${leaf}"/>`).join('')}`;
  return svg(w, h, body);
}

type Draw = (w: number, h: number) => string;

function pic(id: string, draw: Draw, width: number, height: number, meta: Omit<GalleryImage, 'id' | 'src' | 'thumb' | 'width' | 'height'>): GalleryImage {
  return { id, src: draw(width, height), thumb: draw(Math.round(width / 2), Math.round(height / 2)), width, height, ...meta };
}

export const GALLERY_CATEGORIES = ['Nature', 'Architecture', 'Technology', 'People', 'Travel', 'Lifestyle'] as const;

export const GALLERY_IMAGES: GalleryImage[] = [
  pic('ghats-dawn', (w, h) => hills(w, h, ['#fde68a', '#fb923c'], ['#a16207', '#78350f', '#451a03'], '#fff7ed'), 1200, 800, { category: 'Nature', title: 'Western Ghats at dawn', alt: 'Rolling hills at sunrise under an orange sky', description: 'Layered hills catch the first light of the morning.', tags: ['hills', 'sunrise', 'landscape'] }),
  pic('stepwell', (w, h) => arches(w, h, '#d6a76c', '#7c4a1e', '#fde68a'), 1200, 900, { category: 'Architecture', title: 'Stepwell arches', alt: 'A row of sandstone arches lit from behind', description: 'Repeating arches in warm sandstone with light falling through.', tags: ['arches', 'heritage', 'stone'] }),
  pic('circuit-blue', (w, h) => circuit(w, h, '#0b1220', '#38bdf8', '#22d3ee'), 1000, 1000, { category: 'Technology', title: 'Circuit board', alt: 'Blue circuit traces around a central chip', description: 'Close view of traces and contacts around a processor.', tags: ['hardware', 'chip', 'electronics'] }),
  pic('team', (w, h) => people(w, h, '#e0e7ff', ['#4f46e5', '#0ea5e9', '#f59e0b', '#10b981']), 1200, 800, { category: 'People', title: 'Team meeting', alt: 'Four people standing side by side', description: 'The project team after the weekly planning call.', tags: ['team', 'office', 'group'] }),
  pic('konkan-boat', (w, h) => sea(w, h, ['#7dd3fc', '#e0f2fe'], '#0369a1', true), 1200, 800, { category: 'Travel', title: 'Konkan coast', alt: 'A sailing boat on a calm blue sea', description: 'A small sailing boat crosses the bay at noon.', tags: ['sea', 'boat', 'coast'] }),
  pic('morning-chai', (w, h) => still(w, h, '#fef3c7', '#92400e', '#e11d48', '#15803d'), 900, 1200, { category: 'Lifestyle', title: 'Morning chai', alt: 'A steaming cup next to a potted plant on a wooden table', description: 'A slow start: tea and a plant by the window.', tags: ['tea', 'home', 'morning'] }),
  pic('tea-garden', (w, h) => hills(w, h, ['#bae6fd', '#ecfeff'], ['#4ade80', '#16a34a', '#14532d'], '#fef9c3'), 800, 1100, { category: 'Nature', title: 'Tea garden', alt: 'Green tea hills under a pale sky', description: 'Terraced tea slopes on a clear afternoon.', tags: ['tea', 'green', 'hills'] }),
  pic('temple-tower', (w, h) => tower(w, h, '#fde68a', '#fdba74', '#b45309', '#fef3c7'), 800, 1200, { category: 'Architecture', title: 'Temple tower', alt: 'A tall stepped temple tower against an evening sky', description: 'Seven tiers of carved stone rising over the courtyard.', tags: ['temple', 'tower', 'heritage'] }),
  pic('workspace', (w, h) => devices(w, h, '#e2e8f0', '#a8a29e', '#6366f1'), 1200, 800, { category: 'Technology', title: 'Workspace', alt: 'A laptop and a phone on a desk', description: 'A tidy desk ready for a day of focused work.', tags: ['laptop', 'phone', 'desk'] }),
  pic('portrait-teal', (w, h) => portrait(w, h, '#ccfbf1', '#5eead4', '#0f766e', '#1c1917'), 900, 1200, { category: 'People', title: 'Portrait', alt: 'Head and shoulders portrait on a teal background', description: 'A studio-style portrait for profile and team pages.', tags: ['portrait', 'profile'] }),
  pic('dusk-beach', (w, h) => sea(w, h, ['#7c3aed', '#f472b6'], '#312e81', false), 1200, 700, { category: 'Travel', title: 'Dusk at the beach', alt: 'Purple sunset over the sea', description: 'The sun sets into a violet sea.', tags: ['sunset', 'beach'] }),
  pic('festival-lights', (w, h) => pattern(w, h, '#facc15', '#fb7185'), 1000, 1000, { category: 'Lifestyle', title: 'Festival lights', alt: 'Abstract pattern of yellow and coral circles', description: 'Soft bokeh from strings of festival lamps.', tags: ['festival', 'lights', 'pattern'] }),
  pic('misty-valley', (w, h) => hills(w, h, ['#e2e8f0', '#f8fafc'], ['#94a3b8', '#64748b', '#334155'], '#f1f5f9'), 1200, 700, { category: 'Nature', title: 'Misty valley', alt: 'Grey hills fading into morning mist', description: 'Mist lifts slowly from the valley floor.', tags: ['mist', 'valley'] }),
  pic('business-district', (w, h) => city(w, h, ['#93c5fd', '#dbeafe'], '#475569'), 1200, 800, { category: 'Architecture', title: 'Business district', alt: 'City skyline in daylight', description: 'Office towers in the business district at midday.', tags: ['city', 'skyline', 'offices'] }),
  pic('circuit-green', (w, h) => circuit(w, h, '#052e16', '#4ade80', '#bef264'), 800, 1100, { category: 'Technology', title: 'Green board', alt: 'Green circuit traces around a chip', description: 'A sensor board from the hardware lab.', tags: ['hardware', 'sensor'] }),
  pic('family', (w, h) => people(w, h, '#fce7f3', ['#db2777', '#f97316', '#0891b2']), 1000, 1000, { category: 'People', title: 'Weekend outing', alt: 'Three people standing together', description: 'Friends together on a weekend afternoon.', tags: ['friends', 'outdoors'] }),
  pic('night-skyline', (w, h) => city(w, h, ['#1e1b4b', '#4338ca'], '#0f172a'), 800, 1000, { category: 'Travel', title: 'Night skyline', alt: 'City skyline at night with lit windows', description: 'The city lights up as evening falls.', tags: ['night', 'city'] }),
  pic('reading-corner', (w, h) => still(w, h, '#dbeafe', '#57534e', '#2563eb', '#65a30d'), 1200, 800, { category: 'Lifestyle', title: 'Reading corner', alt: 'A blue mug beside a potted plant', description: 'Coffee, a plant and a quiet corner to read.', tags: ['coffee', 'home', 'reading'] }),
];
