/** Posts, reactions and comments of the news feed. Kept in this browser. */
import { createStore, newId, readArray } from '@/utilities/store';

export type PostKind = 'text' | 'image' | 'announcement' | 'link' | 'poll';
export const REACTIONS = [
  { id: 'like', label: 'Like', icon: 'thumbs-up' },
  { id: 'love', label: 'Love', icon: 'heart' },
  { id: 'idea', label: 'Good idea', icon: 'lightbulb' },
] as const;
export type ReactionId = (typeof REACTIONS)[number]['id'];
export interface Comment { id: string; author: string; text: string; at: string; replies?: Comment[] }
export interface Post {
  id: string;
  kind: PostKind;
  author: string;
  role: string;
  at: string;
  text: string;
  /** Id of a sample image. */
  image?: string;
  link?: { url: string; title: string; text: string };
  poll?: { options: { label: string; votes: number }[]; voted?: number };
  reactions: Record<ReactionId, number>;
  mine?: ReactionId;
  comments: Comment[];
  saved?: boolean;
}
export const ME = { name: 'Gopi Ram', role: 'Founder' };
const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const c = (id: string, author: string, text: string, m: number, replies?: Comment[]): Comment => ({ id, author, text, at: ago(m), ...(replies && { replies }) });

export const posts = createStore<Post[]>(
  [
    { id: 'p1', kind: 'announcement', author: 'People team', role: 'Announcement', at: ago(35), text: 'The office closes at 3 pm on Friday for the team lunch. Please move late meetings to Thursday.', reactions: { like: 18, love: 6, idea: 0 }, comments: [c('c1', 'Tara Menon', 'Is there a vegetarian menu?', 28, [c('c2', 'People team', 'Yes, half of the menu is vegetarian.', 20)])] },
    { id: 'p2', kind: 'image', author: 'Dev Malhotra', role: 'Photographer', at: ago(95), text: 'Early morning at the tea hills. The new camera bag survived the rain.', image: 'hills-green', reactions: { like: 41, love: 23, idea: 1 }, comments: [c('c3', 'Isha Rane', 'Lovely light. Which month was this?', 60)] },
    { id: 'p3', kind: 'poll', author: 'Isha Rane', role: 'Product manager', at: ago(180), text: 'Which part of the app should we improve next?', poll: { options: [{ label: 'Search', votes: 14 }, { label: 'Reports', votes: 22 }, { label: 'Notifications', votes: 9 }] }, reactions: { like: 7, love: 0, idea: 3 }, comments: [] },
    { id: 'p4', kind: 'link', author: 'Kabir Sethi', role: 'Engineer', at: ago(420), text: 'I wrote down how we made the product list load faster. Short version: draw only the rows people can see.', link: { url: '/tools/split-view', title: 'A list with 100,000 rows', text: 'Split view and long list, in this template' }, reactions: { like: 32, love: 4, idea: 12 }, comments: [c('c4', 'Tara Menon', 'The before and after numbers are great.', 300), c('c5', 'Dev Malhotra', 'Bookmarked for the weekend.', 250)] },
    { id: 'p5', kind: 'text', author: 'Tara Menon', role: 'Support lead', at: ago(1500), text: 'We answered every ticket before lunch today. Thank you to everyone who wrote help articles last month, they really work.', reactions: { like: 56, love: 31, idea: 0 }, comments: [] },
    { id: 'p6', kind: 'image', author: 'City walks', role: 'Community', at: ago(2900), text: 'Next walk: the old harbour, Sunday at 6 am. Bring water and good shoes.', image: 'sea-noon', reactions: { like: 12, love: 5, idea: 0 }, comments: [] },
  ],
  { key: 'codescrab:feed', read: readArray<Post>((p) => typeof p.id === 'string' && typeof p.author === 'string' && !!p.reactions && Array.isArray(p.comments)) },
);
export const following = createStore<string[]>(['Isha Rane', 'Kabir Sethi', 'People team'], { key: 'codescrab:feed-following', read: (v) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined) });

const change = (id: string, fn: (p: Post) => Post) => posts.set((l) => l.map((p) => (p.id === id ? fn(p) : p)));
/** Choosing the same reaction again takes it back. */
export const react = (id: string, r: ReactionId) =>
  change(id, (p) => {
    const reactions = { ...p.reactions };
    if (p.mine) reactions[p.mine]--;
    const mine = p.mine === r ? undefined : r;
    if (mine) reactions[mine]++;
    return { ...p, reactions, mine };
  });
export const toggleSaved = (id: string) => change(id, (p) => ({ ...p, saved: !p.saved }));
export const vote = (id: string, option: number) => change(id, (p) => (p.poll && p.poll.voted === undefined ? { ...p, poll: { voted: option, options: p.poll.options.map((o, i) => (i === option ? { ...o, votes: o.votes + 1 } : o)) } } : p));
export const addComment = (id: string, text: string, parent?: string) => {
  const made: Comment = { id: newId('c'), author: ME.name, text, at: new Date().toISOString() };
  change(id, (p) => ({ ...p, comments: parent ? p.comments.map((x) => (x.id === parent ? { ...x, replies: [...(x.replies ?? []), made] } : x)) : [...p.comments, made] }));
};
export const publish = (p: Pick<Post, 'kind' | 'text' | 'image' | 'link' | 'poll'>) => posts.set((l) => [{ ...p, id: newId('p'), author: ME.name, role: ME.role, at: new Date().toISOString(), reactions: { like: 0, love: 0, idea: 0 }, comments: [] }, ...l]);
export const removePost = (id: string) => posts.set((l) => l.filter((p) => p.id !== id));

export const total = (p: Post) => Object.values(p.reactions).reduce((a, b) => a + b, 0);
export const countComments = (p: Post) => p.comments.reduce((n, x) => n + 1 + (x.replies?.length ?? 0), 0);
export type FeedFilter = 'All' | 'Following' | 'Announcements' | 'Saved';
export function selectPosts(list: Post[], filter: FeedFilter, sort: 'latest' | 'top', follows: string[]): Post[] {
  const shown = list.filter((p) => (filter === 'All' ? true : filter === 'Following' ? follows.includes(p.author) || p.author === ME.name : filter === 'Saved' ? p.saved : p.kind === 'announcement'));
  return [...shown].sort((a, b) => (sort === 'top' ? total(b) + 2 * countComments(b) - total(a) - 2 * countComments(a) : 0) || b.at.localeCompare(a.at));
}
export function timeAgo(iso: string, now = Date.now()) {
  const m = Math.max(0, Math.round((now - +new Date(iso)) / 60_000));
  return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : m < 2880 ? 'Yesterday' : `${Math.floor(m / 1440)} days ago`;
}
