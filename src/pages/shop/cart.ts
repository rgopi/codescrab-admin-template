import { createStore, readArray, useStore } from '@/utilities/store';
import { COUPONS, useProducts, type Product } from '../ecommerce/data';

export interface CartLine {
  productId: string;
  variant: string;
  qty: number;
}
const isLine = (v: Record<string, unknown>) => typeof v.productId === 'string' && typeof v.variant === 'string' && Number.isInteger(v.qty) && (v.qty as number) > 0;

export const cart = createStore<CartLine[]>([], { key: 'codescrab:cart', read: readArray<CartLine>(isLine) });
export const wishlist = createStore<string[]>([], { key: 'codescrab:wishlist', read: (v) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : undefined) });
export const coupon = createStore('', { key: 'codescrab:coupon', read: (v) => (typeof v === 'string' && v in COUPONS ? v : undefined) });

const same = (a: CartLine, productId: string, variant: string) => a.productId === productId && a.variant === variant;
/** Adds to the cart, never more than the stock of the product across all its variants. Returns how many were added. */
export function addToCart(p: Pick<Product, 'id' | 'stock'>, variant: string, qty = 1): number {
  const lines = cart.get();
  const taken = lines.filter((l) => l.productId === p.id).reduce((n, l) => n + l.qty, 0);
  const add = Math.max(0, Math.min(qty, p.stock - taken));
  if (add) cart.set(lines.some((l) => same(l, p.id, variant)) ? lines.map((l) => (same(l, p.id, variant) ? { ...l, qty: l.qty + add } : l)) : [...lines, { productId: p.id, variant, qty: add }]);
  return add;
}
export const setCartQty = (productId: string, variant: string, qty: number) =>
  cart.set((all) => (qty < 1 ? all.filter((l) => !same(l, productId, variant)) : all.map((l) => (same(l, productId, variant) ? { ...l, qty } : l))));
export const toggleWish = (id: string) => wishlist.set((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

export const FREE_DELIVERY_FROM = 499;
export const DELIVERY = [
  { id: 'standard', label: 'Standard delivery', text: '3 to 5 days', fee: 49 },
  { id: 'express', label: 'Express delivery', text: 'Tomorrow, if you order before 2 pm', fee: 129 },
] as const;
export type DeliveryId = (typeof DELIVERY)[number]['id'];
export const deliveryFee = (id: DeliveryId, subtotal: number) => (id === 'standard' && subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY.find((d) => d.id === id)!.fee);

/** Cart lines with their product, and the amounts. Products that are gone are left out. */
export function useCart() {
  const lines = useStore(cart);
  const code = useStore(coupon);
  const products = useProducts();
  const items = lines.flatMap((l) => {
    const product = products.find((p) => p.id === l.productId && p.status === 'Active');
    return product ? [{ ...l, product }] : [];
  });
  const subtotal = items.reduce((n, i) => n + i.qty * i.product.price, 0);
  const saved = items.reduce((n, i) => n + i.qty * (i.product.mrp - i.product.price), 0);
  const discount = code ? COUPONS[code]!(subtotal) : 0;
  return { items, count: items.reduce((n, i) => n + i.qty, 0), subtotal, saved, code, discount };
}

/** Address part of a product page, such as "running-shoes-glide-p011". The id at the end keeps it unique. */
export const productPath = (p: Pick<Product, 'id' | 'name'>) => `/shop/product/${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${p.id}`;
export const productIdOf = (slug = '') => slug.slice(slug.lastIndexOf('-') + 1);
