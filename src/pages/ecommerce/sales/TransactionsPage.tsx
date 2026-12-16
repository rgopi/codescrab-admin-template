import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { CopyButton } from '@/components/data/CodeBlock';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { cn } from '@/utilities/cn';
import { inr, inrShort, num } from '../../dashboards/kit';
import { getCustomer, orderTotals, useOrders, useRefunds } from '../data';
import { InfoList, statGrid, ToneBadge } from '../shared';

interface Txn {
  id: string;
  ref: string;
  kind: 'Payment' | 'Refund' | 'Payout';
  orderId?: string;
  party: string;
  method: string;
  amount: number;
  fee: number;
  date: string;
  sort: number;
  status: 'Success' | 'Pending' | 'Failed';
}
const TONE = { Success: 'success', Pending: 'warning', Failed: 'danger' } as const;

/** Money in and out: customer payments, refunds and bank payouts. */
export default function TransactionsPage() {
  const orders = useOrders();
  const refunds = useRefunds();
  const [open, setOpen] = useState<Txn | null>(null);

  const txns = useMemo<Txn[]>(() => {
    const pay: Txn[] = orders
      .filter((o) => o.payment !== 'Cash on delivery' || o.paymentStatus === 'Paid')
      .map((o, i) => {
        const total = orderTotals(o).total;
        return {
          id: `t-${o.id}`,
          ref: `pay_${(o.id.charCodeAt(2) * 7919 + i * 104729).toString(36)}${o.awb.slice(-4)}`,
          kind: 'Payment',
          orderId: o.id,
          party: getCustomer(o.customerId)?.name ?? '—',
          method: o.payment,
          amount: total,
          fee: o.payment === 'UPI' ? 0 : o.payment === 'Cash on delivery' ? 30 : Math.round(total * 0.019 * 1.18),
          date: o.date,
          sort: -o.daysAgo,
          status: o.paymentStatus === 'Failed' ? 'Failed' : o.paymentStatus === 'Pending' ? 'Pending' : 'Success',
        };
      });
    const ref: Txn[] = refunds.map((r) => ({
      id: `t-${r.id}`,
      ref: r.reference,
      kind: 'Refund',
      orderId: r.orderId,
      party: getCustomer(orders.find((o) => o.id === r.orderId)?.customerId ?? null)?.name ?? '—',
      method: r.method,
      amount: -r.amount,
      fee: 0,
      date: r.date,
      sort: -5,
      status: r.status === 'Completed' ? 'Success' : r.status === 'Failed' ? 'Failed' : 'Pending',
    }));
    const payouts: Txn[] = [1, 3, 5, 8].map((d, i) => ({ id: `po${i}`, ref: `pout_20261${String(216 - d).padStart(3, '0')}`, kind: 'Payout', party: 'Bank account ending 4821', method: 'Bank transfer', amount: -[184200, 162400, 209800, 171300][i]!, fee: 0, date: `${16 - d} Dec 2026`, sort: -d, status: 'Success' }));
    return [...pay, ...ref, ...payouts].sort((a, b) => b.sort - a.sort);
  }, [orders, refunds]);

  const columns = useMemo<DataColumn<Txn>[]>(
    () => [
      { key: 'ref', header: 'Reference', cell: (t) => <span className="font-mono text-xs">{t.ref}</span> },
      { key: 'kind', header: 'Type', filter: 'select', sortable: true },
      { key: 'party', header: 'Customer or account', sortable: true },
      { key: 'order', header: 'Order', accessor: (t) => orders.find((o) => o.id === t.orderId)?.number ?? '', cell: (t) => (t.orderId ? <Link onClick={(e) => e.stopPropagation()} className="text-link hover:underline" to={`/ecommerce/orders/details?id=${t.orderId}`}>{orders.find((o) => o.id === t.orderId)?.number}</Link> : '—') },
      { key: 'method', header: 'Method', filter: 'select', sortable: true },
      { key: 'amount', header: 'Amount', align: 'end', sortable: true, filter: 'range', cell: (t) => <span className={cn('font-medium tabular-nums', t.amount < 0 ? 'text-danger-soft-fg' : 'text-success-soft-fg')}>{t.amount < 0 ? '−' : '+'}{inr(Math.abs(t.amount))}</span> },
      { key: 'fee', header: 'Fee', align: 'end', sortable: true, cell: (t) => (t.fee ? inr(t.fee) : '—'), defaultHidden: true },
      { key: 'date', header: 'Date', sortable: true, accessor: (t) => t.sort, cell: (t) => <span className="whitespace-nowrap">{t.date}</span> },
      { key: 'status', header: 'Status', filter: 'select', cell: (t) => <ToneBadge value={t.status} tones={TONE} /> },
    ],
    [orders],
  );

  const ok = txns.filter((t) => t.status === 'Success');
  return (
    <>
      <PageHeader title="Transactions" description="Payments in, refunds out and payouts to your bank." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Sales and finance' }, { label: 'Transactions' }]} />
      <div className={statGrid}>
        <StatCard label="Collected" value={inrShort(ok.filter((t) => t.kind === 'Payment').reduce((a, t) => a + t.amount, 0))} icon="arrow-down" tone="success" />
        <StatCard label="Refunded" value={inrShort(-ok.filter((t) => t.kind === 'Refund').reduce((a, t) => a + t.amount, 0))} icon="refund" tone="danger" />
        <StatCard label="Paid out to bank" value={inrShort(-txns.filter((t) => t.kind === 'Payout').reduce((a, t) => a + t.amount, 0))} icon="bank" tone="info" />
        <StatCard label="Failed payments" value={num(txns.filter((t) => t.status === 'Failed').length)} icon="alert-triangle" tone="warning" />
      </div>
      <DataTable data={txns} columns={columns} rowKey={(t) => t.id} searchable defaultPageSize={10} exportFileName="transactions" onRowClick={setOpen} />
      <Modal
        open={!!open}
        onClose={() => setOpen(null)}
        title={open ? `${open.kind} ${open.ref}` : ''}
        footer={<Button onClick={() => setOpen(null)}>Close</Button>}
      >
        {open && (
          <>
            <p className={cn('mb-4 text-3xl font-semibold tabular-nums', open.amount < 0 ? 'text-danger-soft-fg' : 'text-success-soft-fg')}>
              {open.amount < 0 ? '−' : '+'}
              {inr(Math.abs(open.amount))}
            </p>
            <InfoList
              items={[
                ['Status', <ToneBadge key="s" value={open.status} tones={TONE} />],
                ['Reference', <span key="r" className="inline-flex items-center gap-1 font-mono text-xs">{open.ref}<CopyButton text={open.ref} /></span>],
                ['Customer or account', open.party],
                ['Method', open.method],
                ['Gateway fee', open.fee ? inr(open.fee) : 'None'],
                ['Net', inr(Math.abs(open.amount) - open.fee)],
                ['Date', open.date],
              ]}
            />
          </>
        )}
      </Modal>
    </>
  );
}
