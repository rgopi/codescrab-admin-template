import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { EmptyState, Progress } from '@/components/feedback/Feedback';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { inr } from '../dashboards/kit';
import { COUPONS } from '../ecommerce/data';
import { ProductImage } from '../ecommerce/shared';
import { coupon, deliveryFee, FREE_DELIVERY_FROM, productPath, setCartQty, useCart } from './cart';
import { Amounts, QtyPicker, ShopFrame } from './kit';

export default function CartPage() {
  const c = useCart();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const fee = deliveryFee('standard', c.subtotal);
  const missing = FREE_DELIVERY_FROM - c.subtotal;
  const apply = () => {
    const v = code.trim().toUpperCase();
    if (!Object.hasOwn(COUPONS, v)) return setError('This code is not valid. Try WELCOME10 or FLAT200.');
    if (!COUPONS[v]!(c.subtotal)) return setError('Your order is too small for this code.');
    coupon.set(v);
    setCode('');
    setError('');
  };
  return (
    <ShopFrame narrow>
      <h1 className="text-3xl font-bold tracking-tight text-fg">Your cart</h1>
      {!c.items.length ? (
        <EmptyState className="mt-8" icon="shopping-cart" title="Your cart is empty" description="Add something you like and it will wait for you here." actions={<Link to="/shop" className={buttonClass({})}>Go to the shop</Link>} />
      ) : (
        <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section aria-label="Items">
            <div className="mb-4 rounded-card border border-border bg-surface-muted p-4">
              <p className="mb-2 text-sm text-fg">{missing > 0 ? `Add ${inr(missing)} more for free delivery.` : 'You get free standard delivery.'}</p>
              <Progress value={Math.min(c.subtotal, FREE_DELIVERY_FROM)} max={FREE_DELIVERY_FROM} tone={missing > 0 ? 'primary' : 'success'} size="sm" label="Progress to free delivery" hideLabel />
            </div>
            <ul className="divide-y divide-border rounded-card border border-border">
              {c.items.map((i) => (
                <li key={`${i.productId}-${i.variant}`} className="flex gap-4 p-4">
                  <ProductImage product={i.product} size="lg" className="max-sm:size-16" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3">
                      <Link to={productPath(i.product)} className="font-medium text-fg hover:underline">{i.product.name}</Link>
                      <span className="font-semibold tabular-nums">{inr(i.qty * i.product.price)}</span>
                    </div>
                    <p className="text-sm text-fg-muted">{i.variant} · {inr(i.product.price)} each</p>
                    {i.qty > i.product.stock && <p role="alert" className="text-sm text-danger-soft-fg">Only {i.product.stock} left. Please lower the quantity.</p>}
                    <div className="mt-3 flex items-center gap-3">
                      <QtyPicker name={i.product.name} value={i.qty} max={Math.min(10, i.product.stock)} onChange={(n) => setCartQty(i.productId, i.variant, n)} />
                      <Button size="sm" variant="ghost" tone="secondary" onClick={() => setCartQty(i.productId, i.variant, 0)} aria-label={`Remove ${i.product.name}`}>Remove</Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section aria-label="Summary" className="grid gap-4 rounded-card border border-border p-5 lg:sticky lg:top-24">
            {c.code ? (
              <div className="flex items-center justify-between rounded-control bg-success-soft px-3 py-2 text-sm text-success-soft-fg"><span><strong>{c.code}</strong> {c.discount ? 'is applied' : 'needs a larger order'}</span><button type="button" className="font-medium underline" onClick={() => coupon.set('')}>Remove</button></div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); apply(); }} className="flex items-start gap-2">
                <Field label="Coupon" error={error} className="flex-1"><Input value={code} onChange={(e) => { setCode(e.target.value); setError(''); }} placeholder="WELCOME10" /></Field>
                <Button type="submit" variant="outline" className="mt-[1.625rem]">Apply</Button>
              </form>
            )}
            <Amounts rows={[['Items', c.subtotal], ...(c.discount ? [['Coupon', `- ${inr(c.discount)}`] as [string, string]] : []), ['Standard delivery', fee || 'Free']]} total={c.subtotal - c.discount + fee} />
            {c.saved > 0 && <p className="text-sm font-medium text-success-soft-fg">You save {inr(c.saved + c.discount)} on this order.</p>}
            {c.items.some((i) => i.qty > i.product.stock) ? <Button size="lg" disabled>Checkout</Button> : <Link to="/shop/checkout" className={buttonClass({ size: 'lg', block: true })}>Checkout</Link>}
            <Link to="/shop" className="text-center text-sm text-link hover:underline">Continue shopping</Link>
          </section>
        </div>
      )}
    </ShopFrame>
  );
}
