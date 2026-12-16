import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { inr, inrShort, num } from '../../dashboards/kit';
import { getCustomer, getOrder, shop, useReturns, type ReturnRequest, type ReturnStatus } from '../data';
import { statGrid, ToneBadge } from '../shared';

export const RETURN_TONE = { Requested: 'warning', Approved: 'info', 'Picked up': 'primary', Received: 'primary', Refunded: 'success', Rejected: 'danger' } as const;
/** What can happen next for each return status. */
const NEXT: Record<ReturnStatus, ReturnStatus[]> = {
  Requested: ['Approved', 'Rejected'],
  Approved: ['Picked up'],
  'Picked up': ['Received'],
  Received: ['Refunded'],
  Refunded: [],
  Rejected: [],
};

export default function ReturnsPage() {
  const returns = useReturns();
  const toast = useToast();
  const dialogs = useDialogs();
  const [, force] = useState(0);

  const move = async (r: ReturnRequest, status: ReturnStatus) => {
    if (status === 'Rejected') {
      const reason = await dialogs.prompt({ title: 'Reject this return?', label: 'Reason, shown to the customer', defaultValue: 'Outside the 7-day return window', confirmLabel: 'Reject', validate: (v) => (v.trim() ? undefined : 'Enter a reason.') });
      if (reason == null) return;
    }
    if (status === 'Refunded') {
      const order = getOrder(r.orderId)!;
      shop.addRefund({ orderId: r.orderId, amount: r.amount, method: order.payment, reason: `Return: ${r.reason}`, status: 'Processing', date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), reference: `RFND${Date.now().toString().slice(-8)}` });
    }
    shop.setReturnStatus(r.id, status);
    force((n) => n + 1);
    toast.success(`Return ${status.toLowerCase()}`, status === 'Refunded' ? `${inr(r.amount)} refund started.` : undefined);
  };

  const columns = useMemo<DataColumn<ReturnRequest>[]>(
    () => [
      { key: 'id', header: 'Return', cell: (r) => <span className="font-medium text-fg">RMA-{r.id.slice(1).padStart(4, '0')}</span> },
      {
        key: 'order',
        header: 'Order',
        accessor: (r) => getOrder(r.orderId)?.number,
        cell: (r) => (
          <Link to={`/ecommerce/orders/details?id=${r.orderId}`} onClick={(e) => e.stopPropagation()} className="text-link hover:underline">
            {getOrder(r.orderId)?.number}
          </Link>
        ),
      },
      { key: 'customer', header: 'Customer', sortable: true, accessor: (r) => getCustomer(getOrder(r.orderId)?.customerId ?? null)?.name },
      { key: 'productName', header: 'Product', sortable: true, width: '14rem' },
      { key: 'reason', header: 'Reason', filter: 'select', sortable: true },
      { key: 'resolution', header: 'Wants', filter: 'select' },
      { key: 'amount', header: 'Amount', align: 'end', sortable: true, cell: (r) => inr(r.amount) },
      { key: 'requested', header: 'Requested', sortable: true, defaultHidden: true },
      { key: 'status', header: 'Status', filter: 'select', options: Object.keys(RETURN_TONE), cell: (r) => <ToneBadge value={r.status} tones={RETURN_TONE} /> },
      {
        key: 'act',
        header: 'Next step',
        align: 'end',
        exportable: false,
        cell: (r) =>
          NEXT[r.status].length === 0 ? (
            <span className="text-xs text-fg-subtle">Closed</span>
          ) : (
            <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex">
              <Dropdown
                placement="bottom-end"
                items={NEXT[r.status].map((s) => ({ id: s, label: s === 'Approved' ? 'Approve' : s === 'Rejected' ? 'Reject' : s === 'Picked up' ? 'Mark picked up' : s === 'Received' ? 'Mark received' : 'Refund', danger: s === 'Rejected', onSelect: () => void move(r, s) }))}
                trigger={(p) => (
                  <Button {...p} size="sm" variant="outline" tone="secondary" iconEnd="chevron-down">
                    Update
                  </Button>
                )}
              />
            </span>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const open = returns.filter((r) => NEXT[r.status].length > 0);
  return (
    <>
      <PageHeader title="Returns" description="Approve returns, book pickups and refund once items are back." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Orders', to: '/ecommerce/orders/list' }, { label: 'Returns' }]} />
      <div className={statGrid}>
        <StatCard label="Open returns" value={num(open.length)} icon="return-box" tone="warning" />
        <StatCard label="Waiting for approval" value={num(returns.filter((r) => r.status === 'Requested').length)} icon="clock" tone="info" />
        <StatCard label="Value in returns" value={inrShort(open.reduce((a, r) => a + r.amount, 0))} icon="rupee" />
        <StatCard label="Return rate" value="3.8%" changeLabel="Of delivered orders, 30 days" icon="refresh" tone="danger" />
      </div>
      <DataTable data={returns} columns={columns} rowKey={(r) => r.id} searchable defaultPageSize={10} exportFileName="returns" />
    </>
  );
}
