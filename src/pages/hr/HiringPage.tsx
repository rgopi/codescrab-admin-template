import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Rating } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { KanbanBoard, type KanbanCard, type KanbanColumn } from '@/plugins/kanban/KanbanBoard';
import { newId, useStore } from '@/utilities/store';
import { DEPARTMENTS } from '../business/data';
import { EntityManager, ToneBadge } from '../ecommerce/shared';
import { candidates, JOBS, type Candidate, type HireStage } from './data';

const STAGES: (KanbanColumn & { id: HireStage })[] = [
  { id: 'applied', title: 'Applied', tone: 'info' }, { id: 'screening', title: 'Screening', tone: 'primary' }, { id: 'interview', title: 'Interview', tone: 'warning' },
  { id: 'offer', title: 'Offer', tone: 'secondary' }, { id: 'hired', title: 'Hired', tone: 'success' }, { id: 'rejected', title: 'Rejected', tone: 'danger' },
];

function Board() {
  const all = useStore(candidates);
  const jobs = useStore(JOBS);
  const toast = useToast();
  const [job, setJob] = useState('');
  const [edit, setEdit] = useState<Candidate | null>(null);
  const [tried, setTried] = useState(false);
  const byId = useMemo(() => new Map(all.map((c) => [c.id, c])), [all]);
  const shown = job ? all.filter((c) => c.job === job) : all;
  const isNew = !!edit && !byId.has(edit.id);
  const start = (c: Candidate) => { setTried(false); setEdit(c); };
  const save = () => {
    setTried(true);
    if (!edit?.name.trim()) return;
    candidates.set((x) => (isNew ? [edit, ...x] : x.map((c) => (c.id === edit.id ? edit : c))));
    toast.success(isNew ? 'Candidate added' : 'Candidate saved');
    setEdit(null);
  };
  const add = (stage: HireStage = 'applied', name = '') => start({ id: newId('cn'), name, job: job || jobs[0]?.title || '', stage, rating: 0, experience: 0, source: 'Website', email: '', notes: '' });
  const set = (p: Partial<Candidate>) => setEdit((c) => c && { ...c, ...p });
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <Select aria-label="Job" value={job} onChange={(e) => setJob(e.target.value)} className="w-56"><option value="">All jobs</option>{jobs.map((j) => <option key={j.id}>{j.title}</option>)}</Select>
        <Button icon="user-plus" className="ms-auto" onClick={() => add()}>Add candidate</Button>
      </div>
      <KanbanBoard
        columns={STAGES}
        columnWidth={256}
        cards={Object.fromEntries(STAGES.map((s) => [s.id, shown.filter((c) => c.stage === s.id).map((c): KanbanCard => ({ id: c.id, title: c.name }))]))}
        onChange={(next) => {
          const moved = STAGES.flatMap((s) => (next[s.id] ?? []).flatMap((k) => (byId.has(k.id) ? [{ ...byId.get(k.id)!, stage: s.id }] : [])));
          const ids = new Set(moved.map((c) => c.id));
          const hired = moved.find((c) => c.stage === 'hired' && byId.get(c.id)!.stage !== 'hired');
          if (hired) toast.success(`${hired.name} is hired`, hired.job);
          candidates.set([...moved, ...all.filter((c) => !ids.has(c.id))]);
        }}
        onCardClick={(k) => start(byId.get(k.id)!)}
        onAddCard={(stage, name) => add(stage as HireStage, name)}
        renderCard={(k) => {
          const c = byId.get(k.id);
          return c ? <><p className="text-sm font-medium text-fg">{c.name}</p><p className="text-xs text-fg-muted">{c.job}</p><p className="mt-2 flex items-center justify-between text-xs text-fg-muted">{c.experience} {c.experience === 1 ? 'year' : 'years'}{c.rating > 0 && <Rating value={c.rating} size={13} readOnly />}</p></> : null;
        }}
      />
      <Modal open={!!edit} onClose={() => setEdit(null)} title={isNew ? 'Add candidate' : 'Candidate'} size="lg" footer={<>{!isNew && <Button variant="ghost" tone="danger" className="me-auto" onClick={() => { candidates.set((x) => x.filter((c) => c.id !== edit?.id)); setEdit(null); }}>Remove</Button>}<Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        {edit && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={tried && !edit.name.trim() ? 'Enter a name.' : undefined}><Input value={edit.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Email"><Input type="email" value={edit.email} onChange={(e) => set({ email: e.target.value })} /></Field>
            <Field label="Job"><Select value={edit.job} onChange={(e) => set({ job: e.target.value })}>{jobs.map((j) => <option key={j.id}>{j.title}</option>)}</Select></Field>
            <Field label="Stage"><Select value={edit.stage} onChange={(e) => set({ stage: e.target.value as HireStage })}>{STAGES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</Select></Field>
            <Field label="Years of experience"><Input type="number" min={0} value={edit.experience} onChange={(e) => set({ experience: Math.max(0, Number(e.target.value) || 0) })} /></Field>
            <div><p className="mb-1.5 text-sm font-medium text-fg">Rating</p><Rating value={edit.rating} onChange={(rating) => set({ rating })} /></div>
            <Field label="Notes" className="sm:col-span-2"><Textarea rows={3} value={edit.notes} onChange={(e) => set({ notes: e.target.value })} /></Field>
            <button type="submit" hidden />
          </form>
        )}
      </Modal>
    </>
  );
}

function Jobs() {
  const all = useStore(candidates);
  return (
    <EntityManager
      embedded
      title="Open jobs"
      description="Jobs you hire for now."
      noun="job"
      icon="briefcase"
      store={JOBS}
      columns={[
        { key: 'title', header: 'Job', sortable: true, cell: (j) => <span className="font-medium text-fg">{j.title}</span> },
        { key: 'department', header: 'Department', filter: 'select' },
        { key: 'location', header: 'Location' },
        { key: 'type', header: 'Type' },
        { key: 'openings', header: 'Openings', align: 'end' },
        { key: 'candidates', header: 'Candidates', align: 'end', accessor: (j) => all.filter((c) => c.job === j.title).length },
        { key: 'status', header: 'Status', cell: (j) => <ToneBadge value={j.status} tones={{ Open: 'success', Paused: 'warning', Closed: 'secondary' }} /> },
      ]}
      fields={[
        { key: 'title', label: 'Job title', required: true },
        { key: 'department', label: 'Department', type: 'select', options: [...DEPARTMENTS] },
        { key: 'location', label: 'Location', required: true },
        { key: 'type', label: 'Type', type: 'select', options: ['Full-time', 'Contract', 'Intern'] },
        { key: 'openings', label: 'Openings', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: ['Open', 'Paused', 'Closed'] },
      ]}
      blank={{ title: '', department: DEPARTMENTS[0], location: 'Bengaluru', type: 'Full-time', openings: 1, status: 'Open' }}
    />
  );
}

export default function HiringPage() {
  return (
    <>
      <PageHeader title="Hiring" description="Move candidates from the first application to the first day." />
      <Tabs tabs={[{ id: 'board', label: 'Candidates', icon: 'users', content: <Board /> }, { id: 'jobs', label: 'Jobs', icon: 'briefcase', content: <Jobs /> }]} />
    </>
  );
}
