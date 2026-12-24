import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '@/components/feedback/Toast';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import type { Product } from '../ecommerce/data';
import { Price, ProductImage } from '../ecommerce/shared';
import { LandingFrame } from '../landing/kit';
import { addToCart, productPath, toggleWish, useCart, wishlist } from './cart';

/** Page frame of the store: navigation with the cart, and the footer. */
export function ShopFrame({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  const { count } = useCart();
  return (
    <LandingFrame
      brand={{ name: 'Your store', icon: 'shopping-bag' }}
      links={[{ id: 'shop', label: 'Shop', href: '/shop' }, { id: 'wishlist', label: 'Wishlist', href: '/shop?show=wishlist' }, { id: 'admin', label: 'Orders in admin', href: '/ecommerce/orders/list' }]}
      actions={
        <Link to="/shop/cart" aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`} className={cn(buttonClass({ size: 'sm' }), 'relative')}>
          <Icon name="shopping-cart" size={17} />
          <span className="tabular-nums">{count}</span>
        </Link>
      }
      footer={[
        { title: 'Shop', links: [['All products', '/shop'], ['Wishlist', '/shop?show=wishlist'], ['Cart', '/shop/cart']] },
        { title: 'Help', links: [['support@yourdomain.com', 'mailto:support@yourdomain.com']] },
        { title: 'For the team', links: [['Products', '/ecommerce/products/list'], ['Orders', '/ecommerce/orders/list']] },
      ]}
    >
      <div className={cn('mx-auto px-4 py-8 sm:px-6', narrow ? 'max-w-5xl' : 'max-w-6xl')}>{children}</div>
    </LandingFrame>
  );
}

export function WishButton({ product, className }: { product: Product; className?: string }) {
  const on = useStore(wishlist).includes(product.id);
  return (
    <button type="button" aria-pressed={on} aria-label={`${product.name} in the wishlist`} onClick={() => toggleWish(product.id)} className={cn('grid size-9 place-items-center rounded-full border border-border bg-surface', on ? 'text-danger' : 'text-fg-muted hover:text-fg', className)}>
      <Icon name="heart" size={17} className={on ? 'fill-current' : undefined} />
    </button>
  );
}

export function useAddToCart() {
  const toast = useToast();
  return (p: Product, variant = p.variants[0]!, qty = 1) => {
    const added = addToCart(p, variant, qty);
    if (added === qty) toast.success('Added to your cart', p.name);
    else if (added) toast.warning(`Only ${added} added`, 'You have all the stock in your cart now.');
    else toast.error(p.stock ? 'No more in stock' : 'Out of stock', p.stock ? `You already have all ${p.stock} in your cart.` : p.name);
    return added;
  };
}

export function ProductCard({ product: p }: { product: Product }) {
  const add = useAddToCart();
  return (
    <article className="relative flex h-full flex-col rounded-card border border-border bg-surface p-3">
      <WishButton product={p} className="absolute end-5 top-5 z-10" />
      <Link to={productPath(p)} className="group rounded-card" aria-label={p.name}>
        <ProductImage product={p} size="xl" />
      </Link>
      <h3 className="mt-3 text-sm font-medium text-fg"><Link to={productPath(p)} className="hover:underline">{p.name}</Link></h3>
      <p className="mt-1 flex items-center gap-1 text-xs text-fg-muted"><Icon name="star" size={13} className="text-warning" />{p.rating} ({p.reviews.toLocaleString('en-IN')})</p>
      <Price price={p.price} mrp={p.mrp} className="mt-1.5 mb-3" />
      {p.stock > 0 ? (
        <Button size="sm" variant="outline" icon="cart-plus" className="mt-auto" onClick={() => add(p)} aria-label={`Add ${p.name} to the cart`}>Add to cart</Button>
      ) : (
        <Button size="sm" variant="outline" tone="secondary" disabled className="mt-auto">Out of stock</Button>
      )}
    </article>
  );
}

export function QtyPicker({ value, max, onChange, name, allowZero }: { value: number; max: number; onChange: (n: number) => void; name: string; allowZero?: boolean }) {
  const cls = 'grid size-9 place-items-center text-fg-muted hover:text-fg disabled:opacity-40';
  return (
    <div role="group" aria-label={`Quantity of ${name}`} className="inline-flex items-center rounded-control border border-border">
      <button type="button" aria-label="One less" disabled={value <= (allowZero ? 0 : 1)} onClick={() => onChange(value - 1)} className={cls}><Icon name="minus" size={15} /></button>
      <span aria-live="polite" className="w-8 text-center text-sm font-medium tabular-nums">{value}</span>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)} className={cls}><Icon name="plus" size={15} /></button>
    </div>
  );
}

export function Amounts({ rows, total }: { rows: [string, number | string][]; total: number }) {
  return (
    <dl className="grid gap-2 text-sm">
      {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4"><dt className="text-fg-muted">{k}</dt><dd className="tabular-nums">{typeof v === 'number' ? inr(v) : v}</dd></div>)}
      <div className="mt-1 flex items-baseline justify-between border-t border-border pt-3 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums" aria-live="polite">{inr(total)}</dd></div>
      <p className="text-xs text-fg-muted">Prices include GST.</p>
    </dl>
  );
}
