import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { EmptyState } from '@/components/feedback/Feedback';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Stepper } from '@/components/navigation/Stepper';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { newId } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { INDIAN_STATES, shop, useCustomers, type PaymentMethod } from '../ecommerce/data';
import { InfoList } from '../ecommerce/shared';
import { cart, coupon, DELIVERY, deliveryFee, useCart, type DeliveryId } from './cart';
import { Amounts, ShopFrame } from './kit';

const PAY: { id: PaymentMethod; text: string; icon: string }[] = [
  { id: 'UPI', text: 'Pay with any UPI app', icon: 'qr-code' },
  { id: 'Card', text: 'You enter the card on the page of the payment provider', icon: 'credit-card' },
  { id: 'Net banking', text: 'Choose your bank on the next page', icon: 'building' },
  { id: 'Cash on delivery', text: 'Pay when the parcel arrives', icon: 'wallet' },
];

function Option({ name, checked, onChange, icon, title, text, end }: { name: string; checked: boolean; onChange: () => void; icon: string; title: string; text: string; end?: string }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-3 rounded-card border p-4 has-focus-visible:ring-2 has-focus-visible:ring-ring', checked ? 'border-primary bg-primary-soft' : 'border-border hover:border-border-strong')}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="size-4 accent-primary" />
      <Icon name={icon} className="text-fg-muted" />
      <span className="min-w-0 flex-1"><span className="block font-medium text-fg">{title}</span><span className="block text-sm text-fg-muted">{text}</span></span>
      {end && <span className="font-medium tabular-nums">{end}</span>}
    </label>
  );
}

export default function CheckoutPage() {
  const c = useCart();
  const customers = useCustomers();
  const [step, setStep] = useState(0);
  const [delivery, setDelivery] = useState<DeliveryId>('standard');
  const [pay, setPay] = useState<PaymentMethod>('UPI');
  const [placed, setPlaced] = useState<{ id: string; number: string; total: number; email: string } | null>(null);
  const form = useForm(
    { name: '', email: '', phone: '', line1: '', city: '', state: '', pin: '' },
    {
      name: [rules.required('Enter your name.')],
      email: [rules.required('Enter your email.'), rules.email()],
      phone: [rules.required('Enter your mobile number.'), rules.phoneIN()],
      line1: [rules.required('Enter your address.')],
      city: [rules.required('Enter your city.')],
      state: [rules.required('Choose your state.')],
      pin: [rules.required('Enter your PIN code.'), rules.pattern(/^[1-9]\d{5}$/, 'A PIN code has 6 digits.')],
    },
  );
  const v = form.values;
  const fee = deliveryFee(delivery, c.subtotal);
  const total = c.subtotal - c.discount + fee;

  const place = async () => {
    // Send the order to your server and open the payment page here.
    await new Promise((r) => setTimeout(r, 600));
    const known = customers.find((x) => x.email.toLowerCase() === v.email.trim().toLowerCase());
    const id = known?.id ?? shop.newCustomerId();
    const address = { id: newId('a'), label: 'Home', line1: v.line1.trim(), city: v.city.trim(), state: v.state, pin: v.pin, isDefault: !known };
    const base = known ?? { id, name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), city: address.city, state: v.state, group: 'Retail', orders: 0, spent: 0, joined: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), status: 'Active' as const, addresses: [], marketing: false };
    shop.saveCustomer({ ...base, orders: base.orders + 1, spent: base.spent + total, addresses: [...base.addresses, address] });
    const o = shop.newOrder();
    shop.saveOrder({
      ...o, customerId: id, daysAgo: 0, shipping: fee, discount: c.discount, coupon: c.code || undefined, status: 'Pending', payment: pay, paymentStatus: pay === 'Cash on delivery' ? 'Pending' : 'Paid', channel: 'Website', carrier: 'Delhivery', awb: '—',
      lines: c.items.map((i) => ({ productId: i.productId, name: i.product.name, variant: i.variant, qty: i.qty, price: i.product.price, gst: i.product.gst })),
      history: [{ status: 'Order placed', at: o.date }],
    });
    c.items.forEach((i) => shop.adjustStock(i.productId, -i.qty));
    setPlaced({ id: o.id, number: o.number, total, email: v.email.trim() });
    cart.set([]);
    coupon.set('');
    window.scrollTo(0, 0);
  };
  const [placing, setPlacing] = useState(false);

  if (placed)
    return (
      <ShopFrame narrow>
        <div className="mx-auto max-w-lg py-10 text-center">
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success-soft-fg"><Icon name="check" size={32} /></span>
          <h1 className="mt-5 text-3xl font-bold text-fg">Thank you for your order</h1>
          <p className="mt-2 text-fg-muted">Order {placed.number} for {inr(placed.total)} is placed. We will send updates to {placed.email}.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/shop" className={buttonClass({})}>Continue shopping</Link>
            <Link to={`/ecommerce/orders/details?id=${placed.id}`} className={buttonClass({ variant: 'outline' })}>See it in the admin</Link>
          </div>
        </div>
      </ShopFrame>
    );
  if (!c.items.length)
    return (
      <ShopFrame narrow>
        <EmptyState heading="h1" icon="shopping-cart" title="Your cart is empty" description="Add a product before you check out." actions={<Link to="/shop" className={buttonClass({})}>Go to the shop</Link>} />
      </ShopFrame>
    );
  const field = (k: keyof typeof v, label: string, props: { type?: string; autoComplete?: string; inputMode?: 'numeric' | 'tel' | 'email'; maxLength?: number } = {}, className?: string) => (
    <Field label={label} required error={form.error(k)} className={className}><Input {...form.bind(k)} {...props} /></Field>
  );
  return (
    <ShopFrame narrow>
      <h1 className="text-3xl font-bold tracking-tight text-fg">Checkout</h1>
      <Stepper className="mt-6" current={step} onStepClick={setStep} steps={[{ id: 'address', title: 'Address' }, { id: 'delivery', title: 'Delivery' }, { id: 'payment', title: 'Payment' }]} />
      <div className="mt-8 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          {step === 0 && (
            <form noValidate onSubmit={form.handleSubmit(() => setStep(1))} className="grid gap-4 sm:grid-cols-2">
              {field('name', 'Full name', { autoComplete: 'name' }, 'sm:col-span-2')}
              {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
              {field('phone', 'Mobile number', { type: 'tel', autoComplete: 'tel' })}
              {field('line1', 'Address', { autoComplete: 'street-address' }, 'sm:col-span-2')}
              {field('city', 'City', { autoComplete: 'address-level2' })}
              {field('pin', 'PIN code', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })}
              <Field label="State" required error={form.error('state')} className="sm:col-span-2">
                <Select {...form.bind('state')} autoComplete="address-level1"><option value="">Choose a state</option>{INDIAN_STATES.map((s) => <option key={s}>{s}</option>)}</Select>
              </Field>
              <div className="sm:col-span-2"><Button type="submit" size="lg">Continue to delivery</Button></div>
            </form>
          )}
          {step === 1 && (
            <fieldset className="grid gap-3">
              <legend className="mb-3 text-lg font-semibold text-fg">How fast do you need it?</legend>
              {DELIVERY.map((d) => <Option key={d.id} name="delivery" checked={delivery === d.id} onChange={() => setDelivery(d.id)} icon={d.id === 'express' ? 'zap' : 'truck'} title={d.label} text={d.text} end={deliveryFee(d.id, c.subtotal) ? inr(deliveryFee(d.id, c.subtotal)) : 'Free'} />)}
              <div className="mt-3 flex gap-3"><Button variant="outline" size="lg" onClick={() => setStep(0)}>Back</Button><Button size="lg" onClick={() => setStep(2)}>Continue to payment</Button></div>
            </fieldset>
          )}
          {step === 2 && (
            <>
              <InfoList className="mb-6 rounded-card border border-border p-4" items={[['Deliver to', `${v.name}, ${v.line1}, ${v.city} ${v.pin}`], ['Contact', `${v.email}, ${v.phone}`], ['Delivery', DELIVERY.find((d) => d.id === delivery)!.label]]} />
              <fieldset className="grid gap-3">
                <legend className="mb-3 text-lg font-semibold text-fg">How do you want to pay?</legend>
                {PAY.map((p) => <Option key={p.id} name="payment" checked={pay === p.id} onChange={() => setPay(p.id)} icon={p.icon} title={p.id} text={p.text} />)}
              </fieldset>
              <div className="mt-6 flex gap-3">
                <Button variant="outline" size="lg" disabled={placing} onClick={() => setStep(1)}>Back</Button>
                <Button size="lg" loading={placing} loadingText="Placing your order" onClick={() => { setPlacing(true); void place(); }}>{pay === 'Cash on delivery' ? 'Place order' : `Pay ${inr(total)}`}</Button>
              </div>
              <p className="mt-3 text-sm text-fg-muted">This is a demo. No payment is taken.</p>
            </>
          )}
        </div>
        <section aria-label="Your order" className="rounded-card border border-border p-5 lg:sticky lg:top-24">
          <h2 className="mb-3 font-semibold text-fg">Your order</h2>
          <ul className="mb-4 grid gap-2 border-b border-border pb-4 text-sm">{c.items.map((i) => <li key={`${i.productId}-${i.variant}`} className="flex justify-between gap-3"><span className="text-fg-muted">{i.qty} × {i.product.name}</span><span className="tabular-nums">{inr(i.qty * i.product.price)}</span></li>)}</ul>
          <Amounts rows={[['Items', c.subtotal], ...(c.discount ? [['Coupon', `- ${inr(c.discount)}`] as [string, string]] : []), ['Delivery', fee || 'Free']]} total={total} />
        </section>
      </div>
    </ShopFrame>
  );
}
