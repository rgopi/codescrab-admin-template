import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { Logo } from '@/components/navigation/Logo';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { newId, useStore } from '@/utilities/store';
import { day, dayOffset, fmt, isoDate } from '../business/data';
import { inr, inrShort, num } from '../dashboards/kit';
import { InfoList, statGrid, ToneBadge } from '../ecommerce/shared';
import { FEE_TONE, feeOf, feeState, payments, students, TERMS, type Student } from './data';

type Row = Student & ReturnType<typeof feeState> & { fee: string };
const METHODS = ['UPI', 'Cash', 'Card', 'Bank transfer', 'Cheque'];

export default function FeesPage() {
  const all = useStore(students);
  const paid = useStore(payments);
  const toast = useToast();
  const [term, setTerm] = useState(TERMS[1]!);
  const [openId, setOpenId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState(METHODS[0]!);
  const [receiptId, setReceiptId] = useState<string | null>(null);
  const rows = useMemo<Row[]>(() => all.filter((s) => s.status === 'Active').map((s) => { const f = feeState(s, term, paid); return { ...s, ...f, fee: f.status }; }), [all, paid, term]);
  const current = rows.find((r) => r.id === openId);
  const history = paid.filter((p) => p.studentId === openId && p.term === term);
  const receipt = paid.find((p) => p.id === receiptId);
  const payer = all.find((s) => s.id === receipt?.studentId);
  const sum = (k: 'due' | 'got' | 'left') => rows.reduce((n, r) => n + r[k], 0);
  const value = Number(amount || current?.left || 0);
  const bad = !current ? '' : !(value > 0) ? 'Enter an amount above 0.' : value > current.left ? `Only ${inr(current.left)} is still to pay.` : '';
  const open = (r: Row) => { setAmount(''); setOpenId(r.id); };
  const collect = () => {
    if (!current || bad) return;
    const id = newId('fp');
    const number = 1 + Math.max(3000, ...paid.map((p) => Number(p.receipt.slice(3))));
    payments.set((x) => [{ id, receipt: `FR-${number}`, studentId: current.id, term, amount: value, method, date: isoDate(day(0)) }, ...x]);
    toast.success('Fee received', `${inr(value)} from ${current.name}`);
    setOpenId(null);
    setReceiptId(id);
  };
  const columns = useMemo<DataColumn<Row>[]>(
    () => [
      { key: 'name', header: 'Student', sortable: true, cell: (r) => <span><span className="block font-medium text-fg">{r.name}</span><span className="block text-xs text-fg-muted">{r.roll}</span></span> },
      { key: 'className', header: 'Class', sortable: true, filter: 'select' },
      { key: 'parent', header: 'Parent' },
      { key: 'due', header: 'Fee', align: 'end', sortable: true, cell: (r) => inr(r.due) },
      { key: 'got', header: 'Paid', align: 'end', sortable: true, cell: (r) => inr(r.got) },
      { key: 'left', header: 'To pay', align: 'end', sortable: true, cell: (r) => <span className="font-medium text-fg">{inr(r.left)}</span> },
      { key: 'fee', header: 'Status', filter: 'select', cell: (r) => <ToneBadge value={r.fee} tones={FEE_TONE} /> },
    ],
    [],
  );
  return (
    <>
      <PageHeader title="Fees" description="Collect fees, see who still has to pay and print receipts." actions={<Select aria-label="Term" value={term} onChange={(e) => setTerm(e.target.value)} className="w-32">{TERMS.map((t) => <option key={t}>{t}</option>)}</Select>} />
      <div className={statGrid}>
        <StatCard label="Fees of this term" value={inrShort(sum('due'))} changeLabel={`${num(rows.length)} students`} icon="receipt" />
        <StatCard label="Received" value={inrShort(sum('got'))} changeLabel={`${num(rows.filter((r) => r.fee === 'Paid').length)} paid in full`} icon="wallet" tone="success" />
        <StatCard label="Still to pay" value={inrShort(sum('left'))} changeLabel={`${num(rows.filter((r) => r.left > 0).length)} students`} icon="clock" tone="danger" />
        <StatCard label="Received today" value={inrShort(paid.filter((p) => dayOffset(p.date) === 0).reduce((n, p) => n + p.amount, 0))} changeLabel="All terms" icon="calendar" tone="info" />
      </div>
      <DataTable key={term} data={rows} columns={columns} rowKey={(r) => r.id} searchable selectable exportFileName={`fees-${term.toLowerCase().replace(' ', '-')}`} onRowClick={open} bulkActions={(sel, clear) => <Button size="sm" variant="outline" icon="send" onClick={() => { const n = sel.filter((r) => r.left > 0).length; clear(); toast.success(n ? `Reminder ready for ${n} ${n === 1 ? 'parent' : 'parents'}` : 'Nobody here has to pay', n ? 'Connect your SMS or WhatsApp service to send it.' : undefined); }}>Remind parents</Button>} />
      <Modal open={!!current} onClose={() => setOpenId(null)} title={current ? `${current.name}, ${term}` : ''} footer={current && (current.left > 0 ? <><Button variant="ghost" tone="secondary" onClick={() => setOpenId(null)}>Cancel</Button><Button disabled={!!bad} onClick={collect}>Receive {inr(value)}</Button></> : <Button onClick={() => setOpenId(null)}>Close</Button>)}>
        {current && (
          <div className="grid gap-5">
            <InfoList items={[...feeOf(current).map(([k, v]) => [k, inr(v)] as [string, string]), ['Paid', inr(current.got)], [<strong key="l">To pay</strong>, inr(current.left)]]} />
            {current.left > 0 && <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2"><Field label="Amount received" error={bad || undefined}><Input type="number" min={1} value={amount} placeholder={String(current.left)} onChange={(e) => setAmount(e.target.value)} /></Field><Field label="Paid by"><Select value={method} onChange={(e) => setMethod(e.target.value)}>{METHODS.map((m) => <option key={m}>{m}</option>)}</Select></Field></div>}
            {history.length > 0 && <div className="border-t border-border pt-4"><h3 className="mb-2 text-sm font-semibold text-fg">Receipts</h3><ul className="grid gap-1 text-sm">{history.map((p) => <li key={p.id} className="flex items-center justify-between gap-3"><span>{p.receipt}, {fmt(day(dayOffset(p.date)))}</span><span className="ms-auto tabular-nums">{inr(p.amount)}</span><Button size="xs" variant="ghost" onClick={() => { setOpenId(null); setReceiptId(p.id); }} aria-label={`Open receipt ${p.receipt}`}>Open</Button></li>)}</ul></div>}
          </div>
        )}
      </Modal>
      <Modal open={!!receipt} onClose={() => setReceiptId(null)} title="Fee receipt" footer={<Button icon="printer" onClick={() => window.print()}>Print</Button>}>
        {receipt && payer && (
          <article className="print-area text-sm text-fg">
            <header className="flex justify-between border-b border-border pb-4"><div><Logo /><p className="mt-2 font-semibold">Your School Name</p></div><div className="text-end"><p className="font-bold">Fee receipt</p><p className="text-fg-muted">{receipt.receipt}</p></div></header>
            <InfoList className="py-4" items={[['Student', payer.name], ['Class', payer.className], ['Term', receipt.term], ['Date', fmt(day(dayOffset(receipt.date)))], ['Paid by', receipt.method]]} />
            <p className="flex justify-between rounded-control bg-success-soft px-4 py-3 text-base font-bold text-success-soft-fg"><span>Received</span><span>{inr(receipt.amount)}</span></p>
          </article>
        )}
      </Modal>
    </>
  );
}
