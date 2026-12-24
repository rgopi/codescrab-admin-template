import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { createStore, newId, readArray, useStore } from '@/utilities/store';
import { emptyFilter, normalizeFilter, type FilterField, type FilterGroup } from './filter';

export interface SavedView {
  id: string;
  name: string;
  filter: FilterGroup;
}

export interface SavedViewsProps {
  /** localStorage key; one per list. */
  storageKey: string;
  fields: FilterField[];
  value: FilterGroup;
  onChange: (filter: FilterGroup) => void;
  /** Views shown before the person saves any. */
  defaults?: SavedView[];
  className?: string;
}

/** Compares filters without their ids, which change every time one is loaded. */
const content = (g: FilterGroup) => JSON.stringify(g, (k, v: unknown) => (k === 'id' ? undefined : v));

/** Tabs of saved filters: open, save, rename and delete. Kept in this browser. */
export function SavedViews({ storageKey, fields, value, onChange, defaults = [], className }: SavedViewsProps) {
  const [store] = useState(() => createStore<SavedView[]>(defaults, { key: storageKey, read: readArray<SavedView>((v) => typeof v.id === 'string' && typeof v.name === 'string') }));
  const views = useStore(store);
  const [active, setActive] = useState<string | null>(null);
  const dialogs = useDialogs();
  const toast = useToast();
  const open = views.find((v) => v.id === active);
  const changed = open ? content(normalizeFilter(open.filter, fields)) !== content(value) : value.items.length > 0;

  const taken = (name: string, except?: string) => views.some((v) => v.id !== except && v.name.toLowerCase() === name.trim().toLowerCase());
  const askName = (title: string, current = '', except?: string) =>
    dialogs.prompt({ title, label: 'View name', defaultValue: current, confirmLabel: 'Save', validate: (v) => (!v.trim() ? 'Enter a name.' : taken(v, except) ? 'Another view has this name.' : undefined) });
  const saveNew = async () => {
    const name = await askName('Save view');
    if (!name) return;
    const view = { id: newId('view'), name: name.trim(), filter: value };
    store.set((v) => [...v, view]);
    setActive(view.id);
    toast.success('View saved', view.name);
  };
  const tab = (on: boolean) => cn('rounded-control px-3 py-1.5 text-sm transition-colors', on ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg');

  return (
    <div className={cn('flex flex-wrap items-center gap-1', className)}>
      <div role="group" aria-label="Saved views" className="flex flex-wrap gap-1">
        <button type="button" aria-pressed={!open} className={tab(!open)} onClick={() => { setActive(null); onChange(emptyFilter()); }}>
          All
        </button>
        {views.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === active} className={tab(v.id === active)} onClick={() => { setActive(v.id); onChange(normalizeFilter(v.filter, fields)); }}>
            {v.name}
            {v.id === active && changed && <span title="Changed since it was saved"> *</span>}
          </button>
        ))}
      </div>
      <div className="ms-auto flex gap-1">
        {open && changed && (
          <Button size="sm" variant="soft" onClick={() => { store.set((all) => all.map((v) => (v.id === open.id ? { ...v, filter: value } : v))); toast.success('View updated', open.name); }}>
            Update view
          </Button>
        )}
        {changed && (
          <Button size="sm" variant="outline" icon="plus" onClick={() => void saveNew()}>
            Save as view
          </Button>
        )}
        {open && (
          <Dropdown
            placement="bottom-end"
            items={[
              { id: 'rename', label: 'Rename', icon: 'edit', onSelect: async () => {
                const name = await askName('Rename view', open.name, open.id);
                if (name) store.set((all) => all.map((v) => (v.id === open.id ? { ...v, name: name.trim() } : v)));
              } },
              { id: 'delete', label: 'Delete view', icon: 'trash', danger: true, onSelect: async () => {
                if (!(await dialogs.confirm({ title: `Delete "${open.name}"?`, message: 'The rows in your list are not affected.', confirmLabel: 'Delete' }))) return;
                store.set((all) => all.filter((v) => v.id !== open.id));
                setActive(null);
                onChange(emptyFilter());
              } },
            ]}
            trigger={(p) => (
              <button type="button" {...p} aria-label={`Options for ${open.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted">
                <Icon name="dots-vertical" size={16} />
              </button>
            )}
          />
        )}
      </div>
    </div>
  );
}
