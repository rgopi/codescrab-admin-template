import { useId, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { Badge } from '../feedback/Feedback';
import { Input } from './Input';
import { cleanValue, reorder, transfer, type TransferItem, type TransferLimits } from './transfer';

export type { TransferItem } from './transfer';

export interface TransferListProps extends TransferLimits {
  items: TransferItem[];
  /** Ids of the chosen items, in order. */
  value: string[];
  onChange: (value: string[], change: { moved: string[]; to: 'selected' | 'available' | 'reorder' }) => void;
  /** Titles of the two panels. */
  titles?: [available: string, selected: string];
  searchable?: boolean;
  /** Up and down buttons for the chosen items. Alt with an arrow key does the same. */
  sortable?: boolean;
  /** Drag rows from one panel to the other. The buttons keep working. */
  draggable?: boolean;
  density?: 'comfortable' | 'compact';
  /** Height of each list in pixels. */
  height?: number;
  /** Shown when a list is empty. */
  emptyText?: [available: ReactNode, selected: ReactNode];
  disabled?: boolean;
  className?: string;
}

type Side = 'available' | 'selected';

/** Two lists side by side. People pick items on the left and move them to the right, one, several or all at a time. */
export function TransferList({ items, value: rawValue, onChange, min, max, titles = ['Available', 'Chosen'], searchable, sortable, draggable, density = 'comfortable', height = 288, emptyText = ['Everything is chosen.', 'Nothing chosen yet.'], disabled, className }: TransferListProps) {
  const value = useMemo(() => cleanValue(items, rawValue), [items, rawValue]);
  const [picked, setPicked] = useState<Record<Side, string[]>>({ available: [], selected: [] });
  const [query, setQuery] = useState<Record<Side, string>>({ available: '', selected: '' });
  const [note, setNote] = useState('');
  const limits = { min, max };
  const byId = new Map(items.map((i) => [i.id, i]));
  const lists: Record<Side, TransferItem[]> = { available: items.filter((i) => !value.includes(i.id)), selected: value.map((id) => byId.get(id)!) };
  const match = (side: Side) => {
    const q = query[side].trim().toLowerCase();
    return q ? lists[side].filter((i) => `${i.label} ${i.description ?? ''} ${i.group ?? ''}`.toLowerCase().includes(q)) : lists[side];
  };
  const shown: Record<Side, TransferItem[]> = { available: match('available'), selected: match('selected') };

  const move = (ids: string[], to: Side) => {
    if (disabled) return;
    const r = transfer(items, value, ids, to, limits);
    const names = r.moved.length === 1 ? byId.get(r.moved[0]!)!.label : `${r.moved.length} items`;
    setNote([r.moved.length ? `${names} moved to ${titles[to === 'selected' ? 1 : 0].toLowerCase()}.` : '', r.reason ?? ''].filter(Boolean).join(' '));
    if (r.moved.length) {
      setPicked((p) => ({ available: p.available.filter((id) => !r.moved.includes(id)), selected: p.selected.filter((id) => !r.moved.includes(id)) }));
      onChange(r.value, { moved: r.moved, to });
    }
  };
  const can = (ids: string[], to: Side) => !disabled && transfer(items, value, ids, to, limits).moved.length > 0;
  const everything = (side: Side) => shown[side].map((i) => i.id);
  const sort = (id: string, by: -1 | 1) => {
    const next = reorder(value, id, by);
    if (next !== value) {
      onChange(next, { moved: [id], to: 'reorder' });
      setNote(`${byId.get(id)!.label} is now number ${next.indexOf(id) + 1}.`);
    }
  };
  const button = (label: string, icon: string, ids: string[], to: Side) => <Button size="sm" variant="outline" tone="secondary" icon={icon} iconOnly aria-label={label} title={label} disabled={!can(ids, to)} onClick={() => move(ids, to)} className="[&_svg]:rotate-90 sm:[&_svg]:rotate-0 sm:rtl:[&_svg]:rotate-180" />;

  const panel = (side: Side) => (
    <Panel
      title={titles[side === 'available' ? 0 : 1]}
      side={side}
      items={shown[side]}
      total={lists[side].length}
      limit={side === 'selected' ? max : undefined}
      picked={picked[side]}
      onPick={(ids) => setPicked((p) => ({ ...p, [side]: ids }))}
      query={query[side]}
      onQuery={searchable ? (q) => setQuery((x) => ({ ...x, [side]: q })) : undefined}
      onMove={(ids) => move(ids, side === 'available' ? 'selected' : 'available')}
      onDropIds={draggable ? (ids) => move(ids, side) : undefined}
      onSort={sortable && side === 'selected' && !query.selected ? sort : undefined}
      grouped={side === 'available' || !sortable}
      density={density}
      height={height}
      empty={query[side] ? 'Nothing matches your search.' : emptyText[side === 'available' ? 0 : 1]}
      disabled={disabled}
    />
  );
  return (
    <div className={cn('w-full', className)}>
      <div className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
        {panel('available')}
        <div role="group" aria-label="Move items" className="flex justify-center gap-2 sm:flex-col">
          {button('Move picked items to the right', 'chevron-right', picked.available, 'selected')}
          {button('Move all to the right', 'chevrons-right', everything('available'), 'selected')}
          {button('Move picked items to the left', 'chevron-left', picked.selected, 'available')}
          {button('Move all to the left', 'chevrons-left', everything('selected'), 'available')}
        </div>
        {panel('selected')}
      </div>
      <p role="status" className="mt-2 min-h-5 text-sm text-fg-muted">
        {note || (min && value.length < min ? `Choose at least ${min}.` : '')}
      </p>
    </div>
  );
}

interface PanelProps {
  title: string;
  side: Side;
  items: TransferItem[];
  total: number;
  limit?: number;
  picked: string[];
  onPick: (ids: string[]) => void;
  query: string;
  onQuery?: (q: string) => void;
  onMove: (ids: string[]) => void;
  onDropIds?: (ids: string[]) => void;
  onSort?: (id: string, by: -1 | 1) => void;
  grouped: boolean;
  density: 'comfortable' | 'compact';
  height: number;
  empty: ReactNode;
  disabled?: boolean;
}

const DND_TYPE = 'application/x-transfer';

function Panel({ title, side, items, total, limit, picked, onPick, query, onQuery, onMove, onDropIds, onSort, grouped, density, height, empty, disabled }: PanelProps) {
  const uid = useId();
  const [active, setActive] = useState<string>();
  const [over, setOver] = useState(false);
  const anchor = useRef<string | undefined>(undefined);
  const list = useRef<HTMLDivElement>(null);
  const groups = grouped ? [...new Set(items.map((i) => i.group))] : [undefined];
  const ordered = grouped ? groups.flatMap((g) => items.filter((i) => i.group === g)) : items;
  const free = ordered.filter((i) => !i.disabled);
  const allPicked = free.length > 0 && free.every((i) => picked.includes(i.id));
  const optionId = (id: string) => `${uid}-${id}`;
  const range = (to: string) => {
    const a = ordered.findIndex((i) => i.id === (anchor.current ?? to));
    const b = ordered.findIndex((i) => i.id === to);
    return ordered.slice(Math.min(a, b), Math.max(a, b) + 1).filter((i) => !i.disabled).map((i) => i.id);
  };
  const toggle = (id: string) => onPick(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const click = (item: TransferItem, e: MouseEvent) => {
    setActive(item.id);
    if (item.disabled || disabled) return;
    if (e.shiftKey) return onPick([...new Set([...picked, ...range(item.id)])]);
    anchor.current = item.id;
    toggle(item.id);
  };
  const key = (e: KeyboardEvent) => {
    const at = ordered.findIndex((i) => i.id === active);
    const go = (i: number) => {
      const next = ordered[Math.max(0, Math.min(ordered.length - 1, i))];
      if (!next) return;
      e.preventDefault();
      setActive(next.id);
      document.getElementById(optionId(next.id))?.scrollIntoView({ block: 'nearest' });
      if (e.shiftKey) onPick([...new Set([...picked, ...range(next.id)])]);
      else anchor.current = next.id;
    };
    if (disabled) return;
    if (e.altKey && active && onSort && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      e.preventDefault();
      onSort(active, e.key === 'ArrowUp' ? -1 : 1);
    } else if (e.key === 'ArrowDown') go(at + 1);
    else if (e.key === 'ArrowUp') go(at < 0 ? 0 : at - 1);
    else if (e.key === 'Home') go(0);
    else if (e.key === 'End') go(ordered.length - 1);
    else if (e.key === ' ' && ordered[at] && !ordered[at].disabled) {
      e.preventDefault();
      toggle(ordered[at].id);
    } else if (e.key === 'Enter' && (picked.length || at >= 0)) {
      e.preventDefault();
      onMove(picked.length ? picked : [ordered[at]!.id]);
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      onPick(free.map((i) => i.id));
    } else if (e.key === 'Escape' && picked.length) {
      e.stopPropagation();
      onPick([]);
    }
  };
  return (
    <section
      aria-label={title}
      onDragOver={onDropIds && ((e) => { if (e.dataTransfer.types.includes(DND_TYPE)) { e.preventDefault(); setOver(true); } })}
      onDragLeave={onDropIds && (() => setOver(false))}
      onDrop={onDropIds && ((e) => { e.preventDefault(); setOver(false); try { onDropIds(JSON.parse(e.dataTransfer.getData(DND_TYPE)) as string[]); } catch { /* something else was dropped */ } })}
      className={cn('min-w-0 overflow-hidden rounded-card border bg-surface', over ? 'border-primary ring-2 ring-primary/30' : 'border-border', disabled && 'opacity-60')}
    >
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <h3 className="min-w-0 truncate text-sm font-semibold text-fg">{title}</h3>
        <Badge size="sm" tone="secondary">{limit !== undefined && Number.isFinite(limit) ? `${total} of ${limit}` : total}</Badge>
        <Button size="xs" variant="ghost" className="ms-auto" disabled={disabled || !free.length} onClick={() => onPick(allPicked ? [] : free.map((i) => i.id))}>{allPicked ? 'Clear' : 'Pick all'}</Button>
      </div>
      {onQuery && <div className="border-b border-border p-2"><Input size="sm" type="search" icon="search" placeholder="Search" aria-label={`Search ${title.toLowerCase()}`} value={query} disabled={disabled} onChange={(e) => onQuery(e.target.value)} /></div>}
      <div
        ref={list}
        role="listbox"
        aria-multiselectable="true"
        aria-label={`${title}. Space picks, Enter moves.`}
        aria-activedescendant={active && ordered.some((i) => i.id === active) ? optionId(active) : undefined}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={key}
        onFocus={() => !ordered.some((i) => i.id === active) && setActive(ordered[0]?.id)}
        style={{ height }}
        className="group/list overflow-y-auto p-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {!ordered.length && <p className="grid h-full place-items-center px-4 text-center text-sm text-fg-muted">{empty}</p>}
        {groups.map((g) => {
          const rows = grouped ? items.filter((i) => i.group === g) : items;
          return (
            <div key={g ?? ''} role={g ? 'group' : 'none'} aria-label={g}>
              {g && <p aria-hidden="true" className="px-2 pt-2 pb-1 text-xs font-semibold text-fg-muted">{g}</p>}
              {rows.map((item) => {
                const on = picked.includes(item.id);
                return (
                  <div
                    key={item.id}
                    id={optionId(item.id)}
                    role="option"
                    aria-selected={on}
                    aria-disabled={item.disabled || undefined}
                    draggable={!!onDropIds && !item.disabled && !disabled}
                    onDragStart={(e) => { e.dataTransfer.setData(DND_TYPE, JSON.stringify(on ? picked : [item.id])); e.dataTransfer.effectAllowed = 'move'; }}
                    onClick={(e) => click(item, e)}
                    onDoubleClick={() => !item.disabled && onMove([item.id])}
                    className={cn(
                      'flex cursor-pointer items-center gap-2.5 rounded-control px-2 text-sm select-none',
                      density === 'compact' ? 'py-1' : 'py-2',
                      on ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg hover:bg-surface-muted',
                      active === item.id && 'group-focus-visible/list:outline-2 group-focus-visible/list:-outline-offset-2 group-focus-visible/list:outline-ring',
                      item.disabled && 'cursor-not-allowed opacity-60',
                    )}
                  >
                    <span className={cn('grid size-4 shrink-0 place-items-center rounded border', on ? 'border-primary bg-primary text-on-primary' : 'border-border-strong')}>{item.disabled ? <Icon name="lock" size={10} /> : on && <Icon name="check" size={12} />}</span>
                    {item.icon && <Icon name={item.icon} size={17} className="shrink-0" />}
                    <span className="min-w-0 flex-1"><span className="block truncate">{item.label}</span>{item.description && density === 'comfortable' && <span className="block truncate text-xs opacity-80">{item.description}</span>}</span>
                    {item.badge && <Badge size="sm" tone="info">{item.badge}</Badge>}
                    {item.meta && <span className="shrink-0 text-xs tabular-nums">{item.meta}</span>}
                    {onSort && side === 'selected' && (
                      <span className="flex shrink-0" onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
                        {([-1, 1] as const).map((by) => <button key={by} type="button" tabIndex={-1} aria-label={`Move ${item.label} ${by < 0 ? 'up' : 'down'}`} disabled={disabled || (by < 0 ? ordered[0]?.id : ordered.at(-1)?.id) === item.id} onClick={() => onSort(item.id, by)} className="grid size-6 place-items-center rounded hover:bg-surface disabled:opacity-30"><Icon name={by < 0 ? 'chevron-up' : 'chevron-down'} size={14} /></button>)}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
