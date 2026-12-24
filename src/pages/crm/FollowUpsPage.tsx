import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { newId, useStore } from '@/utilities/store';
import { day, dayOffset, fmt, isoDate } from '../business/data';
import { followUps, KIND_ICON, REPS, type FollowUp, type FollowUpKind } from './data';

const blank = (): FollowUp => ({ id: newId('f'), kind: 'Call', subject: '', contact: '', company: '', due: isoDate(day(1)), time: '10:00', owner: REPS[0]!, done: false });
const clock = (t: string) => new Date(`2026-01-01T${t}`).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function FollowUpsPage() {
  const all = useStore(followUps);
  const toast = useToast();
  const dialogs = useDialogs();
  const [view, setView] = useState<'open' | 'done'>('open');
  const [owner, setOwner] = useState('');
  const [edit, setEdit] = useState<FollowUp | null>(null);
  const [tried, setTried] = useState(false);
  const list = all.filter((f) => f.done === (view === 'done') && (!owner || f.owner === owner)).sort((a, b) => (a.due + a.time).localeCompare(b.due + b.time));
  const groups =
    view === 'done'
      ? [{ title: 'Done', items: list }]
      : [
          { title: 'Late', items: list.filter((f) => dayOffset(f.due) < 0) },
          { title: 'Today', items: list.filter((f) => dayOffset(f.due) === 0) },
          { title: 'Tomorrow', items: list.filter((f) => dayOffset(f.due) === 1) },
          { title: 'Later', items: list.filter((f) => dayOffset(f.due) > 1) },
        ];
  const patch = (id: string, p: Partial<FollowUp>) => followUps.set((x) => x.map((f) => (f.id === id ? { ...f, ...p } : f)));
  const finish = async (f: FollowUp) => {
    const outcome = await dialogs.prompt({ title: 'Mark as done', message: f.subject, label: 'What happened?', placeholder: 'They will confirm on Monday', confirmLabel: 'Mark as done' });
    if (outcome === null) return;
    patch(f.id, { done: true, outcome: outcome.trim() || undefined });
    toast.success('Follow-up done');
  };
  const isNew = !!edit && !all.some((f) => f.id === edit.id);
  const save = () => {
    setTried(true);
    if (!edit?.subject.trim() || !edit.contact.trim()) return;
    followUps.set((x) => (isNew ? [...x, edit] : x.map((f) => (f.id === edit.id ? edit : f))));
    toast.success(isNew ? 'Follow-up added' : 'Follow-up saved');
    setEdit(null);
  };
  const set = (p: Partial<FollowUp>) => setEdit((f) => f && { ...f, ...p });
  const start = (f: FollowUp) => {
    setTried(false);
    setEdit(f);
  };

  return (
    <>
      <PageHeader title="Follow-ups" description="Calls, emails and visits you promised, sorted by when they are due." actions={<Button icon="plus" onClick={() => start(blank())}>Add follow-up</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SegmentedControl label="Show" value={view} onChange={setView} options={[{ value: 'open', label: `Open (${all.filter((f) => !f.done).length})` }, { value: 'done', label: 'Done' }]} />
        <Select aria-label="Owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="w-44">
          <option value="">Every owner</option>
          {REPS.map((n) => <option key={n}>{n}</option>)}
        </Select>
      </div>
      {!list.length && <Card><EmptyState icon="calendar-check" title={view === 'done' ? 'Nothing is done yet' : 'No open follow-ups'} description={view === 'done' ? 'Finished follow-ups are listed here.' : 'Add one so you do not forget a promise.'} /></Card>}
      <div className="grid gap-6">
        {groups.filter((g) => g.items.length).map((g) => (
          <section key={g.title} aria-labelledby={`g-${g.title}`}>
            <h2 id={`g-${g.title}`} className="mb-2 flex items-center gap-2 text-sm font-semibold text-fg">
              {g.title} <Badge size="sm" tone={g.title === 'Late' ? 'danger' : 'secondary'}>{g.items.length}</Badge>
            </h2>
            <ul className="divide-y divide-border rounded-card border border-border bg-surface">
              {g.items.map((f) => (
                <li key={f.id} className="flex items-center gap-3 p-3 sm:px-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-soft-fg"><Icon name={KIND_ICON[f.kind]} size={17} label={f.kind} /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-fg">{f.subject}</p>
                    <p className="text-sm text-fg-muted">{f.contact}{f.company && `, ${f.company}`} · {f.owner}</p>
                    {f.outcome && <p className="mt-1 text-sm text-fg">{f.outcome}</p>}
                  </div>
                  <p className="hidden text-end text-sm text-fg-muted tabular-nums sm:block">{fmt(day(dayOffset(f.due)))}<br />{clock(f.time)}</p>
                  {f.done ? <Button size="sm" variant="ghost" tone="secondary" onClick={() => patch(f.id, { done: false, outcome: undefined })}>Reopen</Button> : <Button size="sm" variant="outline" icon="check" onClick={() => void finish(f)}>Done</Button>}
                  <Dropdown
                    placement="bottom-end"
                    items={[
                      { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => start({ ...f }) },
                      { id: 'tomorrow', label: 'Move to tomorrow', icon: 'calendar', onSelect: () => patch(f.id, { due: isoDate(day(1)) }) },
                      { id: 'week', label: 'Move by one week', icon: 'calendar', onSelect: () => patch(f.id, { due: isoDate(day(Math.max(0, dayOffset(f.due)) + 7)) }) },
                      { type: 'divider', id: 'x' },
                      { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: () => followUps.set((x) => x.filter((y) => y.id !== f.id)) },
                    ]}
                    trigger={(p) => <button type="button" {...p} aria-label={`More for ${f.subject}`} className="grid size-8 shrink-0 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg"><Icon name="dots-vertical" size={16} /></button>}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={isNew ? 'Add follow-up' : 'Edit follow-up'} footer={<><Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button icon="check" onClick={save}>Save</Button></>}>
        {edit && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-4 sm:grid-cols-2">
            <Field label="What to do" required error={tried && !edit.subject.trim() ? 'Enter what to do.' : undefined} className="sm:col-span-2"><Input value={edit.subject} onChange={(e) => set({ subject: e.target.value })} /></Field>
            <Field label="Contact" required error={tried && !edit.contact.trim() ? 'Enter a name.' : undefined}><Input value={edit.contact} onChange={(e) => set({ contact: e.target.value })} /></Field>
            <Field label="Company"><Input value={edit.company} onChange={(e) => set({ company: e.target.value })} /></Field>
            <Field label="Kind"><Select value={edit.kind} onChange={(e) => set({ kind: e.target.value as FollowUpKind })}>{Object.keys(KIND_ICON).map((k) => <option key={k}>{k}</option>)}</Select></Field>
            <Field label="Owner"><Select value={edit.owner} onChange={(e) => set({ owner: e.target.value })}>{REPS.map((n) => <option key={n}>{n}</option>)}</Select></Field>
            <Field label="Date"><Input type="date" value={edit.due} onChange={(e) => e.target.value && set({ due: e.target.value })} /></Field>
            <Field label="Time"><Input type="time" value={edit.time} onChange={(e) => e.target.value && set({ time: e.target.value })} /></Field>
            <button type="submit" hidden />
          </form>
        )}
      </Modal>
    </>
  );
}
