import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { Logo } from '@/components/navigation/Logo';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { createStore, useStore } from '@/utilities/store';
import { EMPLOYEES, isoDate, type Employee } from '../business/data';
import { inr, inrShort, num } from '../dashboards/kit';
import { InfoList, statGrid, ToneBadge } from '../ecommerce/shared';
import { SELLER } from '../ecommerce/sales/InvoicesPage';
import { leaves, markEdits, unpaidDays } from './data';
import { payslip, type Payslip } from './pay';

interface Row extends Employee {
  slip: Payslip;
  bonus: number;
  state: string;
}
/** Bonus and payment state, keyed by "month:employee". */
const extras = createStore<{ bonus: Record<string, number>; paid: Record<string, boolean> }>({ bonus: {}, paid: {} });

export default function PayrollPage() {
  const edits = useStore(markEdits);
  const allLeaves = useStore(leaves);
  const x = useStore(extras);
  const toast = useToast();
  const dialogs = useDialogs();
  const months = useMemo(() => Array.from({ length: 6 }, (_, i) => new Date(new Date().getFullYear(), new Date().getMonth() - i, 1)), []);
  const [at, setAt] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const month = months[at]!;
  const key = isoDate(month).slice(0, 7);
  const name = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const rows = useMemo<Row[]>(() => {
    const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    return EMPLOYEES.map((e) => {
      const bonus = x.bonus[`${key}:${e.id}`] ?? 0;
      return { ...e, bonus, slip: payslip(e.ctc, days, unpaidDays(e.id, month.getFullYear(), month.getMonth(), edits, allLeaves), bonus), state: at > 0 || x.paid[`${key}:${e.id}`] ? 'Paid' : 'Not paid' };
    });
  }, [month, key, at, x, edits, allLeaves]);
  const unpaid = rows.filter((r) => r.state !== 'Paid');
  const sum = (f: (r: Row) => number) => rows.reduce((n, r) => n + f(r), 0);
  const current = rows.find((r) => r.id === openId);

  const pay = async (list: Row[], clear?: () => void) => {
    const due = list.filter((r) => r.state !== 'Paid');
    if (!due.length) return void toast.info('Everyone here is paid already');
    if (!(await dialogs.confirm({ title: `Pay ${due.length} ${due.length === 1 ? 'person' : 'people'}?`, message: `${inr(due.reduce((n, r) => n + r.slip.net, 0))} for ${name}.`, confirmLabel: 'Mark as paid', tone: 'info' }))) return;
    extras.set((s) => ({ ...s, paid: { ...s.paid, ...Object.fromEntries(due.map((r) => [`${key}:${r.id}`, true])) } }));
    clear?.();
    toast.success('Salaries marked as paid', name);
  };
  const setBonus = async (r: Row) => {
    const v = await dialogs.prompt({ title: `Bonus for ${r.name}`, message: name, label: 'Amount in rupees', defaultValue: String(r.bonus || ''), confirmLabel: 'Save', validate: (t) => (t === '' || Number(t) >= 0 ? undefined : 'Enter a number, or leave it empty.') });
    if (v !== null) extras.set((s) => ({ ...s, bonus: { ...s.bonus, [`${key}:${r.id}`]: Math.round(Number(v)) } }));
  };
  const columns = useMemo<DataColumn<Row>[]>(
    () => [
      { key: 'name', header: 'Employee', sortable: true, cell: (r) => <span><span className="block font-medium text-fg">{r.name}</span><span className="block text-xs text-fg-muted">{r.code}</span></span> },
      { key: 'department', header: 'Department', sortable: true, filter: 'select' },
      { key: 'days', header: 'Paid days', align: 'end', accessor: (r) => r.slip.paidDays, cell: (r) => `${r.slip.paidDays} of ${r.slip.days}` },
      { key: 'gross', header: 'Earnings', align: 'end', sortable: true, accessor: (r) => r.slip.gross, cell: (r) => inr(r.slip.gross) },
      { key: 'cut', header: 'Deductions', align: 'end', sortable: true, accessor: (r) => r.slip.cut, cell: (r) => inr(r.slip.cut) },
      { key: 'net', header: 'Net pay', align: 'end', sortable: true, accessor: (r) => r.slip.net, cell: (r) => <span className="font-semibold text-fg">{inr(r.slip.net)}</span> },
      { key: 'state', header: 'Status', filter: 'select', cell: (r) => <ToneBadge value={r.state} tones={{ Paid: 'success', 'Not paid': 'warning' }} /> },
    ],
    [],
  );
  return (
    <>
      <PageHeader
        title="Payroll"
        description="Salaries worked out from yearly pay, attendance and unpaid leave."
        actions={
          <>
            <Select aria-label="Month" value={at} onChange={(e) => setAt(Number(e.target.value))} className="w-44">{months.map((m, i) => <option key={i} value={i}>{m.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</option>)}</Select>
            <Button icon="wallet" disabled={!unpaid.length} onClick={() => void pay(unpaid)}>Pay everyone</Button>
          </>
        }
      />
      <Alert tone="info" className="mb-6">The tax and provident fund rates are examples. Set your own in src/pages/hr/pay.ts and check them with your accountant.</Alert>
      <div className={statGrid}>
        <StatCard label="Net pay" value={inrShort(sum((r) => r.slip.net))} changeLabel={name} icon="wallet" />
        <StatCard label="Earnings" value={inrShort(sum((r) => r.slip.gross))} changeLabel={`${num(rows.length)} people`} icon="rupee" tone="success" />
        <StatCard label="Deductions" value={inrShort(sum((r) => r.slip.cut))} changeLabel="Tax and provident fund" icon="percent" tone="info" />
        <StatCard label="Still to pay" value={num(unpaid.length)} changeLabel={unpaid.length ? inrShort(unpaid.reduce((n, r) => n + r.slip.net, 0)) : 'All done'} icon="clock" tone="warning" />
      </div>
      <DataTable data={rows} columns={columns} rowKey={(r) => r.id} searchable selectable exportFileName={`payroll-${key}`} onRowClick={(r) => setOpenId(r.id)} bulkActions={(sel, clear) => <Button size="sm" variant="outline" icon="wallet" onClick={() => void pay(sel, clear)}>Mark as paid</Button>} />
      <Modal open={!!current} onClose={() => setOpenId(null)} size="lg" title="Payslip" footer={current && <>{current.state !== 'Paid' && <Button variant="outline" onClick={() => void setBonus(current)}>Bonus</Button>}<Button icon="printer" onClick={() => window.print()}>Print</Button></>}>
        {current && (
          <article className="print-area text-sm text-fg" aria-label={`Payslip of ${current.name}`}>
            <header className="flex flex-wrap justify-between gap-4 border-b border-border pb-4"><div><Logo /><p className="mt-2 font-semibold">{SELLER.name}</p></div><div className="text-end"><p className="text-lg font-bold">Payslip</p><p className="text-fg-muted">{name}</p></div></header>
            <InfoList className="py-4 sm:grid-cols-2 sm:gap-x-10" items={[['Name', current.name], ['Employee code', current.code], ['Job', current.title], ['Department', current.department], ['Paid days', `${current.slip.paidDays} of ${current.slip.days}`], ['Status', current.state]]} />
            <div className="grid gap-6 border-t border-border pt-4 sm:grid-cols-2">
              {([['Earnings', current.slip.earnings, current.slip.gross], ['Deductions', current.slip.deductions, current.slip.cut]] as const).map(([title, list, total]) => (
                <section key={title}><h3 className="mb-2 font-semibold">{title}</h3><InfoList items={[...list.map(([k, v]) => [k, inr(v)] as [string, string]), [<strong key="t">Total</strong>, inr(total)]]} /></section>
              ))}
            </div>
            <p className="mt-5 flex justify-between rounded-control bg-primary-soft px-4 py-3 text-base font-bold text-primary-soft-fg"><span>Net pay</span><span>{inr(current.slip.net)}</span></p>
            <p className="mt-3 text-xs text-fg-muted">Made by computer, no signature needed.</p>
          </article>
        )}
      </Modal>
    </>
  );
}
