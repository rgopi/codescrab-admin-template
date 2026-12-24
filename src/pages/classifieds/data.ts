/** One list of ads for the admin page and the public site. Kept in this browser. */
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { createStore, newId, readArray } from '@/utilities/store';

export const CATEGORIES = [{ id: 'Vehicles', icon: 'car' }, { id: 'Electronics', icon: 'smartphone' }, { id: 'Furniture', icon: 'sofa' }, { id: 'Books', icon: 'book-open' }, { id: 'Services', icon: 'wrench' }] as const;
export type Category = (typeof CATEGORIES)[number]['id'];
export const CONDITIONS = ['New', 'Like new', 'Used'] as const;
export const PLACES = ['Chennai', 'Coimbatore', 'Bengaluru', 'Kochi', 'Hyderabad'] as const;
/** What the seller or moderator chose. An active ad past its last day counts as expired. */
export type AdState = 'Pending' | 'Active' | 'Rejected' | 'Unpublished';
export type AdStatus = AdState | 'Expired';
export const AD_STATUSES: AdStatus[] = ['Active', 'Pending', 'Rejected', 'Expired', 'Unpublished'];
export const AD_TONE = { Active: 'success', Pending: 'warning', Rejected: 'danger', Expired: 'secondary', Unpublished: 'secondary' } as const;
export const AD_DAYS = 30;

export interface Ad { id: string; title: string; category: Category; price: number; condition: (typeof CONDITIONS)[number]; place: string; description: string; image: string; seller: string; email: string; state: AdState; reason?: string; created: string; expires: string; views: number }
export interface AdEnquiry { id: string; adId: string; name: string; email: string; phone: string; message: string; at: string }

const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();
const ad = (id: string, title: string, category: Category, price: number, condition: Ad['condition'], place: string, image: string, state: AdState, age: number, views: number, description: string, more: Partial<Ad> = {}): Ad => ({ id, title, category, price, condition, place, image, state, views, description, seller: 'Sample seller', email: 'user@example.com', created: day(-age), expires: day(AD_DAYS - age), ...more });

export const ads = createStore<Ad[]>(
  [
    ad('ad1', 'City bicycle with basket', 'Vehicles', 6500, 'Used', 'Chennai', 'hills-green', 'Active', 3, 214, 'Seven gears, new tyres and a front basket. Ridden to work for two years and serviced last month.'),
    ad('ad2', 'Phone, 128 GB, with box', 'Electronics', 14900, 'Like new', 'Bengaluru', 'pattern-dots', 'Active', 1, 389, 'Bought six months ago. No scratches. Charger, cable and the original box are included.'),
    ad('ad3', 'Teak study table', 'Furniture', 9800, 'Used', 'Coimbatore', 'hills-dawn', 'Active', 8, 97, 'Solid teak with two drawers. 120 cm wide. You need two people to carry it.'),
    ad('ad4', 'Engineering books, first year', 'Books', 1200, 'Used', 'Chennai', 'pattern-warm', 'Pending', 0, 0, 'Seven books, some with notes in pencil. Sold together only.'),
    ad('ad5', 'Guitar lessons at home', 'Services', 600, 'New', 'Kochi', 'sea-dusk', 'Active', 12, 156, 'Beginners welcome. One hour each week, evenings and Saturdays. The price is for one lesson.'),
    ad('ad6', 'Scooter, 2021, one owner', 'Vehicles', 52000, 'Used', 'Hyderabad', 'city-day', 'Active', 5, 642, '18,000 km. Service book and insurance are available. A test ride is possible any evening.'),
    ad('ad7', 'Two-seat sofa, grey', 'Furniture', 7500, 'Like new', 'Bengaluru', 'sea-noon', 'Active', 41, 310, 'From a home without pets or smokers. The covers can be washed.'),
    ad('ad8', 'Unlocked premium accounts', 'Electronics', 99, 'New', 'Chennai', 'city-night', 'Rejected', 2, 0, 'Accounts for sale.', { reason: 'Selling accounts is not allowed.' }),
    ad('ad9', 'Sixty children’s stories', 'Books', 850, 'Like new', 'Kochi', 'pattern-dots', 'Pending', 0, 0, 'For ages four to nine. Two boxes, collected from my home.'),
  ],
  { key: 'codescrab:classifieds', read: readArray<Ad>((a) => typeof a.id === 'string' && typeof a.title === 'string' && typeof a.price === 'number' && typeof a.expires === 'string') },
);
export const adEnquiries = createStore<AdEnquiry[]>([], { key: 'codescrab:classifieds-enquiries', read: readArray<AdEnquiry>((e) => typeof e.id === 'string' && typeof e.adId === 'string') });
export const favourites = createStore<string[]>([], { key: 'codescrab:classifieds-favourites', read: (v) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined) });
export const toggleFavourite = (id: string) => favourites.set((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

export const statusOf = (a: Ad, now = new Date().toISOString()): AdStatus => (a.state === 'Active' && a.expires < now ? 'Expired' : a.state);
export const adImage = (a: Pick<Ad, 'image'>) => SAMPLE_IMAGES.find((i) => i.id === a.image) ?? SAMPLE_IMAGES[0]!;
export const patchAd = (id: string, p: Partial<Ad>) => ads.set((l) => l.map((a) => (a.id === id ? { ...a, ...p } : a)));
export const publishAd = (id: string) => patchAd(id, { state: 'Active', reason: undefined, expires: day(AD_DAYS) });
export const removeAd = (id: string) => { ads.set((l) => l.filter((a) => a.id !== id)); adEnquiries.set((l) => l.filter((e) => e.adId !== id)); };
export type AdInput = Pick<Ad, 'title' | 'category' | 'price' | 'condition' | 'place' | 'description' | 'image'>;
/** New ads wait for a moderator. */
export const createAd = (v: AdInput): string => { const id = newId('ad'); ads.set((l) => [{ ...v, id, seller: 'Gopi Ram', email: 'gopi@yourdomain.com', state: 'Pending', created: day(0), expires: day(AD_DAYS), views: 0 }, ...l]); return id; };

export interface AdFilters { query: string; category: string; condition: string; place: string; min: number; max: number; sort: 'newest' | 'cheap' | 'expensive' }
export const NO_AD_FILTERS: AdFilters = { query: '', category: '', condition: '', place: '', min: 0, max: 0, sort: 'newest' };
/** Active ads for the public site. */
export function searchAds(list: Ad[], f: AdFilters): Ad[] {
  const q = f.query.trim().toLowerCase();
  return list
    .filter((a) => statusOf(a) === 'Active' && (!f.category || a.category === f.category) && (!f.condition || a.condition === f.condition) && (!f.place || a.place === f.place) && a.price >= f.min && (!f.max || a.price <= f.max) && (!q || `${a.title} ${a.description}`.toLowerCase().includes(q)))
    .sort((a, b) => (f.sort === 'cheap' ? a.price - b.price : f.sort === 'expensive' ? b.price - a.price : b.created.localeCompare(a.created)));
}
