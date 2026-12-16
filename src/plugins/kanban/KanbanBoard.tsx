import { useState, type ReactNode } from 'react';
import { AvatarGroup } from '@/components/data/Display';
import { Icon } from '@/icons/Icon';
import { moveItem, useDnd } from '@/plugins/dragdrop/useDnd';
import { cn } from '@/utilities/cn';
import { bgTone, softStatic, type StatusTone, type Tone } from '@/utilities/tones';

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  labels?: { text: string; tone: Tone }[];
  assignees?: string[];
  due?: Date;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  comments?: number;
  attachments?: number;
  /** Checklist progress, e.g. [3, 5]. */
  checklist?: [number, number];
}

export interface KanbanColumn {
  id: string;
  title: string;
  tone?: StatusTone;
  /** Work-in-progress limit; the column refuses cards beyond it. */
  limit?: number;
}

export interface KanbanBoardProps {
  columns: KanbanColumn[];
  cards: Record<string, KanbanCard[]>;
  onChange: (cards: Record<string, KanbanCard[]>) => void;
  onCardClick?: (card: KanbanCard, column: KanbanColumn) => void;
  /** Shows "Add card" in each column. */
  onAddCard?: (columnId: string, title: string) => void;
  /** Replace the card body. */
  renderCard?: (card: KanbanCard) => ReactNode;
  /** Column width in px. Default 288. */
  columnWidth?: number;
  className?: string;
}

const PRIORITY: Record<NonNullable<KanbanCard['priority']>, { tone: Tone; label: string }> = {
  low: { tone: 'secondary', label: 'Low' },
  medium: { tone: 'info', label: 'Medium' },
  high: { tone: 'warning', label: 'High' },
  urgent: { tone: 'danger', label: 'Urgent' },
};

function CardBody({ card }: { card: KanbanCard }) {
  const overdue = card.due && card.due.getTime() < new Date().setHours(0, 0, 0, 0);
  return (
    <>
      {card.labels && card.labels.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1">
          {card.labels.map((l) => (
            <span key={l.text} className={cn('rounded px-1.5 py-0.5 text-[11px] font-medium', softStatic[l.tone])}>
              {l.text}
            </span>
          ))}
        </div>
      )}
      <p className="text-sm font-medium text-fg">{card.title}</p>
      {card.description && <p className="mt-1 line-clamp-2 text-xs text-fg-muted">{card.description}</p>}
      {card.checklist && (
        <div className="mt-2.5">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div className={cn('h-full rounded-full', card.checklist[0] === card.checklist[1] ? 'bg-success' : 'bg-primary')} style={{ width: `${(card.checklist[0] / Math.max(1, card.checklist[1])) * 100}%` }} />
          </div>
        </div>
      )}
      <div className="mt-3 flex items-center gap-3 text-xs text-fg-muted">
        {card.priority && (
          <span className="inline-flex items-center gap-1">
            <span className={cn('size-2 rounded-full', bgTone[PRIORITY[card.priority].tone])} />
            {PRIORITY[card.priority].label}
          </span>
        )}
        {card.due && (
          <span className={cn('inline-flex items-center gap-1', overdue && 'font-medium text-danger')}>
            <Icon name="calendar" size={13} />
            {card.due.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
          </span>
        )}
        {card.checklist && (
          <span className="inline-flex items-center gap-1">
            <Icon name="check-square" size={13} />
            {card.checklist[0]}/{card.checklist[1]}
          </span>
        )}
        {!!card.comments && (
          <span className="inline-flex items-center gap-1">
            <Icon name="comment" size={13} />
            {card.comments}
          </span>
        )}
        {!!card.attachments && (
          <span className="inline-flex items-center gap-1">
            <Icon name="paperclip" size={13} />
            {card.attachments}
          </span>
        )}
        {card.assignees && card.assignees.length > 0 && (
          <span className="ms-auto">
            <AvatarGroup people={card.assignees.map((name) => ({ name }))} size="xs" max={3} />
          </span>
        )}
      </div>
    </>
  );
}

/** Kanban board: drag cards between columns (mouse, touch and keyboard), WIP limits, inline add, labels, due dates, priority and assignees. */
export function KanbanBoard({ columns, cards, onChange, onCardClick, onAddCard, renderCard, columnWidth = 288, className }: KanbanBoardProps) {
  const [adding, setAdding] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const titleOf = (id: string) => Object.values(cards).flat().find((c) => c.id === id)?.title ?? 'card';
  const dnd = useDnd({
    onMove: (from, to) => onChange(moveItem(cards, from, to)),
    containers: columns.map((c) => c.id),
    sizes: Object.fromEntries(columns.map((c) => [c.id, cards[c.id]?.length ?? 0])),
    itemLabel: titleOf,
    containerLabel: (id) => columns.find((c) => c.id === id)?.title ?? id,
    canDrop: (_, to) => {
      const col = columns.find((c) => c.id === to.container);
      const s = dnd.state;
      const moving = s && s.from.container !== to.container ? 1 : 0;
      return !col?.limit || (cards[to.container]?.length ?? 0) + moving <= col.limit;
    },
  });
  const shown = dnd.arrange(cards, (c) => c.id);

  const submit = (colId: string) => {
    if (draft.trim()) onAddCard?.(colId, draft.trim());
    setDraft('');
    setAdding(null);
  };

  return (
    <div className={cn('flex gap-4 overflow-x-auto pb-3', className)}>
      <dnd.Announcer />
      {columns.map((col) => {
        const list = shown[col.id] ?? [];
        const count = cards[col.id]?.length ?? 0;
        const full = col.limit !== undefined && count >= col.limit;
        return (
          <section key={col.id} aria-label={`${col.title}, ${count} cards`} className="flex shrink-0 flex-col rounded-card bg-surface-muted/70" style={{ width: columnWidth }}>
            <header className="flex items-center gap-2 px-3 pt-3 pb-2">
              {col.tone && <span className={cn('size-2.5 rounded-full', bgTone[col.tone])} />}
              <h3 className="text-sm font-semibold text-fg">{col.title}</h3>
              <span className={cn('rounded-full px-2 text-xs font-medium', full ? softStatic.danger : 'bg-surface text-fg-muted')}>
                {count}
                {col.limit !== undefined && ` / ${col.limit}`}
              </span>
            </header>
            <div
              {...dnd.container(col.id)}
              role="list"
              className="flex min-h-24 flex-1 flex-col gap-2 rounded-b-card px-2 pb-2 transition-colors data-[dnd-over=true]:bg-primary/5"
            >
              {list.map((card, index) => {
                const props = dnd.item(card.id, { container: col.id, index: cards[col.id]?.findIndex((c) => c.id === card.id) ?? index });
                return (
                  <div
                    key={card.id}
                    {...props}
                    aria-label={card.title}
                    onClick={() => !dnd.state && onCardClick?.(card, col)}
                    className={cn(
                      'group cursor-grab rounded-control border border-border bg-surface p-3 text-start shadow-xs outline-none transition-shadow hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/40 active:cursor-grabbing',
                      props['data-dragging'] && 'border-dashed border-primary bg-primary-soft/40 opacity-60 shadow-none',
                    )}
                  >
                    {renderCard ? renderCard(card) : <CardBody card={card} />}
                  </div>
                );
              })}
              {list.length === 0 && <p className="grid flex-1 place-items-center rounded-control border border-dashed border-border-strong py-6 text-xs text-fg-subtle">Drop cards here</p>}
            </div>
            {onAddCard &&
              (adding === col.id ? (
                <form
                  className="space-y-2 px-2 pb-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    submit(col.id);
                  }}
                >
                  <textarea
                    autoFocus
                    rows={2}
                    value={draft}
                    aria-label={`New card title in ${col.title}`}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        submit(col.id);
                      }
                      if (e.key === 'Escape') setAdding(null);
                    }}
                    className="w-full resize-none rounded-control border border-border-strong bg-surface p-2 text-sm text-fg outline-none focus:border-primary"
                    placeholder="Card title"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="h-8 rounded-control bg-primary px-3 text-xs font-medium text-on-primary hover:bg-primary-hover">
                      Add card
                    </button>
                    <button type="button" onClick={() => setAdding(null)} className="h-8 rounded-control px-3 text-xs font-medium text-fg-muted hover:bg-surface hover:text-fg">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  disabled={full}
                  onClick={() => {
                    setAdding(col.id);
                    setDraft('');
                  }}
                  className="m-2 mt-0 flex items-center gap-1.5 rounded-control px-2 py-1.5 text-sm text-fg-muted hover:bg-surface hover:text-fg disabled:opacity-50"
                >
                  <Icon name="plus" size={16} /> {full ? 'Limit reached' : 'Add card'}
                </button>
              ))}
          </section>
        );
      })}
    </div>
  );
}
