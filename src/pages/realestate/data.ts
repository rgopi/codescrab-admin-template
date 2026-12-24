/** Invented building projects. Replace the list with your own. */
import { city, hills, pattern, sea, svg, type MediaItem } from '@/plugins/media/sampleImages';
import { createStore, readArray } from '@/utilities/store';

export const STATUSES = ['Current', 'Upcoming', 'Booking open', 'Sold out'] as const;
export type ProjectStatus = (typeof STATUSES)[number];
export const TYPES = ['Apartment', 'Villa', 'Plot', 'Office'] as const;
export interface Plan { name: string; area: number; rooms: string[]; price: number }
export interface BuildingProject {
  slug: string;
  name: string;
  status: ProjectStatus;
  type: (typeof TYPES)[number];
  area: string;
  city: string;
  summary: string;
  units: number;
  sold: number;
  /** Share of the building work that is finished. */
  progress: number;
  amenities: [icon: string, label: string][];
  plans: Plan[];
  timeline: { title: string; when: string; done: boolean }[];
  images: MediaItem[];
}
const pic = (id: string, src: string, title: string): MediaItem => ({ id, src, title, alt: `Illustration: ${title.toLowerCase()}`, width: 1200, height: 800 });
const A = { pool: ['droplet', 'Swimming pool'], gym: ['fitness', 'Gym'], garden: ['tree', 'Garden'], park: ['parking', 'Covered parking'], play: ['baby', 'Play area'], guard: ['shield-check', 'Security day and night'], ev: ['plug-zap', 'Charging for electric cars'], cafe: ['coffee', 'Café'], power: ['zap', 'Backup power'] } satisfies Record<string, [string, string]>;
const am = (...k: (keyof typeof A)[]) => k.map((x) => A[x] as [string, string]);
const steps = (done: number, ...when: string[]) => ['Land and approvals', 'Foundation', 'Structure', 'Interior work', 'Handover'].map((title, i) => ({ title, when: when[i] ?? 'To be announced', done: i < done }));

export const BUILDINGS: BuildingProject[] = [
  { slug: 'lake-terrace', name: 'Lake Terrace', status: 'Booking open', type: 'Apartment', area: 'Sholinganallur', city: 'Chennai', summary: 'Two towers beside a small lake, ten minutes from the office parks.', units: 184, sold: 96, progress: 45, amenities: am('pool', 'gym', 'garden', 'play', 'guard', 'ev'), plans: [{ name: '2 BHK', area: 1080, rooms: ['Living', 'Bedroom 1', 'Bedroom 2', 'Kitchen'], price: 7_900_000 }, { name: '3 BHK', area: 1520, rooms: ['Living', 'Bedroom 1', 'Bedroom 2', 'Bedroom 3', 'Kitchen', 'Study'], price: 11_400_000 }], timeline: steps(2, 'Finished', 'Finished', 'In progress'), images: [pic('lt1', sea(1200, 800, ['#bae6fd', '#e0f2fe'], '#0e7490', false), 'View over the lake'), pic('lt2', city(1200, 800, ['#93c5fd', '#dbeafe'], '#475569'), 'Towers from the road'), pic('lt3', hills(1200, 800, ['#bae6fd', '#ecfeff'], ['#4ade80', '#16a34a', '#14532d'], '#fef9c3'), 'Garden side')] },
  { slug: 'palm-court', name: 'Palm Court Villas', status: 'Current', type: 'Villa', area: 'Saravanampatti', city: 'Coimbatore', summary: 'Forty-two villas with a shared garden and quiet inner roads.', units: 42, sold: 31, progress: 70, amenities: am('garden', 'play', 'park', 'guard', 'power'), plans: [{ name: 'Garden villa', area: 2350, rooms: ['Living', 'Dining', 'Bedroom 1', 'Bedroom 2', 'Bedroom 3', 'Kitchen'], price: 18_500_000 }], timeline: steps(3, 'Finished', 'Finished', 'Finished', 'In progress'), images: [pic('pc1', hills(1200, 800, ['#fde68a', '#fdba74'], ['#84cc16', '#4d7c0f', '#1a2e05'], '#fff7ed'), 'Evening over the gardens'), pic('pc2', pattern(1200, 800, '#84cc16', '#fde68a'), 'Paving pattern')] },
  { slug: 'harbour-one', name: 'Harbour One', status: 'Upcoming', type: 'Office', area: 'Willingdon Island', city: 'Kochi', summary: 'Offices with daylight on both sides and a café on the ground floor.', units: 60, sold: 0, progress: 0, amenities: am('cafe', 'park', 'ev', 'guard', 'power'), plans: [{ name: 'Studio office', area: 640, rooms: ['Work area', 'Meeting', 'Pantry'], price: 6_200_000 }, { name: 'Half floor', area: 3100, rooms: ['Work area', 'Meeting 1', 'Meeting 2', 'Reception', 'Pantry', 'Server'], price: 28_000_000 }], timeline: steps(0), images: [pic('ho1', city(1200, 800, ['#7dd3fc', '#e0f2fe'], '#1e3a5f'), 'The harbour side'), pic('ho2', sea(1200, 800, ['#7dd3fc', '#e0f2fe'], '#0369a1', true), 'View from the terrace')] },
  { slug: 'green-acres', name: 'Green Acres', status: 'Booking open', type: 'Plot', area: 'Devanahalli', city: 'Bengaluru', summary: 'Ready plots with roads, water and power already in place.', units: 120, sold: 54, progress: 90, amenities: am('garden', 'guard', 'power', 'play'), plans: [{ name: '30 × 40 plot', area: 1200, rooms: ['Plot'], price: 4_800_000 }, { name: '40 × 60 plot', area: 2400, rooms: ['Plot'], price: 9_300_000 }], timeline: steps(4, 'Finished', 'Finished', 'Finished', 'Finished'), images: [pic('ga1', hills(1200, 800, ['#bae6fd', '#ecfeff'], ['#86efac', '#22c55e', '#166534'], '#fef9c3'), 'The land'), pic('ga2', pattern(1200, 800, '#22c55e', '#bae6fd'), 'Layout pattern')] },
  { slug: 'old-mill', name: 'The Old Mill', status: 'Sold out', type: 'Apartment', area: 'Kalapatti', city: 'Coimbatore', summary: 'A cotton mill turned into sixty-four homes with high ceilings.', units: 64, sold: 64, progress: 100, amenities: am('gym', 'cafe', 'park', 'guard'), plans: [{ name: 'Loft', area: 1340, rooms: ['Living', 'Bedroom', 'Gallery', 'Kitchen'], price: 9_800_000 }], timeline: steps(5, 'Finished', 'Finished', 'Finished', 'Finished', 'Finished'), images: [pic('om1', city(1200, 800, ['#fdba74', '#fed7aa'], '#7c2d12'), 'The mill at sunset'), pic('om2', pattern(1200, 800, '#f97316', '#fde68a'), 'Brick pattern')] },
  { slug: 'sky-garden', name: 'Sky Garden', status: 'Upcoming', type: 'Apartment', area: 'Whitefield', city: 'Bengaluru', summary: 'A single tower with a garden on every fifth floor.', units: 140, sold: 0, progress: 5, amenities: am('pool', 'gym', 'garden', 'ev', 'guard'), plans: [{ name: '2 BHK', area: 1150, rooms: ['Living', 'Bedroom 1', 'Bedroom 2', 'Kitchen'], price: 9_600_000 }, { name: '4 BHK', area: 2280, rooms: ['Living', 'Dining', 'Bedroom 1', 'Bedroom 2', 'Bedroom 3', 'Bedroom 4', 'Kitchen'], price: 19_800_000 }], timeline: steps(1, 'Finished'), images: [pic('sg1', city(1200, 800, ['#c4b5fd', '#fbcfe8'], '#4c1d95'), 'The tower at dusk'), pic('sg2', hills(1200, 800, ['#ddd6fe', '#fbcfe8'], ['#a78bfa', '#7c3aed', '#3b0764'], '#fff7ed'), 'Garden floor')] },
];
export const buildingBy = (slug?: string) => BUILDINGS.find((b) => b.slug === slug);
export const fromPrice = (b: BuildingProject) => Math.min(...b.plans.map((p) => p.price));
export const CITIES = [...new Set(BUILDINGS.map((b) => b.city))].sort();
export const STATUS_TONE = { Current: 'info', Upcoming: 'warning', 'Booking open': 'success', 'Sold out': 'secondary' } as const;

export interface BuildingFilters { query: string; status: string; city: string; type: string; max: number }
export const NO_FILTERS: BuildingFilters = { query: '', status: 'All', city: '', type: '', max: 0 };
export function filterBuildings(list: BuildingProject[], f: BuildingFilters) {
  const q = f.query.trim().toLowerCase();
  return list.filter((b) => (f.status === 'All' || b.status === f.status) && (!f.city || b.city === f.city) && (!f.type || b.type === f.type) && (!f.max || fromPrice(b) <= f.max) && (!q || `${b.name} ${b.area} ${b.city} ${b.summary}`.toLowerCase().includes(q)));
}

export interface ProjectEnquiry { id: string; project: string; name: string; email: string; phone: string; message: string; at: string }
export const projectEnquiries = createStore<ProjectEnquiry[]>([], { key: 'codescrab:project-enquiries', read: readArray<ProjectEnquiry>((e) => typeof e.id === 'string' && typeof e.project === 'string') });

/** A simple drawing with one box for each room. Swap it for your real floor plan. */
export function planImage(p: Plan): string {
  const columns = p.rooms.length < 2 ? 1 : p.rooms.length > 4 ? 3 : 2;
  const rows = Math.ceil(p.rooms.length / columns);
  const w = 560 / columns;
  const h = 360 / rows;
  const boxes = p.rooms.map((name, i) => {
    const last = i === p.rooms.length - 1;
    const x = 20 + (i % columns) * w;
    const y = 20 + Math.floor(i / columns) * h;
    const width = last ? 580 - x : w;
    return `<rect x="${x}" y="${y}" width="${width}" height="${h}" fill="#f8fafc" stroke="#334155" stroke-width="4"/><text x="${x + width / 2}" y="${y + h / 2 + 6}" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#334155">${name}</text>`;
  });
  return svg(600, 400, `<rect width="600" height="400" fill="#e2e8f0"/>${boxes.join('')}`);
}
