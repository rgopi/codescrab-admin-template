import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Avatar } from '@/components/data/Display';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { flattenOrg, pathTo, teamSize, type OrgNode } from './tree';

export interface OrgChartProps {
  root: OrgNode;
  onSelect?: (node: OrgNode) => void;
  selected?: string | null;
  /** Marks matching people and opens the branches they are in. */
  search?: string;
  /** Levels open at first. Default 3. */
  openLevels?: number;
  /** Scale of the chart, 0.5 to 1.5. */
  zoom?: number;
  className?: string;
}

/** Company structure as a tree. Drag the background to look around; branches fold and unfold. */
export function OrgChart({ root, onSelect, selected, search = '', openLevels = 3, zoom = 1, className }: OrgChartProps) {
  const [closed, setClosed] = useState<Set<string>>(() => {
    const deep = (n: OrgNode, level: number): string[] => [...(level >= openLevels ? [n.id] : []), ...(n.children ?? []).flatMap((c) => deep(c, level + 1))];
    return new Set(deep(root, 1));
  });
  const box = useRef<HTMLDivElement>(null);
  const pan = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const q = search.trim().toLowerCase();
  const matches = useMemo(() => new Set(q ? flattenOrg(root).filter((n) => `${n.name} ${n.title} ${n.department ?? ''}`.toLowerCase().includes(q)).map((n) => n.id) : []), [root, q]);
  const forced = useMemo(() => new Set([...matches].flatMap((id) => pathTo(root, id).slice(0, -1))), [matches, root]);

  // Start with the top person in the middle.
  useEffect(() => {
    const el = box.current;
    if (el) el.scrollLeft = ((el.scrollWidth - el.clientWidth) / 2) * (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
  }, []);
  // Bring the first match into view.
  useEffect(() => {
    const first = [...matches][0];
    if (first) box.current?.querySelector(`[data-person="${CSS.escape(first)}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [matches]);

  const down = (e: PointerEvent<HTMLDivElement>) => {
    // Touch scrolls by itself.
    if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
    pan.current = { x: e.clientX, y: e.clientY, left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const toggle = (id: string) =>
    setClosed((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const branch = (n: OrgNode, first: boolean, last: boolean, top: boolean) => {
    const kids = n.children ?? [];
    const open = kids.length > 0 && (!closed.has(n.id) || forced.has(n.id));
    return (
      <li key={n.id} className={cn('relative flex flex-col items-center px-2', !top && 'pt-6')}>
        {!top && (
          <>
            {/* Line across the brothers and sisters, then down to this person. */}
            {!(first && last) && <span aria-hidden="true" className={cn('absolute top-0 h-px bg-border-strong', first ? 'start-1/2 end-0' : last ? 'start-0 end-1/2' : 'inset-x-0')} />}
            <span aria-hidden="true" className="absolute start-1/2 top-0 h-6 w-px bg-border-strong" />
          </>
        )}
        <div className={cn('relative w-52 rounded-card border bg-surface text-start transition-colors', selected === n.id ? 'border-primary ring-1 ring-primary' : matches.has(n.id) ? 'border-warning ring-2 ring-warning/50' : 'border-border hover:border-border-strong', q && !matches.has(n.id) && 'opacity-50')}>
          <button type="button" data-person={n.id} aria-pressed={onSelect ? selected === n.id : undefined} onClick={() => onSelect?.(n)} className="flex w-full items-center gap-3 rounded-card p-3 text-start">
            <Avatar name={n.name} size="md" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-fg">{n.name}</span>
              <span className="block truncate text-xs text-fg-muted">{n.title}</span>
              {n.department && <span className="mt-0.5 block truncate text-xs text-fg-subtle">{n.department}</span>}
            </span>
          </button>
          {kids.length > 0 && (
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${open ? 'Fold' : 'Unfold'} the team of ${n.name}, ${teamSize(n)} people`}
              onClick={() => toggle(n.id)}
              className="absolute start-1/2 -bottom-3 z-10 flex h-6 -translate-x-1/2 items-center gap-0.5 rounded-full border border-border-strong bg-surface-raised px-2 text-xs font-medium text-fg-muted hover:text-fg rtl:translate-x-1/2"
            >
              {teamSize(n)}
              <Icon name="chevron-down" size={13} className={cn('transition-transform', open && 'rotate-180')} />
            </button>
          )}
        </div>
        {open && (
          <>
            <span aria-hidden="true" className="h-6 w-px bg-border-strong" />
            <ul className="flex">{kids.map((c, i) => branch(c, i === 0, i === kids.length - 1, false))}</ul>
          </>
        )}
      </li>
    );
  };

  return (
    <div
      ref={box}
      tabIndex={0}
      role="region"
      aria-label="Organization chart"
      onPointerDown={down}
      onPointerMove={(e) => {
        if (!pan.current) return;
        e.currentTarget.scrollLeft = pan.current.left - (e.clientX - pan.current.x);
        e.currentTarget.scrollTop = pan.current.top - (e.clientY - pan.current.y);
      }}
      onPointerUp={() => (pan.current = null)}
      onPointerCancel={() => (pan.current = null)}
      className={cn('cursor-grab overflow-auto rounded-card border border-border bg-surface-muted p-6 active:cursor-grabbing', className)}
    >
      <ul className="mx-auto flex w-max justify-center pb-4" style={{ zoom }}>
        {branch(root, true, true, true)}
      </ul>
    </div>
  );
}
