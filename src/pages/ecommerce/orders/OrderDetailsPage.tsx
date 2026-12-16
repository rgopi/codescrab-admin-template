import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar, Timeline } from '@/components/data/Display';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { inr } from '../../dashboards/kit';
import { getCustomer, getProduct, ORDER_STATUSES, orderTotals, SELLER_STATE, shop, useOrders, type OrderStatus } from '../data';
import { InfoList, OrderStatusBadge, PaymentBadge, ProductImage } from '../shared';

export default function OrderDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const orders = useOrders();
  const order = orders.find((o) => o.id === params.get('id')) ?? orders[0]!;
  const customer = getCustomer(order.customerId);
  const address = customer?.addresses[0];
  const t = orderTotals(order);
  const intra = customer?.state === SELLER_STATE;
  const [statusOpen, setStatusOpen] = useState(false);
  const [next, setNext] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState('');
  const closed = order.status === 'Cancelled' || order.status === 'Returned';

  const cancel = async () => {
    const reason = await dialogs.prompt({ title: `Cancel order ${order.number}?`, label: 'Reason, shown to the customer', defaultValue: 'Out of stock', confirmLabel: 'Cancel order', validate: (v) => (v.trim().length < 3 ? 'Enter a reason.' : undefined) });
    if (reason == null) return;
    shop.setOrderStatus([order.id], 'Cancelled', reason);
    toast.success('Order cancelled', order.paymentStatus === 'Paid' ? 'A refund has been started.' : undefined);
  };

  return (
    <>
      <PageHeader
        title={`Order ${order.number}`}
        description={`Placed ${order.date} on ${order.channel}`}
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Orders', to: '/ecommerce/orders/list' }, { label: order.number }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="printer" onClick={() => navigate(`/ecommerce/sales/invoices?order=${order.id}`)}>
              Invoice
            </Button>
            <Button variant="outline" tone="secondary" icon="edit" disabled={closed} onClick={() => navigate(`/ecommerce/orders/edit?id=${order.id}`)}>
              Edit
            </Button>
            <Dropdown
              placement="bottom-end"
              items={[
                { id: 'track', label: 'Track shipment', icon: 'truck', onSelect: () => navigate(`/ecommerce/orders/tracking?id=${order.id}`) },
                { id: 'refund', label: 'Issue refund', icon: 'refund', disabled: order.paymentStatus !== 'Paid', onSelect: () => navigate(`/ecommerce/orders/refunds?order=${order.id}`) },
                { id: 'dup', label: 'Copy order number', icon: 'copy', onSelect: () => void navigator.clipboard?.writeText(order.number).then(() => toast.success('Copied', order.number)) },
                { type: 'divider', id: 'd' },
                { id: 'cancel', label: 'Cancel order', icon: 'ban', danger: true, disabled: closed || order.status === 'Delivered', onSelect: () => void cancel() },
              ]}
              trigger={(p) => (
                <Button {...p} variant="outline" tone="secondary" iconOnly icon="dots-vertical" aria-label="More actions" />
              )}
            />
            <Button icon="refresh" disabled={closed} onClick={() => { setNext(order.status); setStatusOpen(true); }}>
              Update status
            </Button>
          </>
        }
      />
      {order.status === 'Cancelled' && (
        <Alert tone="danger" className="mb-6" title="This order was cancelled">
          {order.history.at(-1)?.note}
        </Alert>
      )}
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Items" actions={<OrderStatusBadge status={order.status} />} flush>
            <ul className="divide-y divide-border">
              {order.lines.map((l, i) => {
                const p = getProduct(l.productId);
                return (
                  <li key={i} className="flex items-center gap-3 px-5 py-4">
                    <ProductImage product={p ?? { category: 'electronics', name: l.name }} />
                    <div className="min-w-0 flex-1">
                      <Link to={`/ecommerce/products/details?id=${l.productId}`} className="font-medium text-fg hover:text-link">
                        {l.name}
                      </Link>
                      <p className="text-xs text-fg-muted">
                        {l.variant} · {p?.sku} · GST {l.gst}%<span className="sm:hidden"> · {l.qty} × {inr(l.price)}</span>
                      </p>
                    </div>
                    <span className="hidden text-sm text-fg-muted tabular-nums sm:inline">
                      {l.qty} × {inr(l.price)}
                    </span>
                    <span className="text-end font-medium text-fg tabular-nums sm:w-24">{inr(l.qty * l.price)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-border px-5 py-4">
              <InfoList
                className="ms-auto max-w-sm"
                items={[
                  [`Subtotal (${t.items} ${t.items === 1 ? 'item' : 'items'})`, inr(t.subtotal)],
                  ...(order.discount ? ([[`Discount ${order.coupon ? `(${order.coupon})` : ''}`, `− ${inr(order.discount)}`]] as [string, string][]) : []),
                  ['Shipping', order.shipping ? inr(order.shipping) : 'Free'],
                  ...(intra
                    ? ([
                        ['CGST (included)', inr(t.gst / 2, 2)],
                        ['SGST (included)', inr(t.gst / 2, 2)],
                      ] as [string, string][])
                    : ([['IGST (included)', inr(t.gst, 2)]] as [string, string][])),
                  [<span key="t" className="font-semibold text-fg">Total</span>, <span key="v" className="text-lg font-semibold">{inr(t.total)}</span>],
                ]}
              />
            </div>
          </Card>
          <Card title="Timeline">
            <Timeline
              events={[...order.history].reverse().map((h, i) => ({
                id: String(i),
                title: h.status,
                time: h.at,
                description: h.note,
                icon: h.status === 'Delivered' ? 'package-check' : h.status === 'Cancelled' ? 'ban' : h.status === 'Returned' ? 'return-box' : h.status.includes('deliver') || h.status === 'Shipped' ? 'truck' : 'check',
                tone: h.status === 'Cancelled' ? 'danger' : i === 0 ? 'primary' : 'success',
              }))}
            />
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Customer">
            {customer && (
              <>
                <Link to={`/ecommerce/customers/details?id=${customer.id}`} className="flex items-center gap-3 rounded-lg hover:bg-surface-muted">
                  <Avatar name={customer.name} />
                  <span>
                    <span className="block font-medium text-fg">{customer.name}</span>
                    <span className="block text-xs text-fg-muted">{customer.orders} orders</span>
                  </span>
                </Link>
                <ul className="mt-4 space-y-2 text-sm text-fg-muted">
                  <li className="flex items-center gap-2">
                    <Icon name="mail" size={16} /> {customer.email}
                  </li>
                  <li className="flex items-center gap-2">
                    <Icon name="phone" size={16} /> {customer.phone}
                  </li>
                </ul>
              </>
            )}
          </Card>
          <Card title="Shipping address">
            {address && (
              <address className="text-sm not-italic text-fg-muted">
                <span className="font-medium text-fg">{customer?.name}</span>
                <br />
                {address.line1}
                <br />
                {address.city}, {address.state} {address.pin}
              </address>
            )}
            <InfoList className="mt-4" items={[['Carrier', order.carrier], ['AWB', order.awb]]} />
            <Button variant="link" size="sm" className="mt-2" onClick={() => navigate(`/ecommerce/orders/tracking?id=${order.id}`)}>
              Track shipment
            </Button>
          </Card>
          <Card title="Payment">
            <InfoList items={[['Method', order.payment], ['Status', <PaymentBadge key="p" status={order.paymentStatus} />], ['Amount', inr(t.total)]]} />
          </Card>
        </div>
      </div>
      <Modal
        open={statusOpen}
        onClose={() => setStatusOpen(false)}
        title="Update order status"
        size="sm"
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setStatusOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={next === order.status}
              onClick={() => {
                shop.setOrderStatus([order.id], next, note || undefined);
                setStatusOpen(false);
                setNote('');
                toast.success('Status updated', `${order.number} is now ${next.toLowerCase()}.`);
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Status">
            <Select value={next} onChange={(e) => setNext(e.target.value as OrderStatus)}>
              {ORDER_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
          <Field label="Note for the timeline" optional>
            <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </Modal>
    </>
  );
}
