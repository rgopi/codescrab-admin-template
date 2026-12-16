import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Alert, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { inr } from '../../dashboards/kit';
import { getCustomer, orderTotals, PAYMENT_METHODS, shop, useCustomers, useProducts, type Order, type OrderLine, type PaymentMethod } from '../data';
import { InfoList, ProductImage } from '../shared';

const COUPONS: Record<string, (sub: number) => number> = {
  WELCOME10: (s) => Math.round(s * 0.1),
  FLAT200: (s) => (s >= 1499 ? 200 : 0),
  DIWALI25: (s) => Math.min(1000, Math.round(s * 0.25)),
};

/** Shared by Create order and Edit order. */
export function OrderForm({ order }: { order?: Order }) {
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const products = useProducts();
  const customers = useCustomers();
  const [customerId, setCustomerId] = useState(order?.customerId ?? '');
  const [lines, setLines] = useState<OrderLine[]>(order?.lines ?? []);
  const [search, setSearch] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>(order?.payment ?? 'UPI');
  const [paid, setPaid] = useState(order ? order.paymentStatus === 'Paid' : false);
  const [coupon, setCoupon] = useState(order?.coupon ?? '');
  const [couponError, setCouponError] = useState('');
  const [applied, setApplied] = useState(order?.coupon ?? '');
  const [note, setNote] = useState(order?.note ?? '');
  const [errors, setErrors] = useState<{ customer?: string; lines?: string }>({});
  const [saving, setSaving] = useState(false);

  const matches = useMemo(() => {
    const t = search.trim().toLowerCase();
    return t ? products.filter((p) => p.status === 'Active' && (p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t))).slice(0, 6) : [];
  }, [products, search]);
  const subtotal = lines.reduce((a, l) => a + l.qty * l.price, 0);
  const discount = applied ? (COUPONS[applied]?.(subtotal) ?? order?.discount ?? 0) : 0;
  const shipping = subtotal === 0 || subtotal >= 499 ? 0 : 49;
  const t = orderTotals({ lines, discount, shipping });
  const customer = getCustomer(customerId);

  const add = (id: string) => {
    const p = products.find((x) => x.id === id)!;
    setLines((ls) => {
      const i = ls.findIndex((l) => l.productId === id);
      if (i >= 0) return ls.map((l, k) => (k === i ? { ...l, qty: Math.min(l.qty + 1, p.stock) } : l));
      return [...ls, { productId: p.id, name: p.name, variant: p.variants[0]!, qty: 1, price: p.price, gst: p.gst }];
    });
    setSearch('');
    setErrors((e) => ({ ...e, lines: undefined }));
  };
  const setQty = (i: number, qty: number) => setLines((ls) => ls.map((l, k) => (k === i ? { ...l, qty: Math.max(1, Math.min(99, qty || 1)) } : l)));

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!COUPONS[code]) return setCouponError('This code is not valid. Try WELCOME10, FLAT200 or DIWALI25.');
    if (COUPONS[code]!(subtotal) === 0) return setCouponError('The order does not meet the minimum for this code.');
    setApplied(code);
    setCouponError('');
    toast.success('Coupon applied', code);
  };

  const save = async () => {
    const e = { customer: customerId ? undefined : 'Choose a customer.', lines: lines.length ? undefined : 'Add at least one product.' };
    setErrors(e);
    if (e.customer || e.lines) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    const base = order ?? { ...shop.newOrder(), daysAgo: 0, status: 'Pending' as const, channel: 'Website' as const, carrier: 'Delhivery', awb: '—', history: [{ status: 'Order placed', at: shop.newOrder().date, note: 'Created by staff' }] };
    const saved: Order = { ...base, customerId, lines, discount, shipping, coupon: applied || undefined, payment, paymentStatus: paid ? 'Paid' : 'Pending', note };
    shop.saveOrder(saved);
    setSaving(false);
    toast.success(order ? 'Order updated' : 'Order created', saved.number);
    navigate(`/ecommerce/orders/details?id=${saved.id}`);
  };

  const discard = async () => {
    if (!lines.length || (await dialogs.confirm({ title: 'Discard this order?', message: 'The items you added will be lost.', confirmLabel: 'Discard' }))) navigate(-1);
  };

  return (
    <>
      <PageHeader
        title={order ? `Edit order ${order.number}` : 'Create order'}
        description={order ? 'Change items, payment or the coupon. The customer is told about changes.' : 'For phone, WhatsApp and in-store orders.'}
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Orders', to: '/ecommerce/orders/list' }, { label: order ? 'Edit' : 'Create' }]}
        actions={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => void discard()}>
              Cancel
            </Button>
            <Button icon="check" loading={saving} loadingText="Saving" onClick={() => void save()}>
              {order ? 'Save changes' : 'Create order'}
            </Button>
          </>
        }
      />
      {order && order.status !== 'Pending' && order.status !== 'Processing' && (
        <Alert tone="warning" className="mb-6" title={`This order is ${order.status.toLowerCase()}`}>
          Item changes may need a new shipment or a refund.
        </Alert>
      )}
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Products">
            <Field label="Add a product" error={errors.lines}>
              <Input icon="search" placeholder="Search by name or SKU" value={search} onChange={(e) => setSearch(e.target.value)} invalid={!!errors.lines} />
            </Field>
            {matches.length > 0 && (
              <ul className="mt-2 divide-y divide-border rounded-card border border-border" aria-label="Matching products">
                {matches.map((p) => (
                  <li key={p.id}>
                    <button type="button" disabled={p.stock === 0} onClick={() => add(p.id)} className="flex w-full items-center gap-3 px-3 py-2 text-start hover:bg-surface-muted disabled:opacity-50">
                      <ProductImage product={p} size="xs" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-fg">{p.name}</span>
                        <span className="block text-xs text-fg-muted">
                          {p.sku} · {p.stock ? `${p.stock} in stock` : 'Out of stock'}
                        </span>
                      </span>
                      <span className="text-sm font-medium tabular-nums">{inr(p.price)}</span>
                      <Icon name="plus" size={16} className="text-primary" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {lines.length === 0 ? (
              <EmptyState compact icon="shopping-cart" title="No products yet" description="Search above to add products to this order." className="mt-4" />
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {lines.map((l, i) => {
                  const p = products.find((x) => x.id === l.productId);
                  return (
                    <li key={l.productId + i} className="flex flex-wrap items-center gap-3 py-3">
                      <ProductImage product={p ?? { category: 'electronics', name: l.name }} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-fg">{l.name}</p>
                        {p && p.variants.length > 1 ? (
                          <Select aria-label={`Variant of ${l.name}`} size="sm" value={l.variant} onChange={(e) => setLines((ls) => ls.map((x, k) => (k === i ? { ...x, variant: e.target.value } : x)))} className="mt-1 w-32">
                            {p.variants.map((v) => (
                              <option key={v}>{v}</option>
                            ))}
                          </Select>
                        ) : (
                          <p className="text-xs text-fg-muted">{l.variant}</p>
                        )}
                      </div>
                      <div className="flex items-center rounded-control border border-border">
                        <button type="button" aria-label="Decrease quantity" className="grid size-8 place-items-center text-fg-muted hover:text-fg" onClick={() => setQty(i, l.qty - 1)}>
                          <Icon name="minus" size={14} />
                        </button>
                        <input aria-label={`Quantity of ${l.name}`} inputMode="numeric" value={l.qty} onChange={(e) => setQty(i, Number(e.target.value))} className="w-10 bg-transparent text-center text-sm tabular-nums outline-none" />
                        <button type="button" aria-label="Increase quantity" className="grid size-8 place-items-center text-fg-muted hover:text-fg" onClick={() => setQty(i, l.qty + 1)}>
                          <Icon name="plus" size={14} />
                        </button>
                      </div>
                      <span className="w-24 text-end font-medium tabular-nums">{inr(l.qty * l.price)}</span>
                      <Button size="sm" variant="ghost" tone="danger" iconOnly icon="trash" aria-label={`Remove ${l.name}`} onClick={() => setLines((ls) => ls.filter((_, k) => k !== i))} />
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          <Card title="Payment">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Method">
                <Select value={payment} onChange={(e) => setPayment(e.target.value as PaymentMethod)}>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Status">
                <Select value={paid ? 'Paid' : 'Pending'} onChange={(e) => setPaid(e.target.value === 'Paid')}>
                  <option>Pending</option>
                  <option>Paid</option>
                </Select>
              </Field>
              <Field label="Coupon" optional error={couponError} className="sm:col-span-2">
                <div className="flex gap-2">
                  <Input value={coupon} invalid={!!couponError} onChange={(e) => setCoupon(e.target.value)} placeholder="WELCOME10" className="flex-1" />
                  {applied ? (
                    <Button
                      variant="outline"
                      tone="secondary"
                      onClick={() => {
                        setApplied('');
                        setCoupon('');
                      }}
                    >
                      Remove
                    </Button>
                  ) : (
                    <Button variant="outline" tone="secondary" onClick={applyCoupon} disabled={!coupon.trim() || !lines.length}>
                      Apply
                    </Button>
                  )}
                </div>
              </Field>
              <Field label="Note" optional className="sm:col-span-2">
                <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Gift wrap, delivery instructions" />
              </Field>
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Customer">
            <Field label="Customer" error={errors.customer}>
              <Select
                value={customerId}
                invalid={!!errors.customer}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  setErrors((x) => ({ ...x, customer: undefined }));
                }}
              >
                <option value="">Choose a customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}, {c.city}
                  </option>
                ))}
              </Select>
            </Field>
            {customer && (
              <div className="mt-4 flex gap-3 text-sm">
                <Avatar name={customer.name} size="sm" />
                <div className="text-fg-muted">
                  <p className="font-medium text-fg">{customer.name}</p>
                  <p>{customer.email}</p>
                  <p>{customer.addresses[0]?.line1}, {customer.city}</p>
                </div>
              </div>
            )}
            <Button variant="link" size="sm" className="mt-3" onClick={() => navigate('/ecommerce/customers/add')}>
              Add a new customer
            </Button>
          </Card>
          <Card title="Summary">
            <InfoList
              items={[
                [`Subtotal (${t.items} ${t.items === 1 ? 'item' : 'items'})`, inr(t.subtotal)],
                ['Discount', discount ? `− ${inr(discount)}` : '—'],
                ['Shipping', shipping ? inr(shipping) : 'Free'],
                ['GST included', inr(t.gst, 2)],
                [<span key="l" className="font-semibold text-fg">Total</span>, <span key="v" className="text-lg font-semibold">{inr(t.total)}</span>],
              ]}
            />
            <p className="mt-3 text-xs text-fg-muted">Free shipping on orders of ₹499 or more.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
