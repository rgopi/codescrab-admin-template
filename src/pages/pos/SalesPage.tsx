import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DoughnutChart } from '@/plugins/charts/Charts';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { useStore } from '@/utilities/store';
import { inr, num } from '../dashboards/kit';
import { shop } from '../ecommerce/data';
import { statGrid } from '../ecommerce/shared';
import { sales, type Sale } from './data';
import { Receipt } from './Receipt';

export default function SalesPage() {
  const all = useStore(sales);
  const toast = useToast();
  const dialogs = useDialogs();
  const [openId, setOpenId] = useState<string | null>(null);
  const current = all.find((s) => s.id === openId) ?? null;
  const valid = all.filter((s) => !s.refunded);
  const today = valid.filter((s) => new Date(s.at).toDateString() === new Date().toDateString());
  const sum = (l: Sale[]) => l.reduce((n, s) => n + s.totals.total, 0);
  const columns = useMemo<DataColumn<Sale>[]>(
    () => [
      { key: 'number', header: 'Bill', sortable: true, cell: (s) => <span className="font-medium text-fg">{s.number}</span> },
      { key: 'at', header: 'Time', sortable: true, cell: (s) => new Date(s.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
      { key: 'customer', header: 'Customer', sortable: true, accessor: (s) => s.customer || 'Walk-in' },
      { key: 'items', header: 'Items', align: 'end', sortable: true, accessor: (s) => s.totals.items },
      { key: 'method', header: 'Payment', filter: 'select' },
      { key: 'gst', header: 'GST', align: 'end', accessor: (s) => s.totals.gst, cell: (s) => inr(s.totals.gst, 2) },
      { key: 'total', header: 'Total', align: 'end', sortable: true, accessor: (s) => s.totals.total, cell: (s) => <span className="font-medium">{inr(s.totals.total)}</span> },
      { key: 'status', header: 'Status', filter: 'select', accessor: (s) => (s.refunded ? 'Refunded' : 'Paid'), cell: (s) => <Badge tone={s.refunded ? 'secondary' : 'success'}>{s.refunded ? 'Refunded' : 'Paid'}</Badge> },
    ],
    [],
  );
  const refund = async (s: Sale) => {
    if (!(await dialogs.confirm({ title: `Refund ${s.number}?`, message: `${inr(s.totals.total)} goes back to the customer and the items return to stock.`, confirmLabel: 'Refund' }))) return;
    sales.set((l) => l.map((x) => (x.id === s.id ? { ...x, refunded: true } : x)));
    s.lines.forEach((l) => shop.adjustStock(l.id, l.qty));
    toast.success('Bill refunded', s.number);
  };
  return (
    <>
      <PageHeader title="Counter sales" description="Bills made at the counter, with reprint and refund." actions={<Link to="/pos/billing" className={buttonClass({})}>Open the counter</Link>} />
      <div className={statGrid}>
        <StatCard label="Sales today" value={inr(sum(today))} changeLabel={`${num(today.length)} bills`} icon="rupee" tone="success" />
        <StatCard label="Average bill" value={inr(valid.length ? Math.round(sum(valid) / valid.length) : 0)} changeLabel="All bills" icon="receipt" />
        <StatCard label="Cash in the drawer" value={inr(sum(today.filter((s) => s.method === 'Cash')))} changeLabel="From today" icon="wallet" tone="warning" />
        <StatCard label="GST collected" value={inr(valid.reduce((n, s) => n + s.totals.gst, 0), 2)} changeLabel="All bills" icon="percent" tone="info" />
      </div>
      {all.length ? (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
          <Card flush><DataTable data={all} columns={columns} rowKey={(s) => s.id} searchable exportFileName="counter-sales" onRowClick={(s) => setOpenId(s.id)} /></Card>
          <Card title="Payments"><DoughnutChart title="Sales by payment method" height={200} data={(['Cash', 'UPI', 'Card'] as const).map((m) => ({ label: m, value: sum(valid.filter((s) => s.method === m)) }))} format={(v) => inr(v)} /></Card>
        </div>
      ) : (
        <Card><EmptyState icon="receipt" title="No bills yet" description="Bills appear here as soon as you take a payment at the counter." actions={<Link to="/pos/billing" className={buttonClass({})}>Make the first bill</Link>} /></Card>
      )}
      <Modal open={!!current} onClose={() => setOpenId(null)} title={current?.number ?? ''} footer={current && <>{!current.refunded && <Button variant="ghost" tone="danger" onClick={() => void refund(current)}>Refund</Button>}<Button icon="printer" onClick={() => window.print()}>Print bill</Button></>}>
        {current && <div className="rounded-card border border-border"><Receipt sale={current} /></div>}
      </Modal>
    </>
  );
}
