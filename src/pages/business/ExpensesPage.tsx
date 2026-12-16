import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PieChart } from '@/plugins/charts/Charts';
import { inr, inrShort, num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { day, EMPLOYEES, fmt } from './data';

type Row = { id: string; date: string; employee: string; category: string; description: string; amount: number; project: string; receipt: boolean; status: string };
const CATS = ['Travel', 'Meals', 'Software', 'Office supplies', 'Client entertainment', 'Internet and phone', 'Courier'];
const DESC: Record<string, string> = { Travel: 'Cab to client office', Meals: 'Team lunch', Software: 'Design tool licence', 'Office supplies': 'Printer cartridges', 'Client entertainment': 'Dinner with client', 'Internet and phone': 'Mobile data top-up', Courier: 'Sample dispatch' };
const INITIAL: Row[] = Array.from({ length: 30 }, (_, i) => {
  const category = CATS[(i * 3) % CATS.length]!;
  return {
    id: `ex${i + 1}`,
    date: fmt(day(-Math.floor(i * 1.3))),
    employee: EMPLOYEES[(i * 5) % EMPLOYEES.length]!.name,
    category,
    description: DESC[category]!,
    amount: [180, 640, 2499, 1150, 3800, 399, 220][(i * 3) % 7]! + (i % 4) * 75,
    project: ['Website redesign', 'Wedding favours collection', 'Marathon expo stall', '—'][i % 4]!,
    receipt: i % 6 !== 4,
    status: i < 6 ? 'Submitted' : i % 9 === 3 ? 'Rejected' : i % 5 === 0 ? 'Approved' : 'Reimbursed',
  };
});
const TONE: Record<string, 'info' | 'success' | 'danger' | 'primary'> = { Submitted: 'info', Approved: 'primary', Reimbursed: 'success', Rejected: 'danger' };

export default function ExpensesPage() {
  const toast = useToast();
  const [key, setKey] = useState(0);
  const [rows, setRows] = useState(INITIAL);
  // The table keeps its own copy of the rows; start it again from the updated list.
  const approveAll = (current: Row[]) => {
    const n = current.filter((r) => r.status === 'Submitted' && r.receipt).length;
    setRows(current.map((r) => (r.status === 'Submitted' && r.receipt ? { ...r, status: 'Approved' } : r)));
    setKey((k) => k + 1);
    toast.success(`${n} claims approved`, 'Claims without a receipt were left for review.');
  };
  return (
    <EntityManager<Row>
      key={key}
      title="Expenses"
      description="Employee expense claims, receipts and reimbursements."
      noun="expense"
      icon="receipt"
      initial={rows}
      exportFileName="expenses"
      blank={{ date: fmt(day(0)), employee: 'Gopi Ram', category: CATS[0]!, description: '', amount: 0, project: '—', receipt: true, status: 'Submitted' }}
      validate={(r) => (!(r.amount > 0) ? 'Enter an amount above zero.' : r.amount > 5000 && !r.receipt ? 'Claims over ₹5,000 need a receipt.' : undefined)}
      stats={(l) => [
        { label: 'Waiting for approval', value: num(l.filter((r) => r.status === 'Submitted').length), icon: 'clock', tone: 'warning' },
        { label: 'To reimburse', value: inr(l.filter((r) => r.status === 'Approved').reduce((a, r) => a + Number(r.amount), 0)), icon: 'wallet', tone: 'info' },
        { label: 'Spent this month', value: inrShort(l.filter((r) => r.status !== 'Rejected').reduce((a, r) => a + Number(r.amount), 0)), icon: 'receipt' },
        { label: 'Missing receipts', value: num(l.filter((r) => !r.receipt).length), icon: 'alert-triangle', tone: 'danger' },
      ]}
      before={(l) => (
        <div className="mb-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <PieChart title="Spend by category" innerRatio={0.6} data={CATS.map((c) => ({ label: c, value: l.filter((r) => r.category === c && r.status !== 'Rejected').reduce((a, r) => a + Number(r.amount), 0) }))} format={(v) => inr(v)} />
          <Card title="Approval queue">
            <p className="text-sm text-fg-muted">{l.filter((r) => r.status === 'Submitted').length} claims are waiting. Claims with receipts can be approved in one go.</p>
            <Button className="mt-4" icon="check" onClick={() => approveAll(l)} disabled={!l.some((r) => r.status === 'Submitted' && r.receipt)}>
              Approve claims with receipts
            </Button>
          </Card>
        </div>
      )}
      columns={[
        { key: 'date', header: 'Date', sortable: true },
        { key: 'employee', header: 'Employee', filter: 'select', cell: (r) => <span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={r.employee} size="xs" />{r.employee}</span> },
        { key: 'description', header: 'Expense', cell: (r) => <span><span className="block text-fg">{r.description}</span><span className="text-xs text-fg-muted">{r.category}</span></span> },
        { key: 'category', header: 'Category', filter: 'select', defaultHidden: true },
        { key: 'project', header: 'Project', filter: 'select', defaultHidden: true },
        { key: 'receipt', header: 'Receipt', accessor: (r) => (r.receipt ? 'Attached' : 'Missing'), filter: 'select', cell: (r) => (r.receipt ? 'Attached' : <span className="text-danger-soft-fg">Missing</span>) },
        { key: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (r) => <span className="tabular-nums">{inr(r.amount)}</span> },
        { key: 'status', header: 'Status', filter: 'select', cell: (r) => <Badge tone={TONE[r.status] ?? 'secondary'}>{r.status}</Badge> },
      ]}
      fields={[
        { key: 'employee', label: 'Employee', type: 'select', options: EMPLOYEES.map((e) => e.name) },
        { key: 'date', label: 'Date', required: true },
        { key: 'category', label: 'Category', type: 'select', options: CATS },
        { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
        { key: 'description', label: 'Description', required: true, wide: true },
        { key: 'project', label: 'Project', type: 'select', options: ['—', 'Website redesign', 'Wedding favours collection', 'Marathon expo stall'] },
        { key: 'status', label: 'Status', type: 'select', options: Object.keys(TONE) },
        { key: 'receipt', label: 'Receipt attached', type: 'switch' },
      ]}
    />
  );
}
