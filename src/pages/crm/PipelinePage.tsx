import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { KanbanBoard, type KanbanCard } from '@/plugins/kanban/KanbanBoard';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { newId, useStore } from '@/utilities/store';
import { day, dayOffset, dueLabel, isoDate } from '../business/data';
import { inr, inrShort, num, pct } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { deals, LOST_REASONS, REPS, stageById, STAGES, type Deal, type Stage } from './data';

const blank = (stage: Stage = 'new', title = ''): Deal => ({ id: newId('d'), title, company: '', contact: '', value: 0, stage, owner: REPS[0]!, close: isoDate(day(30)) });

export default function PipelinePage() {
  const all = useStore(deals);
  const toast = useToast();
  const dialogs = useDialogs();
  const [owner, setOwner] = useState('');
  const [edit, setEdit] = useState<Deal | null>(null);
  const [tried, setTried] = useState(false);
  const shown = owner ? all.filter((d) => d.owner === owner) : all;
  const byId = useMemo(() => new Map(all.map((d) => [d.id, d])), [all]);
  const cards = Object.fromEntries(STAGES.map((s) => [s.id, shown.filter((d) => d.stage === s.id).map((d): KanbanCard => ({ id: d.id, title: d.title }))]));
  const sum = (list: Deal[]) => list.reduce((n, d) => n + d.value, 0);
  const open = shown.filter((d) => d.stage !== 'won' && d.stage !== 'lost');
  const won = shown.filter((d) => d.stage === 'won');
  const lost = shown.filter((d) => d.stage === 'lost');

  const start = (d: Deal) => {
    setTried(false);
    setEdit(d);
  };
  const onBoard = (next: Record<string, KanbanCard[]>) => {
    const moved: Deal[] = STAGES.flatMap((s) => (next[s.id] ?? []).flatMap((c) => (byId.has(c.id) ? [{ ...byId.get(c.id)!, stage: s.id }] : [])));
    const inBoard = new Set(moved.map((d) => d.id));
    for (const d of moved) {
      const before = byId.get(d.id)!.stage;
      if (before === d.stage) continue;
      if (d.stage === 'won') toast.success('Deal won', `${d.title}, ${inr(d.value)}`);
      // The reason is asked for when the deal is opened next; dragging stays quick.
      if (d.stage === 'lost') start({ ...d, lostReason: d.lostReason ?? LOST_REASONS[0] });
    }
    deals.set([...moved, ...all.filter((d) => !inBoard.has(d.id))]);
  };
  const isNew = !!edit && !byId.has(edit.id);
  const errors = edit ? { title: edit.title.trim() ? '' : 'Enter a title.', company: edit.company.trim() ? '' : 'Enter the company.', value: edit.value > 0 ? '' : 'Enter an amount above 0.' } : { title: '', company: '', value: '' };
  const save = () => {
    setTried(true);
    if (!edit || errors.title || errors.company || errors.value) return;
    deals.set(isNew ? [edit, ...all] : all.map((d) => (d.id === edit.id ? edit : d)));
    toast.success(isNew ? 'Deal added' : 'Deal saved');
    setEdit(null);
  };
  const set = (patch: Partial<Deal>) => setEdit((d) => d && { ...d, ...patch });

  return (
    <>
      <PageHeader
        title="Deal pipeline"
        description="Drag a deal to its next stage, or open it to change the details."
        actions={
          <>
            <Select aria-label="Owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-44">
              <option value="">Every owner</option>
              {REPS.map((n) => <option key={n}>{n}</option>)}
            </Select>
            <Button icon="plus" onClick={() => start(blank())}>Add deal</Button>
          </>
        }
      />
      <div className={statGrid}>
        <StatCard label="Open deals" value={inrShort(sum(open))} changeLabel={`${num(open.length)} deals`} icon="briefcase" />
        <StatCard label="Forecast" value={inrShort(open.reduce((n, d) => n + (d.value * stageById(d.stage).chance) / 100, 0))} changeLabel="Weighted by stage" icon="target" tone="info" />
        <StatCard label="Won" value={inrShort(sum(won))} changeLabel={`${num(won.length)} deals`} icon="trophy" tone="success" />
        <StatCard label="Win rate" value={won.length + lost.length ? pct((won.length / (won.length + lost.length)) * 100, 0) : '—'} changeLabel="Of closed deals" icon="percent" tone="warning" />
      </div>
      <KanbanBoard
        columns={STAGES.map((s) => ({ id: s.id, title: s.title, tone: s.tone }))}
        cards={cards}
        onChange={onBoard}
        onCardClick={(c) => start(byId.get(c.id)!)}
        onAddCard={(stage, title) => start(blank(stage as Stage, title))}
        columnWidth={272}
        renderCard={(c) => {
          const d = byId.get(c.id);
          if (!d) return null;
          const n = dayOffset(d.close);
          const closed = d.stage === 'won' || d.stage === 'lost';
          return (
            <>
              <p className="text-sm font-medium text-fg">{d.title}</p>
              <p className="truncate text-xs text-fg-muted">{d.company}</p>
              <p className="mt-2 font-semibold text-fg tabular-nums">{inr(d.value)}</p>
              <div className="mt-2 flex items-center justify-between text-xs">
                <span className={!closed && n < 0 ? 'text-danger-soft-fg' : 'text-fg-muted'}>{d.stage === 'lost' ? d.lostReason : closed ? 'Closed' : `Closing: ${dueLabel(n).toLowerCase()}`}</span>
                <Avatar name={d.owner} size="xs" />
              </div>
            </>
          );
        }}
      />
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={isNew ? 'Add deal' : 'Edit deal'}
        size="lg"
        footer={
          <>
            {!isNew && (
              <Button
                variant="ghost"
                tone="danger"
                className="me-auto"
                onClick={async () => {
                  if (!edit || !(await dialogs.confirm({ title: 'Delete this deal?', message: 'This cannot be undone.', confirmLabel: 'Delete' }))) return;
                  deals.set(all.filter((d) => d.id !== edit.id));
                  setEdit(null);
                }}
              >
                Delete
              </Button>
            )}
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button icon="check" onClick={save}>{isNew ? 'Add deal' : 'Save'}</Button>
          </>
        }
      >
        {edit && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required error={tried ? errors.title : undefined} className="sm:col-span-2"><Input value={edit.title} onChange={(e) => set({ title: e.target.value })} invalid={tried && !!errors.title} /></Field>
            <Field label="Company" required error={tried ? errors.company : undefined}><Input value={edit.company} onChange={(e) => set({ company: e.target.value })} invalid={tried && !!errors.company} /></Field>
            <Field label="Contact"><Input value={edit.contact} onChange={(e) => set({ contact: e.target.value })} /></Field>
            <Field label="Value in rupees" required error={tried ? errors.value : undefined}><Input type="number" min={0} value={edit.value || ''} onChange={(e) => set({ value: Number(e.target.value) })} invalid={tried && !!errors.value} /></Field>
            <Field label="Expected closing date"><Input type="date" value={edit.close} onChange={(e) => e.target.value && set({ close: e.target.value })} /></Field>
            <Field label="Stage"><Select value={edit.stage} onChange={(e) => set({ stage: e.target.value as Stage })}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</Select></Field>
            <Field label="Owner"><Select value={edit.owner} onChange={(e) => set({ owner: e.target.value })}>{REPS.map((n) => <option key={n}>{n}</option>)}</Select></Field>
            {edit.stage === 'lost' && <Field label="Why was it lost?" className="sm:col-span-2"><Select value={edit.lostReason ?? LOST_REASONS[0]} onChange={(e) => set({ lostReason: e.target.value })}>{LOST_REASONS.map((n) => <option key={n}>{n}</option>)}</Select></Field>}
            <button type="submit" hidden />
          </form>
        )}
      </Modal>
    </>
  );
}
