/**
 * Sample blog and CMS data with a small in-memory store.
 * Replace the `cms` functions and `use…` hooks with your API.
 */
import { useSyncExternalStore } from 'react';

export type PostStatus = 'Published' | 'Draft' | 'Scheduled' | 'In review';
export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  author: string;
  category: string;
  tags: string[];
  status: PostStatus;
  date: string;
  /** Days before today, for sorting. */
  daysAgo: number;
  views: number;
  comments: number;
  readMinutes: number;
  featured: boolean;
  seoTitle: string;
  seoDescription: string;
  cover: number;
}

export const BLOG_CATEGORIES = [
  { id: 'guides', name: 'Guides', description: 'How-to articles and walkthroughs.', color: 'primary' },
  { id: 'news', name: 'Company news', description: 'Launches, hiring and announcements.', color: 'info' },
  { id: 'stories', name: 'Customer stories', description: 'How customers use the product.', color: 'success' },
  { id: 'engineering', name: 'Engineering', description: 'Behind the scenes from the tech team.', color: 'warning' },
  { id: 'festive', name: 'Festive', description: 'Seasonal guides and gifting ideas.', color: 'danger' },
] as const;
export const categoryName = (id: string) => BLOG_CATEGORIES.find((c) => c.id === id)?.name ?? id;

export const AUTHORS = ['Gopi Ram', 'Meera Iyer', 'Arjun Nair', 'Ishita Banerjee', 'Kabir Singh'];

const RAW: [string, string, string[], PostStatus, number][] = [
  ['How to accept UPI payments on your store', 'guides', ['upi', 'payments', 'checkout'], 'Published', 2],
  ['Diwali gifting guide: 25 ideas under ₹999', 'festive', ['gifting', 'diwali'], 'Published', 48],
  ['We are hiring in Bengaluru and Pune', 'news', ['hiring', 'careers'], 'Published', 9],
  ['GST invoices explained for small sellers', 'guides', ['gst', 'invoices', 'tax'], 'Published', 15],
  ['How a Jaipur block-print brand tripled orders', 'stories', ['case study', 'fashion'], 'Published', 21],
  ['Making our dashboard load in under a second', 'engineering', ['performance', 'react'], 'In review', 0],
  ['Shipping to PIN codes in the North East', 'guides', ['shipping', 'logistics'], 'Published', 30],
  ['New Year sale checklist', 'festive', ['sale', 'checklist'], 'Scheduled', -10],
  ['Dark mode, themes and accessibility in our admin', 'engineering', ['design', 'accessibility'], 'Draft', 0],
  ['Cash on delivery: cutting return-to-origin', 'guides', ['cod', 'returns'], 'Published', 37],
  ['A Kochi spice shop goes online', 'stories', ['case study', 'grocery'], 'Published', 55],
  ['Product update: bulk order status', 'news', ['product update', 'orders'], 'Published', 4],
  ['Writing product descriptions that sell', 'guides', ['copywriting', 'seo'], 'Draft', 0],
  ['Pongal and Makar Sankranti store ideas', 'festive', ['pongal', 'sankranti'], 'Scheduled', -27],
];

const initialPosts: Post[] = RAW.map(([title, category, tags, status, daysAgo], i) => {
  const d = new Date(2026, 11, 16 - daysAgo);
  const slug = title.toLowerCase().replace(/₹/g, 'rs-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const excerpt = `${title}. A practical read for Indian online sellers, with examples and a short checklist at the end.`;
  return {
    id: `post${i + 1}`,
    title,
    slug,
    excerpt,
    body: `<h2>Why this matters</h2><p>${excerpt}</p><p>Shoppers expect fast, familiar checkouts and clear delivery promises. Small changes add up.</p><h2>Step by step</h2><ol><li>Start with what your customers ask for most.</li><li>Change one thing at a time and measure.</li><li>Share what worked with your team.</li></ol><blockquote>Keep it simple, then improve.</blockquote><p>Questions? Write to us at support@yourdomain.com.</p>`,
    author: AUTHORS[i % AUTHORS.length]!,
    category,
    tags,
    status,
    date: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    daysAgo,
    views: status === 'Published' ? 1200 + ((i * 7919) % 18000) : 0,
    comments: status === 'Published' ? (i * 7) % 31 : 0,
    readMinutes: 3 + (i % 6),
    featured: i === 0 || i === 4,
    seoTitle: `${title} | Your Company/Business Name`,
    seoDescription: excerpt.slice(0, 155),
    cover: i % 5,
  };
});

export type CommentStatus = 'Approved' | 'Pending' | 'Spam' | 'Trash';
export interface Comment {
  id: string;
  postId: string;
  author: string;
  email: string;
  body: string;
  date: string;
  status: CommentStatus;
  replyTo?: string;
}
const C: [number, string, string, CommentStatus][] = [
  [0, 'Riya Sen', 'Very clear, thank you. Does this work for UPI AutoPay subscriptions too?', 'Pending'],
  [0, 'Harsh Vardhan', 'Set this up in 20 minutes. Conversion went up the same week.', 'Approved'],
  [3, 'Neel Kulkarni', 'Can you add an example of an IGST invoice?', 'Approved'],
  [3, 'Fatima Sheikh', 'Do I need a GSTIN below the ₹40 lakh limit?', 'Pending'],
  [1, 'Promo Bot', 'Cheap followers!!! visit my site now', 'Spam'],
  [4, 'Tara Menon', 'Inspiring story. Would love a part two.', 'Approved'],
  [6, 'Zoya Khan', 'Srinagar deliveries take 9 days for us. Any tips?', 'Pending'],
  [9, 'Dev Malhotra', 'We asked for UPI confirmation before dispatch and RTO halved.', 'Approved'],
  [10, 'Lakshmi Pillai', 'Lovely to see a Kerala business featured.', 'Approved'],
  [11, 'Pranav Rao', 'Bulk status saved us an hour a day. Thank you!', 'Pending'],
];
const initialComments: Comment[] = C.map(([p, author, body, status], i) => ({
  id: `cm${i + 1}`,
  postId: `post${p + 1}`,
  author,
  email: `${author.toLowerCase().replace(/[^a-z]+/g, '.')}@yourdomain.com`,
  body,
  date: `${16 - i} Dec 2026`,
  status,
}));

export type PageStatus = 'Published' | 'Draft' | 'Hidden';
export interface CmsPage {
  id: string;
  title: string;
  slug: string;
  template: 'Default' | 'Full width' | 'Landing' | 'Contact' | 'Legal';
  status: PageStatus;
  parent: string;
  updated: string;
  author: string;
  body: string;
  seoTitle: string;
  seoDescription: string;
  inMenu: boolean;
}
const PAGES: [string, string, CmsPage['template'], PageStatus, string][] = [
  ['Home', '', 'Landing', 'Published', '—'],
  ['About us', 'about', 'Default', 'Published', '—'],
  ['Our story', 'about/story', 'Default', 'Published', 'About us'],
  ['Contact', 'contact', 'Contact', 'Published', '—'],
  ['Shipping policy', 'shipping-policy', 'Legal', 'Published', '—'],
  ['Returns and refunds', 'returns', 'Legal', 'Published', '—'],
  ['Privacy policy', 'privacy', 'Legal', 'Published', '—'],
  ['Terms of use', 'terms', 'Legal', 'Published', '—'],
  ['Careers', 'careers', 'Full width', 'Draft', 'About us'],
  ['Diwali landing page', 'diwali', 'Landing', 'Hidden', '—'],
];
const initialPages: CmsPage[] = PAGES.map(([title, slug, template, status, parent], i) => ({
  id: `pg${i + 1}`,
  title,
  slug,
  template,
  status,
  parent,
  updated: `${(i * 3) % 27 + 1} ${i < 5 ? 'Dec' : 'Nov'} 2026`,
  author: AUTHORS[i % 3]!,
  body: `<h2>${title}</h2><p>Write the content for this page here. Contact us at support@yourdomain.com or +91 9876XXXXXX.</p>`,
  seoTitle: `${title} | Your Company/Business Name`,
  seoDescription: `${title} for Your Company/Business Name.`,
  inMenu: i < 4,
}));

/* ----------------------------------------------------------------------- store */

let state = { posts: initialPosts, comments: initialComments, pages: initialPages };
type State = typeof state;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
};
const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]);

export const cms = {
  savePost: (p: Post) => set({ posts: upsert(state.posts, p) }),
  removePosts: (ids: string[]) => set({ posts: state.posts.filter((p) => !ids.includes(p.id)) }),
  updatePosts: (ids: string[], patch: Partial<Post>) => set({ posts: state.posts.map((p) => (ids.includes(p.id) ? { ...p, ...patch } : p)) }),
  setComments: (ids: string[], status: CommentStatus) => set({ comments: state.comments.map((c) => (ids.includes(c.id) ? { ...c, status } : c)) }),
  addComment: (c: Comment) => set({ comments: [c, ...state.comments] }),
  removeComments: (ids: string[]) => set({ comments: state.comments.filter((c) => !ids.includes(c.id)) }),
  savePage: (p: CmsPage) => set({ pages: upsert(state.pages, p) }),
  removePages: (ids: string[]) => set({ pages: state.pages.filter((p) => !ids.includes(p.id)) }),
  newId: (prefix: string) => `${prefix}${Date.now().toString(36)}`,
};
const sel = <K extends keyof State>(k: K) => () => state[k];
export const usePosts = () => useSyncExternalStore(subscribe, sel('posts'));
export const useComments = () => useSyncExternalStore(subscribe, sel('comments'));
export const useCmsPages = () => useSyncExternalStore(subscribe, sel('pages'));

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const POST_TONE = { Published: 'success', Draft: 'secondary', Scheduled: 'info', 'In review': 'warning' } as const;
export const COVERS = ['from-primary to-accent', 'from-warning to-danger', 'from-success to-info', 'from-info to-primary', 'from-danger to-warning'];
