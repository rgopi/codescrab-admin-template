import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { seatsOf, typeOf, type SeatPlan, type SeatType } from './seats';

/** Seat colours follow the active theme. */
const TONE: Record<SeatType['tone'], string> = {
  1: 'border-info bg-info-soft text-info-soft-fg',
  2: 'border-warning bg-warning-soft text-warning-soft-fg',
  3: 'border-danger bg-danger-soft text-danger-soft-fg',
  4: 'border-success bg-success-soft text-success-soft-fg',
  5: 'border-dashed border-border-strong bg-surface-muted text-fg-muted',
};
export interface SeatMapProps {
  plan: SeatPlan;
  /** Accessible name, such as "Seats in Hall 1". */
  label: string;
  /** `book` chooses seats, `edit` reports every place including aisles. */
  mode?: 'book' | 'edit';
  selected?: string[];
  /** Seats that somebody else has. */
  taken?: string[];
  onToggle?: (id: string) => void;
  /** Edit mode: called for the pressed place, and for each place while dragging. */
  onPaint?: (row: number, column: number) => void;
  /** Edit mode: called once when a press or drag starts. */
  onPaintStart?: () => void;
  /** Seats with a problem, marked in red. */
  marked?: string[];
  /** Writes a price. */
  format?: (price: number) => string;
  legend?: boolean;
  className?: string;
}

/** Seat plan for choosing or editing seats. Arrow keys move, Space or Enter chooses. */
export function SeatMap({ plan, label, mode = 'book', selected = [], taken = [], onToggle, onPaint, onPaintStart, marked = [], format = String, legend = true, className }: SeatMapProps) {
  const root = useRef<HTMLDivElement>(null);
  const painting = useRef<string | null>(null);
  const [focus, setFocus] = useState<[number, number] | null>(null);
  const edit = mode === 'edit';
  const takenSet = useMemo(() => new Set(taken), [taken]);
  const chosen = useMemo(() => new Set(selected), [selected]);
  const columns = plan.rows[0]?.cells.length ?? 0;
  const usable = (r: number, c: number) => plan.rows[r]?.cells[c] !== undefined && (edit || !!plan.rows[r]!.cells[c]);
  const first = useMemo((): [number, number] => {
    for (let r = 0; r < plan.rows.length; r++) for (let c = 0; c < columns; c++) if (edit || plan.rows[r]!.cells[c]) return [r, c];
    return [0, 0];
  }, [plan, columns, edit]);
  const stop = focus && usable(...focus) ? focus : first;

  const onKeyDown = (e: KeyboardEvent, r: number, c: number) => {
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, rtl ? 1 : -1], ArrowRight: [0, rtl ? -1 : 1] }[e.key];
    let next: [number, number] | null = null;
    if (step) {
      let [y, x] = [r + step[0]!, c + step[1]!];
      while (y >= 0 && y < plan.rows.length && x >= 0 && x < columns && !usable(y, x)) { y += step[0]!; x += step[1]!; }
      if (usable(y, x)) next = [y, x];
    } else if (e.key === 'Home' || e.key === 'End') {
      const list = Array.from({ length: columns }, (_, x) => x).filter((x) => usable(r, x));
      next = [r, (e.key === 'Home' ? list[0] : list.at(-1)) ?? c];
    } else return;
    e.preventDefault();
    if (!next) return;
    setFocus(next);
    root.current?.querySelector<HTMLElement>(`[data-place="${next[0]}-${next[1]}"]`)?.focus();
  };
  /** Pointer capture would send every move to the first seat, so look up the one below the pointer. */
  const drag = (x: number, y: number) => {
    const place = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-place]');
    if (!place || !root.current?.contains(place) || painting.current === place.dataset.place) return;
    painting.current = place.dataset.place!;
    const [r, c] = painting.current.split('-').map(Number);
    onPaint?.(r!, c!);
  };

  const used = plan.types.filter((t) => seatsOf(plan).some((s) => s.type === t.id));
  const swatch = 'grid size-5 shrink-0 place-items-center rounded-t-md rounded-b-sm border';
  return (
    <div className={cn('min-w-0', className)}>
      <div className="overflow-x-auto pb-2">
        <div ref={root} role="group" aria-label={label} className="mx-auto w-max px-2 py-1" onPointerMove={(e) => painting.current && drag(e.clientX, e.clientY)} onPointerUp={() => (painting.current = null)} onPointerLeave={() => (painting.current = null)} onPointerCancel={() => (painting.current = null)}>
          {plan.front === 'screen' ? (
            <div className="mb-7 text-center text-xs text-fg-muted"><div aria-hidden="true" className="mx-auto mb-1.5 h-2 w-4/5 rounded-[50%] bg-primary opacity-60" />Screen</div>
          ) : (
            <div className="mb-3 flex items-center justify-end gap-1.5 border-b border-border pb-2 text-xs text-fg-muted"><Icon name="user" size={15} />Driver</div>
          )}
          {plan.rows.map((row, r) => (
            <div key={r} role="group" aria-label={`Row ${row.label}`} className="flex items-center gap-1.5 py-[3px]">
              <span aria-hidden="true" className="w-6 text-center text-xs font-medium text-fg-muted">{row.label}</span>
              {row.cells.map((cell, c) => {
                if (!cell && !edit) return <span key={c} aria-hidden="true" className="size-8" />;
                const type = typeOf(plan, cell);
                const busy = !!cell && takenSet.has(cell.id);
                const blocked = type?.kind === 'blocked';
                const on = !!cell && chosen.has(cell.id);
                const off = !edit && (busy || blocked);
                const name = cell ? `${cell.id || 'No number'}, ${type?.label ?? 'unknown'}${edit || off ? '' : `, ${format(type?.price ?? 0)}`}${busy ? ', taken' : !edit && blocked ? ', not available' : ''}` : `Aisle, row ${row.label}, place ${c + 1}`;
                return (
                  <button
                    key={c}
                    type="button"
                    data-place={`${r}-${c}`}
                    tabIndex={stop[0] === r && stop[1] === c ? 0 : -1}
                    aria-label={name}
                    title={name}
                    aria-pressed={edit ? undefined : on}
                    aria-disabled={off || undefined}
                    onFocus={() => setFocus([r, c])}
                    onKeyDown={(e) => onKeyDown(e, r, c)}
                    onPointerDown={(e) => {
                      if (!edit || e.button) return;
                      if (e.pointerType !== 'touch') { onPaintStart?.(); painting.current = `${r}-${c}`; onPaint?.(r, c); }
                    }}
                    onClick={(e) => {
                      if (!edit) { if (!off && cell) onToggle?.(cell.id); return; }
                      // Mouse presses were handled above. Touch and the keyboard arrive here, so a finger can still scroll.
                      const kind = (e.nativeEvent as unknown as PointerEvent).pointerType;
                      if (e.detail === 0 || kind === 'touch') { onPaintStart?.(); onPaint?.(r, c); }
                    }}
                    className={cn(
                      'grid size-8 shrink-0 place-items-center rounded-t-lg rounded-b-sm border text-[11px] font-medium tabular-nums select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      !cell ? 'border-dotted border-border text-fg-subtle' : on ? 'border-primary bg-primary text-on-primary' : busy ? 'border-border bg-border text-fg-muted' : TONE[type?.tone ?? 1],
                      off ? 'cursor-not-allowed' : 'cursor-pointer',
                      cell && marked.includes(cell.id) && 'ring-2 ring-danger ring-offset-1 ring-offset-surface',
                    )}
                  >
                    {!cell ? '' : on && !edit ? <Icon name="check" size={16} /> : busy || blocked ? <Icon name="close" size={13} /> : type?.kind === 'accessible' ? <Icon name="accessibility" size={16} /> : cell.id.slice(row.label.length).replace('-', '') || '?'}
                  </button>
                );
              })}
              <span aria-hidden="true" className="w-6 text-center text-xs font-medium text-fg-muted">{row.label}</span>
            </div>
          ))}
        </div>
      </div>
      {legend && (
        <ul aria-label="Meaning of the colours" className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-fg-muted">
          {used.map((t) => <li key={t.id} className="flex items-center gap-2"><span aria-hidden="true" className={cn(swatch, TONE[t.tone])}>{t.kind === 'accessible' ? <Icon name="accessibility" size={12} /> : t.kind === 'blocked' && <Icon name="close" size={11} />}</span>{t.label}{t.kind !== 'blocked' && ` ${format(t.price)}`}</li>)}
          {!edit && <><li className="flex items-center gap-2"><span aria-hidden="true" className={cn(swatch, 'border-primary bg-primary text-on-primary')}><Icon name="check" size={12} /></span>Your choice</li><li className="flex items-center gap-2"><span aria-hidden="true" className={cn(swatch, 'border-border bg-border')}><Icon name="close" size={11} /></span>Taken</li></>}
        </ul>
      )}
    </div>
  );
}
