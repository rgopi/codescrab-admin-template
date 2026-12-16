import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, InputGroup, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { inr, inrShort, num } from '../../dashboards/kit';
import { getCustomer, getOrder, orderTotals, shop, useOrders, useRefunds, type Refund } from '../data';
import { statGrid, ToneBadge } from '../shared';

export const REFUND_TONE = { Pending: 'warning', Processing: 'info', Completed: 'success', Failed: 'danger' } as const;

/**
 * Refund management, used for both Orders → Refund management and
 * Sales → Refunds. Opening with ?order=o001 starts a refund for that order.
 */
export default function RefundsPage({ title = 'Refund management' }: { title?: string }) {
  const [params] = useSearchParams();
  const refunds = useRefunds();
  const orders = useOrders();
  const toast = useToast();
  const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid');
  const [open, setOpen] = useState(!!params.get('order'));
  const [orderId, setOrderId] = useState(params.get('order') ?? paidOrders[0]?.id ?? '');
  const order = getOrder(orderId);
  const max = order ? orderTotals(order).total : 0;
  const [amount, setAmount] = useState(String(max || ''));
  const [reason, setReason] = useState('Item returned');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const columns = useMemo<DataColumn<Refund>[]>(
    () => [
      { key: 'reference', header: 'Reference', cell: (r) => <span className="font-mono text-xs">{r.reference}</span> },
      { key: 'order', header: 'Order', accessor: (r) => getOrder(r.orderId)?.number, cell: (r) => <Link className="text-link hover:underline" to={`/ecommerce/orders/details?id=${r.orderId}`}>{getOrder(r.orderId)?.number}</Link> },
      { key: 'customer', header: 'Customer', sortable: true, accessor: (r) => getCustomer(getOrder(r.orderId)?.customerId ?? null)?.name },
      { key: 'amount', header: 'Amount', align: 'end', sortable: true, filter: 'range', cell: (r) => <span className="font-medium tabular-nums">{inr(r.amount)}</span> },
      { key: 'method', header: 'To', filter: 'select', sortable: true },
      { key: 'reason', header: 'Reason', width: '14rem' },
      { key: 'date', header: 'Date', sortable: true },
      { key: 'status', header: 'Status', filter: 'select', options: Object.keys(REFUND_TONE), cell: (r) => <ToneBadge value={r.status} tones={REFUND_TONE} /> },
      {
        key: 'act',
        header: '',
        align: 'end',
        exportable: false,
        hideable: false,
        cell: (r) =>
          r.status === 'Failed' || r.status === 'Pending' ? (
            <Button
              size="sm"
              variant="outline"
              tone="secondary"
              onClick={() => {
                shop.setRefundStatus(r.id, 'Processing');
                toast.success(r.status === 'Failed' ? 'Refund retried' : 'Refund approved', `${inr(r.amount)} to ${r.method}.`);
              }}
            >
              {r.status === 'Failed' ? 'Retry' : 'Approve'}
            </Button>
          ) : null,
      },
    ],
    [toast],
  );

  const submit = () => {
    const n = Number(amount);
    if (!order) return setError('Choose an order.');
    if (!n || n <= 0) return setError('Enter an amount above zero.');
    if (n > max) return setError(`You can refund at most ${inr(max)} for this order.`);
    shop.addRefund({ orderId, amount: n, method: order.payment === 'Cash on delivery' ? 'Wallet' : order.payment, reason: note ? `${reason}: ${note}` : reason, status: 'Processing', date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), reference: `RFND${Date.now().toString().slice(-8)}` });
    setOpen(false);
    toast.success('Refund started', `${inr(n)} for ${order.number}. It reaches the customer in 5 to 7 working days.`);
  };

  const done = refunds.filter((r) => r.status === 'Completed');
  return (
    <>
      <PageHeader
        title={title}
        description="Track refunds to UPI, cards, net banking and store wallet."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Refunds' }]}
        actions={
          <Button icon="refund" onClick={() => { setError(''); setOpen(true); }}>
            New refund
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Refunded" value={inrShort(done.reduce((a, r) => a + r.amount, 0))} changeLabel={`${done.length} refunds completed`} icon="refund" tone="success" />
        <StatCard label="In progress" value={num(refunds.filter((r) => r.status === 'Processing' || r.status === 'Pending').length)} icon="clock" tone="info" />
        <StatCard label="Failed" value={num(refunds.filter((r) => r.status === 'Failed').length)} changeLabel="Retry or refund to wallet" icon="alert-triangle" tone="danger" />
        <StatCard label="Average time" value="3.2 days" icon="hourglass" />
      </div>
      {refunds.some((r) => r.status === 'Failed') && (
        <Alert tone="danger" className="mb-6" title="Some refunds failed">
          The bank rejected them. Retry, or refund to the customer's store wallet instead.
        </Alert>
      )}
      <DataTable data={refunds} columns={columns} rowKey={(r) => r.id} searchable defaultPageSize={10} exportFileName="refunds" />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New refund"
        description="Refunds go back to the original payment method. Cash on delivery orders are refunded to the store wallet."
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button icon="refund" onClick={submit}>
              Refund {amount ? inr(Number(amount) || 0) : ''}
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Order">
            <Select
              value={orderId}
              onChange={(e) => {
                setOrderId(e.target.value);
                const o = getOrder(e.target.value);
                setAmount(String(o ? orderTotals(o).total : ''));
                setError('');
              }}
            >
              {paidOrders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.number} · {getCustomer(o.customerId)?.name} · {inr(orderTotals(o).total)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Amount" error={error} hint={order ? `Up to ${inr(max)} paid by ${order.payment}` : undefined}>
            <InputGroup before="₹">
              <Input
                inputMode="decimal"
                value={amount}
                invalid={!!error}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError('');
                }}
              />
            </InputGroup>
          </Field>
          <Field label="Reason">
            <Select value={reason} onChange={(e) => setReason(e.target.value)}>
              {['Item returned', 'Order cancelled', 'Damaged item', 'Late delivery', 'Price adjustment', 'Other'].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
          <Field label="Note" optional>
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </Modal>
    </>
  );
}
