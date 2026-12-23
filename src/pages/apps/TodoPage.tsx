import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { AvatarGroup } from '@/components/data/Display';
import { Badge, EmptyState, Progress, ProgressRing } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDnd } from '@/plugins/dragdrop/useDnd';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { day, dayOffset, dueLabel, isoDate } from '../business/data';
import { isLate, matches, progress, TODO_CATEGORIES, todoStore, useTodo, type TodoFilter, type TodoItem, type TodoList, type TodoPriority } from './todo';

const PRIORITY_TONE = { low: 'secondary', medium: 'info', high: 'danger' } as const;
type Draft = Omit<TodoItem, 'id'> & { id?: string; listId: string };

export default function TodoPage() {
  const { lists, deleted } = useTodo();
  const toast = useToast();
  const dialogs = useDialogs();
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState('');
  const [bin, setBin] = useState(false);

  const all = lists.flatMap((l) => l.items);
  const visible = (i: TodoItem) => matches(i, filter, q);
  const cols = Object.fromEntries(lists.map((l) => [l.id, l.items.filter(visible)]));
  const dnd = useDnd({
    containers: lists.map((l) => l.id),
    sizes: Object.fromEntries(lists.map((l) => [l.id, cols[l.id]!.length])),
    itemLabel: (id) => all.find((i) => i.id === id)?.title ?? 'Item',
    containerLabel: (id) => lists.find((l) => l.id === id)?.name ?? 'List',
    onMove: (_from, to, id) => todoStore.move(id, to.container, to.index, visible),
  });
  const shown = dnd.arrange(cols, (i) => i.id);
  const narrowed = filter !== 'all' || !!q.trim();
  const clear = () => {
    setFilter('all');
    setQ('');
  };

  const save = () => {
    if (!draft) return;
    if (!draft.title.trim()) return setError('Enter what needs to be done.');
    const { listId, ...it } = draft;
    const value = { ...it, title: it.title.trim(), notes: it.notes?.trim() || undefined };
    const from = it.id && lists.find((l) => l.items.some((i) => i.id === it.id))?.id;
    todoStore.saveItem(from || listId, value);
    if (it.id && from && from !== listId) todoStore.move(it.id, listId, Number.MAX_SAFE_INTEGER);
    setDraft(null);
    toast.success(it.id ? 'Item updated' : 'Item added', value.title);
  };
  const remove = async (listId: string, it: TodoItem) => {
    if (!(await dialogs.confirm({ title: `Delete "${it.title}"?`, message: 'You can restore it from Recently deleted.', confirmLabel: 'Delete' }))) return;
    todoStore.remove(listId, [it.id]);
    setDraft(null);
    toast.success('Item deleted', 'Find it under Recently deleted.');
  };
  const clearDone = async (l: Pick<TodoList, 'name'>, groups: TodoList[]) => {
    const n = groups.flatMap((g) => g.items).filter((i) => i.done).length;
    if (!(await dialogs.confirm({ title: `Clear ${n} completed ${n === 1 ? 'item' : 'items'}?`, message: `They leave ${l.name} and move to Recently deleted.`, confirmLabel: 'Clear completed' }))) return;
    groups.forEach((g) => todoStore.remove(g.id, g.items.filter((i) => i.done).map((i) => i.id)));
    toast.success('Completed items cleared');
  };
  const nameList = async (l?: TodoList) => {
    const name = await dialogs.prompt({ title: l ? 'Rename list' : 'New list', label: 'List name', defaultValue: l?.name, validate: (v) => (v.trim() ? undefined : 'Enter a name.') });
    if (!name) return;
    if (l) todoStore.renameList(l.id, name.trim());
    else {
      todoStore.addList(name.trim());
      toast.success('List added', name.trim());
    }
  };
  const newItem = (listId: string): Draft => ({ listId, title: '', done: false, priority: 'medium', category: 'Work', dueIn: null });

  const row = (l: TodoList, i: TodoItem) => {
    const loc = { container: l.id, index: cols[l.id]!.findIndex((x) => x.id === i.id) };
    const p = dnd.item(i.id, loc, { handle: true });
    return (
      <div
        key={i.id}
        {...p}
        aria-label={`${i.title}${i.done ? ', completed' : ''}`}
        className={cn('flex items-start gap-2 rounded-control border border-border bg-surface p-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring/40', p['data-dragging'] && 'border-dashed border-primary opacity-50')}
      >
        <span {...dnd.itemHandle(i.id, loc)} title="Drag to reorder" className="-ms-1 flex h-6 w-6 shrink-0 items-center justify-center rounded text-fg-subtle hover:bg-surface-muted hover:text-fg">
          <Icon name="dots-vertical" size={16} className="-me-2.5" />
          <Icon name="dots-vertical" size={16} />
        </span>
        <input type="checkbox" checked={i.done} onChange={() => todoStore.toggle(l.id, i.id)} aria-label={i.done ? `Restore ${i.title} to active` : `Complete ${i.title}`} className="mt-1 size-4 shrink-0 accent-primary" />
        <div className="min-w-0 flex-1">
          <p className={cn('text-sm font-medium break-words', i.done ? 'text-fg-muted line-through' : 'text-fg')}>{i.title}</p>
          {i.notes && <p className="mt-0.5 text-xs break-words text-fg-muted">{i.notes}</p>}
          <p className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Badge size="sm" tone={PRIORITY_TONE[i.priority]}>{i.priority}</Badge>
            <Badge size="sm" tone="secondary" variant="outline">{i.category}</Badge>
            {i.dueIn !== null && (
              <span className={cn('inline-flex items-center gap-1 text-xs', isLate(i) ? 'font-medium text-danger-soft-fg' : 'text-fg-muted')}>
                <Icon name="calendar" size={12} />
                {isLate(i) ? `Overdue, ${dueLabel(i.dueIn).toLowerCase()}` : dueLabel(i.dueIn)}
              </span>
            )}
          </p>
        </div>
        <Button size="xs" variant="ghost" tone="secondary" icon="edit" aria-label={`Edit ${i.title}`} onClick={() => { setError(''); setDraft({ ...i, listId: l.id }); }} />
        <Button size="xs" variant="ghost" tone="danger" icon="trash" aria-label={`Delete ${i.title}`} onClick={() => void remove(l.id, i)} />
      </div>
    );
  };

  const doneCount = all.filter((i) => i.done).length;
  return (
    <>
      <PageHeader
        title="To-do list"
        description="Short personal and team checklists. Drag items by the handle to put them in order."
        breadcrumbs={[{ label: 'Applications' }, { label: 'To-do list' }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="undo" onClick={() => setBin(true)}>Recently deleted{deleted.length > 0 && ` (${deleted.length})`}</Button>
            <Button icon="plus" onClick={() => void nameList()}>New list</Button>
          </>
        }
      />
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <ProgressRing value={progress(all)} size={56} tone="success" label="Progress of all lists">
            <span className="text-xs font-semibold text-fg">{progress(all)}%</span>
          </ProgressRing>
          <div className="min-w-40 flex-1">
            <p className="font-medium text-fg">{doneCount} of {all.length} items completed</p>
            <p className="text-sm text-fg-muted">
              {all.filter(isLate).length} overdue. For projects with owners and stages, use the <Link to="/business/tasks" className="text-link hover:underline">task manager</Link>.
            </p>
          </div>
          <Button variant="outline" tone="secondary" icon="check-square" disabled={!doneCount} onClick={() => void clearDone({ name: 'every list' }, lists)}>Clear all completed</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-4">
          <Input type="search" icon="search" aria-label="Search items" placeholder="Search items" value={q} onChange={(e) => setQ(e.target.value)} className="w-full sm:w-56" />
          <div className="max-w-full overflow-x-auto">
            <SegmentedControl<TodoFilter>
              label="Show"
              value={filter}
              onChange={setFilter}
              options={[{ value: 'all', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'completed', label: 'Completed' }, { value: 'overdue', label: 'Overdue' }]}
            />
          </div>
          <div className="sm:ms-auto">
            <SegmentedControl label="Layout" value={view} onChange={setView} options={[{ value: 'grid', label: 'Cards', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }]} />
          </div>
        </div>
      </Card>

      <dnd.Announcer />
      {!lists.length && (
        <Card>
          <EmptyState icon="check-square" title="No lists yet" description="Add a list to collect your first items." actions={<Button icon="plus" onClick={() => void nameList()}>New list</Button>} />
        </Card>
      )}
      <div className={cn('grid items-start gap-6', view === 'grid' && 'md:grid-cols-2 2xl:grid-cols-3')}>
        {lists.map((l) => {
          const pct = progress(l.items);
          const done = l.items.filter((i) => i.done).length;
          return (
            <Card
              key={l.id}
              title={<span className="flex items-center gap-2"><Icon name={l.icon} size={18} className="text-primary" />{l.name}</span>}
              subtitle={l.items.length ? `${done} of ${l.items.length} completed` : 'Nothing here yet'}
              actions={
                <div className="flex items-center gap-2">
                  {l.shared && <AvatarGroup size="xs" people={l.shared.map((name) => ({ name }))} />}
                  <Dropdown
                    placement="bottom-end"
                    items={[
                      { id: 'r', label: 'Rename list', icon: 'edit', onSelect: () => void nameList(l) },
                      { id: 'c', label: 'Clear completed', icon: 'check-square', disabled: !done, onSelect: () => void clearDone(l, [l]) },
                      {
                        id: 'd',
                        label: 'Delete list',
                        icon: 'trash',
                        danger: true,
                        onSelect: async () => {
                          if (await dialogs.confirm({ title: `Delete ${l.name}?`, message: `The list and its ${l.items.length} items are deleted.`, confirmLabel: 'Delete list' })) todoStore.removeList(l.id);
                        },
                      },
                    ]}
                    trigger={(p) => (
                      <button type="button" {...p} aria-label={`Actions for ${l.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                        <Icon name="dots-vertical" size={16} />
                      </button>
                    )}
                  />
                </div>
              }
            >
              <Progress value={pct} showValue size="sm" tone={pct === 100 ? 'success' : 'primary'} hideLabel label={`Progress of ${l.name}`} />
              <div {...dnd.container(l.id)} role="list" aria-label={l.name} className={cn('mt-4 grid min-h-12 gap-2 rounded-control', dnd.state && 'outline-2 outline-offset-4 outline-border outline-dashed', dnd.state?.to.container === l.id && 'outline-primary')}>
                {shown[l.id]!.map((i) => row(l, i))}
              </div>
              {!shown[l.id]!.length &&
                (l.items.length && narrowed ? (
                  <EmptyState compact icon="search" title="No matching items" actions={<Button size="sm" variant="outline" tone="secondary" onClick={clear}>Show all</Button>} />
                ) : (
                  <EmptyState compact icon="check-square" title="Empty list" description="Add an item, or drag one here." />
                ))}
              <Button size="sm" variant="ghost" icon="plus" className="mt-3" onClick={() => { setError(''); setDraft(newItem(l.id)); }}>
                Add item
              </Button>
            </Card>
          );
        })}
      </div>

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? 'Edit item' : 'Add item'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setDraft(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        {draft && (
          <form
            className="grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              save();
            }}
          >
            <Field label="Item" required error={error || undefined} className="sm:col-span-2">
              <Input data-autofocus="" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
            </Field>
            <Field label="List">
              <Select value={draft.listId} onChange={(e) => setDraft({ ...draft, listId: e.target.value })} options={lists.map((l) => ({ value: l.id, label: l.name }))} />
            </Field>
            <Field label="Due date" optional>
              <Input type="date" value={draft.dueIn === null ? '' : isoDate(day(draft.dueIn))} onChange={(e) => setDraft({ ...draft, dueIn: e.target.value ? dayOffset(e.target.value) : null })} />
            </Field>
            <Field label="Priority">
              <Select value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as TodoPriority })} options={[{ value: 'high', label: 'High' }, { value: 'medium', label: 'Medium' }, { value: 'low', label: 'Low' }]} />
            </Field>
            <Field label="Category">
              <Select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} options={TODO_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            </Field>
            <Field label="Notes" optional className="sm:col-span-2">
              <Textarea rows={3} value={draft.notes ?? ''} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
            </Field>
            <button type="submit" hidden />
          </form>
        )}
      </Modal>

      <Modal
        open={bin}
        onClose={() => setBin(false)}
        title="Recently deleted"
        footer={
          <Button
            variant="outline"
            tone="danger"
            disabled={!deleted.length}
            onClick={async () => {
              if (await dialogs.confirm({ title: 'Delete these items for good?', message: 'They can no longer be restored.', confirmLabel: 'Delete for good' })) todoStore.emptyBin();
            }}
          >
            Delete for good
          </Button>
        }
      >
        {deleted.length ? (
          <ul className="divide-y divide-border">
            {deleted.map((d) => (
              <li key={d.item.id} className="flex items-center gap-3 py-2.5 text-sm">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-fg">{d.item.title}</span>
                  <span className="text-xs text-fg-muted">{lists.find((l) => l.id === d.listId)?.name ?? 'Deleted list'}</span>
                </span>
                <Button size="sm" variant="outline" tone="secondary" icon="undo" onClick={() => { todoStore.restore(d.item.id); toast.success('Item restored', d.item.title); }}>
                  Restore
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState compact icon="trash" title="Nothing deleted" description="Deleted items wait here until you reload the browser." />
        )}
      </Modal>
    </>
  );
}
