/** Conversations, folders and projects of the AI chat. Kept in this browser. */
import { createStore, newId } from '@/utilities/store';

export interface Message { id: string; role: 'user' | 'assistant'; text: string; stopped?: boolean; attempt?: number }
export interface Conversation { id: string; title: string; folderId?: string; projectId?: string; pinned?: boolean; archived?: boolean; updated: string; messages: Message[] }
export interface Folder { id: string; name: string }
export interface Project extends Folder { instructions: string }
export interface ChatState { conversations: Conversation[]; folders: Folder[]; projects: Project[] }

const ago = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
const m = (role: Message['role'], text: string, i: number): Message => ({ id: `m${i}`, role, text });
const SAMPLE: ChatState = {
  folders: [{ id: 'f1', name: 'Writing' }, { id: 'f2', name: 'Ideas' }],
  projects: [{ id: 'p1', name: 'Shop launch', instructions: 'We sell handmade bags online. Keep texts short and friendly.' }, { id: 'p2', name: 'Admin template', instructions: 'React and TypeScript. No extra packages.' }],
  conversations: [
    { id: 'c1', title: 'Plan for the launch', projectId: 'p1', pinned: true, updated: ago(2), messages: [m('user', 'Help me plan the launch of my shop.', 1), m('assistant', 'A simple order to work in:\n\n1. **Photos and texts** for the first ten bags.\n2. **A test order** from start to finish.\n3. **Five friends** who buy something and tell you what was unclear.\n4. **Open the shop** and announce it.', 2)] },
    { id: 'c2', title: 'Debounce a search box', projectId: 'p2', updated: ago(20), messages: [m('user', 'How do I stop my search box from sending a request for every letter?', 1), m('assistant', 'Wait until typing stops:\n\n```ts\nconst query = useDebouncedValue(text, 250);\n```\n\nThen load results when `query` changes, not when `text` changes.', 2)] },
    { id: 'c3', title: 'Thank-you message', folderId: 'f1', updated: ago(50), messages: [m('user', 'Write a thank-you message for a first order.', 1), m('assistant', 'Thank you for your first order. We are packing it with care and will write again when it leaves.', 2)] },
    { id: 'c4', title: 'Names for a bag', folderId: 'f2', updated: ago(90), messages: [m('user', 'Ideas for the name of a small blue bag?', 1), m('assistant', '- Harbour\n- Little Rain\n- Monday Blue', 2)] },
    { id: 'c5', title: 'Old notes', archived: true, updated: ago(700), messages: [m('user', 'Summarise my notes.', 1), m('assistant', 'Please paste the notes first.', 2)] },
  ],
};
const list = <T,>(v: unknown, ok: (x: Record<string, unknown>) => boolean) => (Array.isArray(v) ? (v.filter((x) => x && typeof x === 'object' && ok(x as Record<string, unknown>)) as T[]) : []);
const named = (x: Record<string, unknown>) => typeof x.id === 'string' && typeof x.name === 'string';
/** Drops links to folders and projects that no longer exist. */
export function tidy(s: ChatState): ChatState {
  const has = (a: Folder[], id?: string) => (id && a.some((x) => x.id === id) ? id : undefined);
  return { ...s, conversations: s.conversations.map((c) => ({ ...c, folderId: has(s.folders, c.folderId), projectId: has(s.projects, c.projectId) })) };
}
export const chat = createStore<ChatState>(SAMPLE, {
  key: 'codescrab:assistant',
  read: (v) => {
    if (!v || typeof v !== 'object') return undefined;
    const s = v as Record<string, unknown>;
    return tidy({ folders: list<Folder>(s.folders, named), projects: list<Project>(s.projects, (x) => named(x) && typeof x.instructions === 'string'), conversations: list<Conversation>(s.conversations, (x) => typeof x.id === 'string' && typeof x.title === 'string' && Array.isArray(x.messages)) });
  },
});

export const patchChat = (id: string, p: Partial<Conversation> | ((c: Conversation) => Partial<Conversation>)) => chat.set((s) => ({ ...s, conversations: s.conversations.map((c) => (c.id === id ? { ...c, ...(typeof p === 'function' ? p(c) : p) } : c)) }));
/** Title from the first question. */
export const titleFrom = (text: string) => { const t = text.trim().replace(/\s+/g, ' '); return t.length > 42 ? `${t.slice(0, 40).trimEnd()}…` : t; };
export function startChat(text: string, place: Pick<Conversation, 'folderId' | 'projectId'> = {}): string {
  const id = newId('c');
  chat.set((s) => ({ ...s, conversations: [{ id, title: titleFrom(text), ...place, updated: new Date().toISOString(), messages: [] }, ...s.conversations] }));
  return id;
}
export const addMessage = (id: string, role: Message['role'], text: string, extra: Partial<Message> = {}) => patchChat(id, (c) => ({ updated: new Date().toISOString(), archived: false, messages: [...c.messages, { ...extra, id: newId('m'), role, text }] }));
export const removeChat = (id: string) => chat.set((s) => ({ ...s, conversations: s.conversations.filter((c) => c.id !== id) }));
export const saveFolder = (kind: 'folders' | 'projects', id: string | null, name: string) => {
  const made = id ?? newId(kind === 'folders' ? 'f' : 'p');
  chat.set((s) => (kind === 'folders' ? { ...s, folders: id ? s.folders.map((f) => (f.id === id ? { ...f, name } : f)) : [...s.folders, { id: made, name }] } : { ...s, projects: id ? s.projects.map((f) => (f.id === id ? { ...f, name } : f)) : [...s.projects, { id: made, name, instructions: '' }] }));
  return made;
};
/** Removes a folder or project. Its conversations stay and move to "Recent". */
export const removeFolder = (kind: 'folders' | 'projects', id: string) => chat.set((s) => tidy({ ...s, [kind]: s[kind].filter((f) => f.id !== id) }));
export const setInstructions = (id: string, instructions: string) => chat.set((s) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, instructions } : p)) }));
export function searchChats(s: ChatState, query: string): Conversation[] {
  const q = query.trim().toLowerCase();
  return s.conversations.filter((c) => `${c.title} ${c.messages.map((x) => x.text).join(' ')}`.toLowerCase().includes(q)).sort((a, b) => b.updated.localeCompare(a.updated));
}
