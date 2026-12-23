/**
 * To-do lists: sample data, an in-memory store and the pure functions behind
 * the page (progress, filters, reordering). Replace the store with your API.
 */
import { useSyncExternalStore } from 'react';

export type TodoPriority = 'low' | 'medium' | 'high';
export type TodoFilter = 'all' | 'active' | 'completed' | 'overdue';
export interface TodoItem {
  id: string;
  title: string;
  done: boolean;
  priority: TodoPriority;
  category: string;
  /** Days from today; null when there is no date. */
  dueIn: number | null;
  notes?: string;
}
export interface TodoList {
  id: string;
  name: string;
  icon: string;
  shared?: string[];
  items: TodoItem[];
}
export const TODO_CATEGORIES = ['Work', 'Personal', 'Home', 'Shopping', 'Health'];

const item = (id: string, title: string, category: string, priority: TodoPriority, dueIn: number | null, done = false, notes?: string): TodoItem => ({ id, title, category, priority, dueIn, done, notes });
export const TODO_LISTS: TodoList[] = [
  {
    id: 'l1',
    name: 'This week',
    icon: 'calendar',
    items: [
      item('i1', 'Send the monthly update to the team', 'Work', 'high', 0),
      item('i2', 'Book train tickets to Mysuru', 'Personal', 'medium', 2, false, 'Morning train, window seats if possible.'),
      item('i3', 'Renew the two-wheeler insurance', 'Personal', 'high', -2, false, 'Policy papers are in the blue folder.'),
      item('i4', 'Call the electrician about the hall light', 'Home', 'low', 4),
      item('i5', 'Pay the internet bill', 'Home', 'medium', -1, true),
      item('i6', 'Review the design feedback', 'Work', 'medium', 1, true),
    ],
  },
  {
    id: 'l2',
    name: 'Office launch checklist',
    icon: 'briefcase',
    shared: ['Gopi Ram', 'Meera Iyer', 'Rohan Mehta'],
    items: [
      item('i7', 'Order name boards', 'Work', 'high', 3, true),
      item('i8', 'Confirm the catering menu', 'Work', 'medium', 5, true),
      item('i9', 'Test the meeting room screens', 'Work', 'medium', 6),
      item('i10', 'Send invitations', 'Work', 'high', -3, true),
      item('i11', 'Print visitor badges', 'Work', 'low', 8),
    ],
  },
  {
    id: 'l3',
    name: 'Groceries',
    icon: 'shopping-bag',
    items: [
      item('i12', 'Filter coffee powder', 'Shopping', 'high', 0),
      item('i13', 'Rice, 5 kg', 'Shopping', 'medium', null),
      item('i14', 'Curry leaves and coriander', 'Shopping', 'low', null, true),
      item('i15', 'Bananas', 'Shopping', 'low', null),
    ],
  },
  { id: 'l4', name: 'Weekend trek', icon: 'compass', items: [item('i16', 'Check the weather', 'Personal', 'medium', 3, true), item('i17', 'Pack rain covers', 'Personal', 'medium', 3, true), item('i18', 'Buy a first-aid kit', 'Health', 'high', 2, true)] },
];

/* -------------------------------------------------------------- pure helpers */

/** Completed items as a whole percentage. An empty list is 0%. */
export function progress(items: Pick<TodoItem, 'done'>[]): number {
  return items.length ? Math.round((items.filter((i) => i.done).length / items.length) * 100) : 0;
}
export const isLate = (i: Pick<TodoItem, 'done' | 'dueIn'>) => !i.done && i.dueIn !== null && i.dueIn < 0;
export function matches(i: TodoItem, filter: TodoFilter, q = ''): boolean {
  const s = q.trim().toLowerCase();
  return (filter === 'all' || (filter === 'active' && !i.done) || (filter === 'completed' && i.done) || (filter === 'overdue' && isLate(i))) && (!s || i.title.toLowerCase().includes(s) || (i.notes ?? '').toLowerCase().includes(s));
}

/**
 * Moves an item to a position among the *visible* items of a list. Hidden
 * items (filtered out) keep their places, so sorting works while filtering.
 */
export function moveTodo(lists: TodoList[], id: string, toList: string, index: number, visible: (i: TodoItem) => boolean = () => true): TodoList[] {
  const moved = lists.flatMap((l) => l.items).find((i) => i.id === id);
  if (!moved) return lists;
  return lists.map((l) => {
    const rest = l.items.filter((i) => i.id !== id);
    if (l.id !== toList) return rest.length === l.items.length ? l : { ...l, items: rest };
    const shown = rest.filter(visible);
    const before = shown[index];
    const after = shown[shown.length - 1];
    const at = before ? rest.indexOf(before) : after ? rest.indexOf(after) + 1 : rest.length;
    return { ...l, items: [...rest.slice(0, at), moved, ...rest.slice(at)] };
  });
}

/* --------------------------------------------------------------------- store */

export interface DeletedTodo {
  listId: string;
  index: number;
  item: TodoItem;
}
let state: { lists: TodoList[]; deleted: DeletedTodo[] } = { lists: TODO_LISTS, deleted: [] };
const listeners = new Set<() => void>();
const set = (next: Partial<typeof state>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
let seq = 0;
const newId = (p: string) => `${p}-${Date.now().toString(36)}-${++seq}`;
const patchList = (id: string, fn: (l: TodoList) => TodoList) => set({ lists: state.lists.map((l) => (l.id === id ? fn(l) : l)) });

export const todoStore = {
  saveItem(listId: string, it: Omit<TodoItem, 'id'> & { id?: string }) {
    patchList(listId, (l) => (it.id && l.items.some((x) => x.id === it.id) ? { ...l, items: l.items.map((x) => (x.id === it.id ? { ...it, id: x.id } : x)) } : { ...l, items: [...l.items, { ...it, id: newId('i') }] }));
  },
  toggle: (listId: string, id: string) => patchList(listId, (l) => ({ ...l, items: l.items.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) })),
  /** Removes items and keeps them for restore(). */
  remove(listId: string, ids: string[]) {
    const list = state.lists.find((l) => l.id === listId);
    if (!list) return;
    const gone = list.items.flatMap((item, index) => (ids.includes(item.id) ? [{ listId, index, item }] : []));
    set({ lists: state.lists.map((l) => (l.id === listId ? { ...l, items: l.items.filter((i) => !ids.includes(i.id)) } : l)), deleted: [...gone, ...state.deleted].slice(0, 50) });
  },
  /** Puts a deleted item back in its list (or the first list when that one is gone). */
  restore(id: string) {
    const d = state.deleted.find((x) => x.item.id === id);
    if (!d || !state.lists.length) return;
    const listId = state.lists.some((l) => l.id === d.listId) ? d.listId : state.lists[0]!.id;
    set({
      lists: state.lists.map((l) => (l.id === listId ? { ...l, items: [...l.items.slice(0, d.index), d.item, ...l.items.slice(d.index)] } : l)),
      deleted: state.deleted.filter((x) => x !== d),
    });
  },
  emptyBin: () => set({ deleted: [] }),
  move: (id: string, toList: string, index: number, visible?: (i: TodoItem) => boolean) => set({ lists: moveTodo(state.lists, id, toList, index, visible) }),
  addList: (name: string) => set({ lists: [...state.lists, { id: newId('l'), name, icon: 'check-square', items: [] }] }),
  renameList: (id: string, name: string) => patchList(id, (l) => ({ ...l, name })),
  removeList: (id: string) => set({ lists: state.lists.filter((l) => l.id !== id) }),
};
export function useTodo() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => state,
  );
}
