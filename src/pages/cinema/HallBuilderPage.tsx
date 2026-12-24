import { useEffect, useRef, useState } from 'react';
import { Link, useBlocker } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { downloadFile } from '@/plugins/datatable/exporters';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { SeatMap } from '@/plugins/seats/SeatMap';
import { MAX_COLUMNS, MAX_ROWS, paint, paintColumn, paintRow, parsePlan, planTotals, renameSeat, renumber, resizePlan, validatePlan, type Numbering, type SeatPlan } from '@/plugins/seats/seats';
import { newId, useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { halls, newHall, saveHall } from './data';

export default function HallBuilderPage() {
  const list = useStore(halls);
  const dialogs = useDialogs();
  const toast = useToast();
  const [plan, setPlan] = useState<SeatPlan>(list[0]!);
  const [past, setPast] = useState<SeatPlan[]>([]);
  const [future, setFuture] = useState<SeatPlan[]>([]);
  const [tool, setTool] = useState('standard');
  const [brush, setBrush] = useState<'seat' | 'row' | 'column'>('seat');
  const [numbering, setNumbering] = useState<Numbering>({ from: 'left', rows: 'letters' });
  const file = useRef<HTMLInputElement>(null);
  const issues = validatePlan(plan);
  const totals = planTotals(plan);
  const stored = list.find((h) => h.id === plan.id);
  const dirty = JSON.stringify(stored) !== JSON.stringify(plan);

  const remember = () => { setPast((p) => [...p.slice(-49), plan]); setFuture([]); };
  const change = (next: SeatPlan) => { if (next === plan) return; remember(); setPlan(next); };
  const undo = () => { const last = past.at(-1); if (!last) return; setPast(past.slice(0, -1)); setFuture([plan, ...future]); setPlan(last); };
  const redo = () => { const next = future[0]; if (!next) return; setFuture(future.slice(1)); setPast([...past, plan]); setPlan(next); };
  const open = (p: SeatPlan) => { setPlan(p); setPast([]); setFuture([]); };
  const mayLeave = async () => !dirty || dialogs.confirm({ title: 'Leave without saving?', message: `The changes to "${plan.name}" are lost.`, confirmLabel: 'Leave' });

  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && currentLocation.pathname !== nextLocation.pathname);
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    void dialogs.confirm({ title: 'Leave without saving?', message: 'Your changes to this hall are lost.', confirmLabel: 'Leave' }).then((ok) => (ok ? blocker.proceed() : blocker.reset()));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blocker.state]);

  const press = async (r: number, c: number) => {
    if (tool === 'number') {
      const cell = plan.rows[r]!.cells[c];
      if (!cell) return;
      const v = await dialogs.prompt({ title: `Number of seat ${cell.id}`, label: 'Seat number', defaultValue: cell.id, validate: (x) => (x.trim() ? undefined : 'Enter a number.') });
      if (v) change(renameSeat(plan, r, c, v));
      return;
    }
    const type = tool === 'aisle' ? null : tool;
    setPlan((p) => (brush === 'row' ? paintRow(p, r, type) : brush === 'column' ? paintColumn(p, c, type) : paint(p, r, c, type)));
  };
  const save = () => {
    if (issues.length) return toast.error('The hall was not saved', issues[0]!.message);
    saveHall(plan);
    toast.success('Hall saved', 'The booking page uses it now.');
  };
  const load = async (f?: File) => {
    if (!f) return;
    try {
      const next = parsePlan(await f.text());
      if (await mayLeave()) { open({ ...next, id: newId('hall') }); toast.success('Plan loaded', 'Save it to add it to your halls.'); }
    } catch (e) {
      toast.error('The file could not be used', e instanceof SyntaxError ? 'It is not a JSON file.' : e instanceof Error ? e.message : undefined);
    }
  };
  const rows = plan.rows.length;
  const columns = plan.rows[0]!.cells.length;
  const size = (label: string, value: number, max: number, set: (n: number) => void) => <Field label={label}><Input type="number" min={1} max={max} value={value} onChange={(e) => { const n = Math.round(Number(e.target.value)); if (n >= 1 && n <= max) set(n); }} /></Field>;
  return (
    <>
      <PageHeader title="Hall builder" description="Draw a cinema hall. The booking page uses the same seats and prices." actions={<><Link to="/cinema" className={buttonClass({ variant: 'outline' })}>Open booking page</Link><Button icon="save" disabled={!dirty} onClick={save}>Save hall</Button></>} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 gap-6">
          <Card>
            <div className="mb-5 flex flex-wrap items-end gap-3">
              <Field label="Hall" className="min-w-44"><Select value={stored ? plan.id : ''} onChange={async (e) => { const next = list.find((h) => h.id === e.target.value); if (next && (await mayLeave())) open(next); }}>{!stored && <option value="">{plan.name}, not saved</option>}{list.map((h) => <option key={h.id} value={h.id}>{h.name}</option>)}</Select></Field>
              <Button variant="outline" icon="plus" onClick={async () => { if (await mayLeave()) open(newHall()); }}>New</Button>
              <span className="ms-auto flex gap-1"><Button variant="ghost" tone="secondary" icon="undo" iconOnly aria-label="Undo" disabled={!past.length} onClick={undo} /><Button variant="ghost" tone="secondary" icon="redo" iconOnly aria-label="Redo" disabled={!future.length} onClick={redo} /><Button variant="ghost" tone="secondary" icon="download" iconOnly aria-label="Download as JSON" onClick={() => downloadFile(`${plan.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'hall'}.json`, JSON.stringify(plan, null, 2), 'application/json')} /><Button variant="ghost" tone="secondary" icon="upload" iconOnly aria-label="Load a JSON file" onClick={() => file.current?.click()} /><input ref={file} type="file" accept=".json,application/json" hidden onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ''; }} /></span>
            </div>
            <div role="group" aria-label="What to place" className="mb-3 flex flex-wrap gap-2">
              {[...plan.types.map((t) => [t.id, t.label]), ['aisle', 'Aisle'], ['number', 'Change number']].map(([id, label]) => <Button key={id} size="sm" variant={tool === id ? 'solid' : 'outline'} tone={tool === id ? 'primary' : 'secondary'} aria-pressed={tool === id} onClick={() => setTool(id!)}>{label}</Button>)}
              <span className="ms-auto"><SegmentedControl label="Fill" value={brush} onChange={setBrush} options={[{ value: 'seat', label: 'Seat' }, { value: 'row', label: 'Row' }, { value: 'column', label: 'Column' }]} /></span>
            </div>
            <p className="mb-6 text-sm text-fg-muted">{tool === 'number' ? 'Press a seat to change its number.' : 'Press a place, or drag over several with the mouse. With the keyboard, move with the arrows and press Space.'}</p>
            <SeatMap plan={plan} label={`Plan of ${plan.name}`} mode="edit" marked={issues.flatMap((i) => i.seats)} onPaintStart={() => tool !== 'number' && remember()} onPaint={(r, c) => void press(r, c)} format={inr} />
          </Card>
          {issues.length > 0 && <Alert tone="danger" title="Fix this before saving"><ul className="list-disc ps-5">{issues.map((i) => <li key={i.message}>{i.message}</li>)}</ul></Alert>}
        </div>
        <div className="grid gap-6">
          <Card title="Hall">
            <div className="grid gap-4">
              <Field label="Name"><Input value={plan.name} maxLength={40} onChange={(e) => setPlan({ ...plan, name: e.target.value })} /></Field>
              <div className="grid grid-cols-2 gap-3">{size('Rows', rows, MAX_ROWS, (n) => change(resizePlan(plan, n, columns)))}{size('Places in a row', columns, MAX_COLUMNS, (n) => change(resizePlan(plan, rows, n)))}</div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Number 1 is"><Select value={numbering.from} onChange={(e) => setNumbering({ ...numbering, from: e.target.value as Numbering['from'] })}><option value="left">on the left</option><option value="right">on the right</option></Select></Field>
                <Field label="Rows use"><Select value={numbering.rows} onChange={(e) => setNumbering({ ...numbering, rows: e.target.value as Numbering['rows'] })}><option value="letters">letters</option><option value="numbers">numbers</option></Select></Field>
              </div>
              <Button variant="outline" onClick={() => change(renumber(plan, numbering))}>Number all seats again</Button>
            </div>
          </Card>
          <Card title="Prices"><div className="grid gap-3">{plan.types.filter((t) => t.kind !== 'blocked').map((t) => <Field key={t.id} label={t.label}><Input type="number" min={0} value={t.price} onChange={(e) => setPlan({ ...plan, types: plan.types.map((x) => (x.id === t.id ? { ...x, price: Math.max(0, Number(e.target.value)) } : x)) })} /></Field>)}</div></Card>
          <Card title="Totals"><dl className="grid gap-2 text-sm">{totals.byType.filter((x) => x.count).map((x) => <div key={x.type.id} className="flex justify-between"><dt className="text-fg-muted">{x.type.label}</dt><dd className="tabular-nums">{x.count}</dd></div>)}<div className="flex justify-between border-t border-border pt-2 font-semibold text-fg"><dt>Seats to book</dt><dd>{totals.seats}</dd></div><div className="flex justify-between font-semibold text-fg"><dt>Income when full</dt><dd>{inr(totals.income)}</dd></div></dl></Card>
        </div>
      </div>
    </>
  );
}
