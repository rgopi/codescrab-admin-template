import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, useBlocker, useParams } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { emptyFilter } from '@/plugins/filters/filter';
import { FilterBuilder } from '@/plugins/filters/FilterBuilder';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { softStatic } from '@/utilities/tones';
import { branches, branchLabel, countSteps, findStep, insertStep, moveStep, newStep, removeStep, STATUS_TONE, STEP_KINDS, trace, updateStep, validateWorkflow, workflows, type ListKey, type Step, type StepType, type Workflow } from './data';

export default function WorkflowEditorPage() {
  const { id = '' } = useParams();
  const saved = useStore(workflows).find((w) => w.id === id);
  if (!saved)
    return <EmptyState heading="h1" icon="workflow" title="This workflow does not exist" description="It may have been deleted." actions={<Link to="/workflows" className={buttonClass()}>All workflows</Link>} />;
  return <Editor key={id} saved={saved} />;
}

function Editor({ saved }: { saved: Workflow }) {
  const dialogs = useDialogs();
  const toast = useToast();
  const [draft, setDraft] = useState(saved);
  const [selected, setSelected] = useState<string | null>(saved.steps[0]?.id ?? null);
  const [testing, setTesting] = useState(false);
  const dirty = draft !== saved;
  const issues = useMemo(() => validateWorkflow(draft), [draft]);
  const step = selected ? findStep(draft.steps, selected) : undefined;
  const steps = (next: Step[]) => setDraft((d) => ({ ...d, steps: next }));

  /** The first step sits in the middle, so start there on small screens. */
  const centre = useCallback((el: HTMLDivElement | null) => {
    if (el) el.scrollLeft = ((el.scrollWidth - el.clientWidth) / 2) * (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
  }, []);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    void dialogs.confirm({ title: 'Leave without saving?', message: 'Your last changes to this workflow are lost.', confirmLabel: 'Leave', cancelLabel: 'Stay', tone: 'warning' }).then((yes) => (yes ? blocker.proceed() : blocker.reset()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocker.state]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const save = (status = draft.status) => {
    if (status === 'Active' && issues.length) {
      if (status !== draft.status) return toast.warning('Not ready yet', 'Fix the problems in the list first.');
      status = 'Draft';
      toast.warning('Saved as a draft', 'An active workflow cannot have problems.');
    } else toast.success(status === draft.status ? 'Workflow saved' : status === 'Active' ? 'Workflow is active' : 'Workflow is paused', 'It is kept in this browser.');
    const next = { ...draft, status, updated: new Date().toISOString() };
    workflows.set((l) => l.map((w) => (w.id === next.id ? next : w)));
    setDraft(next);
  };
  const add = (key: ListKey, index: number, type: StepType) => {
    const made = newStep(type);
    steps(insertStep(draft.steps, key, index, made));
    setSelected(made.id);
  };
  const remove = async (s: Step) => {
    const below = countSteps([s]) - 1;
    if (below && !(await dialogs.confirm({ title: `Remove "${s.name}"?`, message: `The ${below} ${below === 1 ? 'step' : 'steps'} in its paths are removed too.`, confirmLabel: 'Remove' }))) return;
    steps(removeStep(draft.steps, s.id));
    setSelected(null);
  };

  const adder = (key: ListKey, index: number) => (
    <div className="flex flex-col items-center" aria-label={undefined}>
      <span aria-hidden="true" className="h-3 w-0.5 bg-border-strong" />
      <Dropdown
        placement="bottom"
        trigger={(p) => <button {...p} ref={p.ref} type="button" aria-label="Add a step here" title="Add a step here" className="grid size-7 place-items-center rounded-full border border-border-strong bg-surface text-fg-muted hover:border-primary hover:text-link"><Icon name="plus" size={15} /></button>}
        items={(Object.keys(STEP_KINDS) as StepType[]).filter((t) => t !== 'trigger').map((t) => ({ id: t, label: STEP_KINDS[t].label, icon: STEP_KINDS[t].icon, onSelect: () => add(key, index, t) }))}
      />
      <span aria-hidden="true" className="h-3 w-0.5 bg-border-strong" />
    </div>
  );
  const list = (items: Step[], key: ListKey): ReactNode => (
    <ol className="grid justify-items-center">
      {!items.length && <li>{adder(key, 0)}</li>}
      {items.map((s, i) => {
        const kind = STEP_KINDS[s.type];
        const bad = issues.some((x) => x.step === s.id);
        const last = i === items.length - 1;
        return (
          <li key={s.id} className="grid w-full justify-items-center">
            {i === 0 && key !== 'root' && <span aria-hidden="true" className="h-3 w-0.5 bg-border-strong" />}
            <div className={cn('flex w-64 max-w-full items-center rounded-card border-2 bg-surface shadow-card', selected === s.id ? 'border-primary ring-4 ring-primary/20' : bad ? 'border-warning' : 'border-border')}>
              <button type="button" aria-pressed={selected === s.id} onClick={() => setSelected(s.id)} className="flex min-w-0 flex-1 items-center gap-3 p-3 text-start">
                <span className={cn('grid size-9 shrink-0 place-items-center rounded-control', softStatic[kind.tone])}><Icon name={kind.icon} size={18} /></span>
                <span className="min-w-0"><span className="block truncate text-sm font-semibold text-fg">{s.name || 'No name'}</span><span className="block truncate text-xs text-fg-muted">{bad ? 'Needs attention' : kind.label}</span></span>
              </button>
              {s.type !== 'trigger' && (
                <span className="grid pe-2">
                  {([-1, 1] as const).map((by) => <button key={by} type="button" aria-label={`Move ${s.name} ${by < 0 ? 'up' : 'down'}`} disabled={by < 0 ? i <= (key === 'root' ? 1 : 0) : last} onClick={() => steps(moveStep(draft.steps, key, i, by))} className="grid size-6 place-items-center rounded text-fg-muted hover:bg-surface-muted hover:text-fg disabled:opacity-30"><Icon name={by < 0 ? 'chevron-up' : 'chevron-down'} size={15} /></button>)}
                </span>
              )}
            </div>
            {branches(s) && (
              <>
                <span aria-hidden="true" className="h-4 w-0.5 bg-border-strong" />
                <div className="grid w-max min-w-full grid-cols-[auto_auto] justify-center gap-3 rounded-card border border-dashed border-border-strong p-3">
                  {(['yes', 'no'] as const).map((side) => (
                    <section key={side} aria-label={`${s.name}: ${branchLabel(s, side)}`} className="min-w-40">
                      <p className="text-center"><Badge tone={side === 'yes' ? 'success' : 'danger'} size="sm">{branchLabel(s, side)}</Badge></p>
                      {list(s[side] ?? [], `${s.id}:${side}`)}
                    </section>
                  ))}
                </div>
              </>
            )}
            {s.type !== 'end' || !last ? adder(key, i + 1) : null}
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      <PageHeader
        title={draft.name || 'Untitled workflow'}
        description={<span className="inline-flex flex-wrap items-center gap-2"><Badge tone={STATUS_TONE[draft.status]} dot>{draft.status}</Badge>{dirty ? 'You have changes that are not saved.' : 'Everything is saved.'}</span>}
        breadcrumbs={[{ label: 'Workflow studio', to: '/workflows' }, { label: draft.name || 'Untitled workflow' }]}
        actions={
          <>
            <Button variant="outline" icon="play" onClick={() => setTesting(true)}>Preview</Button>
            {draft.status === 'Active' ? <Button variant="outline" icon="pause" onClick={() => save('Paused')}>Pause</Button> : <Button variant="outline" icon="zap" onClick={() => save('Active')}>Activate</Button>}
            <Button icon="save" disabled={!dirty} onClick={() => save()}>Save</Button>
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card flush><div ref={centre} className="overflow-x-auto p-6"><div className="mx-auto w-max min-w-full">{list(draft.steps, 'root')}</div></div></Card>
        <div className="grid gap-6 xl:sticky xl:top-20">
          <Card title={step ? STEP_KINDS[step.type].label : 'Workflow'} actions={step && <Button size="sm" variant="ghost" onClick={() => setSelected(null)}>Workflow settings</Button>}>
            {step ? (
              <div key={step.id} className="grid gap-4">
                <Field label="Name"><Input value={step.name} maxLength={80} onChange={(e) => steps(updateStep(draft.steps, step.id, { name: e.target.value }))} /></Field>
                {STEP_KINDS[step.type].fields.map((f) => {
                  const bind = { value: step.config[f.key] ?? '', onChange: (e: { target: { value: string } }) => steps(updateStep(draft.steps, step.id, { config: { ...step.config, [f.key]: e.target.value } })) };
                  return <Field key={f.key} label={f.label} optional={f.optional}>{f.options ? <Select {...bind}><option value="">Choose</option>{f.options.map((o) => <option key={o}>{o}</option>)}</Select> : f.key === 'message' ? <Textarea rows={3} {...bind} /> : <Input type={f.number ? 'number' : 'text'} min={f.number ? 1 : undefined} {...bind} />}</Field>;
                })}
                {step.type === 'condition' && <FilterBuilder fields={draft.fields} value={step.when ?? emptyFilter()} onChange={(when) => steps(updateStep(draft.steps, step.id, { when }))} />}
                {step.type !== 'trigger' && <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => void remove(step)}>Remove step</Button>}
              </div>
            ) : (
              <div className="grid gap-4">
                <Field label="Name"><Input value={draft.name} maxLength={80} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></Field>
                <Field label="Description" optional><Textarea rows={3} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
                <p className="text-sm text-fg-muted">Conditions can use: {draft.fields.map((f) => f.label).join(', ')}.</p>
              </div>
            )}
          </Card>
          <Card title={issues.length ? `${issues.length} to fix` : 'Ready to activate'}>
            {issues.length ? <ul className="grid gap-1.5 text-sm">{issues.map((x, i) => <li key={i}>{x.step ? <button type="button" className="text-start text-link hover:underline" onClick={() => setSelected(x.step!)}>{x.message}</button> : <span className="text-fg-muted">{x.message}</span>}</li>)}</ul> : <p className="text-sm text-fg-muted">Every step is complete and connected.</p>}
          </Card>
        </div>
      </div>
      <Modal open={testing} onClose={() => setTesting(false)} title="Preview" description="Walks through the steps with sample values. No message is sent and nothing is changed." size="lg">
        {testing && <Preview workflow={draft} />}
      </Modal>
    </>
  );
}

function Preview({ workflow }: { workflow: Workflow }) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState(0);
  const { lines, waiting } = trace(workflow, Object.fromEntries(workflow.fields.map((f) => [f.key, f.type === 'boolean' ? values[f.key] === 'yes' : (values[f.key] ?? '')])), answers);
  const restart = () => { setShown(0); setAnswers({}); };
  const more = shown < lines.length;
  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        {workflow.fields.map((f) => {
          const set = (v: string) => { setValues((x) => ({ ...x, [f.key]: v })); restart(); };
          return <Field key={f.key} label={f.label}>{f.type === 'boolean' || f.type === 'select' ? <Select value={values[f.key] ?? ''} onChange={(e) => set(e.target.value)}><option value="">{f.type === 'boolean' ? 'no' : 'None'}</option>{(f.type === 'boolean' ? ['yes'] : f.options ?? []).map((o) => <option key={o}>{o}</option>)}</Select> : <Input type={f.type} value={values[f.key] ?? ''} onChange={(e) => set(e.target.value)} />}</Field>;
        })}
      </div>
      <ol aria-live="polite" className="grid gap-2">
        {lines.slice(0, shown).map((l, i) => <li key={i} className="flex items-start gap-3 rounded-control border border-border p-3"><span className={cn('grid size-8 shrink-0 place-items-center rounded-control', softStatic[STEP_KINDS[l.step.type].tone])}><Icon name={STEP_KINDS[l.step.type].icon} size={16} /></span><span className="min-w-0 text-sm"><b className="block font-medium text-fg">{l.step.name}</b><span className="break-words text-fg-muted">{l.text}</span></span></li>)}
      </ol>
      {!more && waiting ? (
        <div className="rounded-card border border-info bg-info-soft p-4 text-info-soft-fg">
          <p className="text-sm font-medium">{waiting.name}: what does {waiting.config.approver?.toLowerCase() || 'the approver'} decide?</p>
          <div className="mt-3 flex gap-2">{[true, false].map((yes) => <Button key={String(yes)} size="sm" tone={yes ? 'success' : 'danger'} onClick={() => { setAnswers((a) => ({ ...a, [waiting.id]: yes })); setShown((n) => n + 1); }}>{yes ? 'Approve' : 'Reject'}</Button>)}</div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          {more ? <><Button icon="play" onClick={() => setShown((n) => n + 1)}>{shown ? 'Next step' : 'Start'}</Button><Button variant="outline" onClick={() => setShown(lines.length)}>Run to the end</Button></> : <p className="text-sm font-medium text-success-soft-fg">The run is finished.</p>}
          {shown > 0 && <Button variant="ghost" onClick={restart}>Start again</Button>}
        </div>
      )}
    </div>
  );
}
