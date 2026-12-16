import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Logo } from '@/components/navigation/Logo';
import { useToast } from '@/components/feedback/Toast';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { inr, inrShort, num } from '../../dashboards/kit';
import { getCustomer, getProduct, orderTotals, SELLER_STATE, useOrders, type Order } from '../data';
import { PaymentBadge, statGrid } from '../shared';

/** The seller details printed on invoices. Replace with your own. */
export const SELLER = {
  name: 'Your Company/Business Name',
  address: '4th Floor, Tech Park, Outer Ring Road, Bengaluru, Karnataka 560103',
  gstin: '29ABCDE1234F1Z5',
  email: 'billing@yourdomain.com',
  phone: '+91 9876XXXXXX',
  website: 'https://yourdomain.com',
};

const invoiceNo = (o: Order) => `INV/26-27/${o.number.slice(3)}`;

export function Invoice({ order }: { order: Order }) {
  const c = getCustomer(order.customerId);
  const a = c?.addresses[0];
  const t = orderTotals(order);
  const intra = c?.state === SELLER_STATE;
  return (
    <article className="print-area text-sm text-fg" aria-label={`Invoice ${invoiceNo(order)}`}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <Logo />
          <p className="mt-3 font-semibold">{SELLER.name}</p>
          <p className="max-w-xs text-fg-muted">{SELLER.address}</p>
          <p className="text-fg-muted">GSTIN {SELLER.gstin}</p>
        </div>
        <div className="text-end">
          <p className="text-xl font-bold uppercase tracking-wide">Tax invoice</p>
          <p className="mt-1 text-fg-muted">{invoiceNo(order)}</p>
          <p className="text-fg-muted">Date {order.date.split(',')[0]}</p>
          <p className="text-fg-muted">Order {order.number}</p>
        </div>
      </header>
      <div className="grid gap-4 border-b border-border py-5 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-fg-muted">Bill to</p>
          <p className="mt-1 font-medium">{c?.name}</p>
          <p className="text-fg-muted">
            {a?.line1}, {a?.city}, {a?.state} {a?.pin}
          </p>
          <p className="text-fg-muted">{c?.email}</p>
        </div>
        <div className="sm:text-end">
          <p className="text-xs font-semibold uppercase text-fg-muted">Place of supply</p>
          <p className="mt-1 font-medium">{c?.state}</p>
          <p className="text-fg-muted">Payment: {order.payment}</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-start">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-fg-muted">
              <th className="py-2 text-start font-semibold">Item</th>
              <th className="py-2 text-start font-semibold">HSN</th>
              <th className="py-2 text-end font-semibold">Qty</th>
              <th className="py-2 text-end font-semibold">Rate</th>
              <th className="py-2 text-end font-semibold">GST</th>
              <th className="py-2 text-end font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.lines.map((l, i) => (
              <tr key={i} className="border-b border-border">
                <td className="py-2">
                  {l.name}
                  <span className="block text-xs text-fg-muted">{l.variant}</span>
                </td>
                <td className="py-2">{getProduct(l.productId)?.hsn ?? '—'}</td>
                <td className="py-2 text-end tabular-nums">{l.qty}</td>
                <td className="py-2 text-end tabular-nums">{inr(l.price)}</td>
                <td className="py-2 text-end tabular-nums">{l.gst}%</td>
                <td className="py-2 text-end tabular-nums">{inr(l.qty * l.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ms-auto mt-4 grid max-w-xs gap-1.5">
        {[
          ['Subtotal', inr(t.subtotal)],
          ...(order.discount ? [['Discount', `− ${inr(order.discount)}`]] : []),
          ['Shipping', order.shipping ? inr(order.shipping) : 'Free'],
          ...(intra ? [['CGST (included)', inr(t.gst / 2, 2)], ['SGST (included)', inr(t.gst / 2, 2)]] : [['IGST (included)', inr(t.gst, 2)]]),
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <dt className="text-fg-muted">{k}</dt>
            <dd className="tabular-nums">{v}</dd>
          </div>
        ))}
        <div className="mt-1 flex justify-between border-t border-border pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd className="tabular-nums">{inr(t.total)}</dd>
        </div>
      </dl>
      <footer className="mt-6 border-t border-border pt-4 text-xs text-fg-muted">
        Prices include GST. This is a computer-generated invoice and needs no signature. Questions? {SELLER.email} · {SELLER.website.replace('https://', '')}
      </footer>
    </article>
  );
}

export default function InvoicesPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const orders = useOrders();
  const billable = useMemo(() => orders.filter((o) => o.status !== 'Cancelled'), [orders]);
  const current = billable.find((o) => o.id === params.get('order'));

  const columns = useMemo<DataColumn<Order>[]>(
    () => [
      { key: 'inv', header: 'Invoice', accessor: invoiceNo, cell: (o) => <span className="font-medium text-fg">{invoiceNo(o)}</span> },
      { key: 'number', header: 'Order', sortable: true },
      { key: 'customer', header: 'Customer', sortable: true, accessor: (o) => getCustomer(o.customerId)?.name },
      { key: 'date', header: 'Date', sortable: true, accessor: (o) => -o.daysAgo, cell: (o) => o.date.split(',')[0] },
      { key: 'gst', header: 'GST', align: 'end', accessor: (o) => orderTotals(o).gst, cell: (o) => inr(orderTotals(o).gst, 2) },
      { key: 'total', header: 'Total', align: 'end', sortable: true, accessor: (o) => orderTotals(o).total, cell: (o) => <span className="font-medium">{inr(orderTotals(o).total)}</span> },
      { key: 'paymentStatus', header: 'Payment', filter: 'select', cell: (o) => <PaymentBadge status={o.paymentStatus} /> },
    ],
    [],
  );
  const total = billable.reduce((a, o) => a + orderTotals(o).total, 0);
  const due = billable.filter((o) => o.paymentStatus === 'Pending');

  return (
    <>
      <PageHeader title="Invoices" description="GST invoices for every order. Click a row to view, print or send it." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Sales and finance' }, { label: 'Invoices' }]} />
      <div className={statGrid}>
        <StatCard label="Invoices" value={num(billable.length)} icon="invoice" />
        <StatCard label="Invoiced" value={inrShort(total)} icon="rupee" tone="success" />
        <StatCard label="Awaiting payment" value={inrShort(due.reduce((a, o) => a + orderTotals(o).total, 0))} changeLabel={`${due.length} cash on delivery`} icon="clock" tone="warning" />
        <StatCard label="GST invoiced" value={inrShort(billable.reduce((a, o) => a + orderTotals(o).gst, 0))} icon="receipt" tone="info" />
      </div>
      <DataTable
        data={billable}
        columns={columns}
        rowKey={(o) => o.id}
        searchable
        selectable
        defaultPageSize={10}
        exportFileName="invoices"
        onRowClick={(o) => setParams({ order: o.id })}
        bulkActions={(rows, clear) => (
          <Button size="sm" variant="outline" tone="secondary" icon="mail" onClick={() => { toast.success('Invoices emailed', `${rows.length} customers will get their invoice.`); clear(); }}>
            Email invoices
          </Button>
        )}
      />
      <Modal
        open={!!current}
        onClose={() => setParams({})}
        size="xl"
        title={current ? invoiceNo(current) : ''}
        footer={
          <>
            <Button variant="outline" tone="secondary" icon="mail" onClick={() => toast.success('Invoice emailed', getCustomer(current!.customerId)?.email)}>
              Email
            </Button>
            <Button icon="printer" onClick={() => window.print()}>
              Print or save as PDF
            </Button>
          </>
        }
      >
        {current && <Invoice order={current} />}
      </Modal>
    </>
  );
}
