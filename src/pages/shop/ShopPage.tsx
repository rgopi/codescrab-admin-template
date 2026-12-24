import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { EmptyState } from '@/components/feedback/Feedback';
import { Checkbox, Range } from '@/components/forms/Choice';
import { Input, Select } from '@/components/forms/Input';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { CATEGORIES, useProducts, type Product } from '../ecommerce/data';
import { wishlist } from './cart';
import { ProductCard, ShopFrame } from './kit';

const SORTS: Record<string, [string, (a: Product, b: Product) => number]> = {
  popular: ['Most popular', (a, b) => b.sold - a.sold],
  low: ['Price: low to high', (a, b) => a.price - b.price],
  high: ['Price: high to low', (a, b) => b.price - a.price],
  rating: ['Best rated', (a, b) => b.rating - a.rating],
  offer: ['Biggest discount', (a, b) => a.price / a.mrp - b.price / b.mrp],
};
const TOP = 5000;

export default function ShopPage() {
  const products = useProducts();
  const wishes = useStore(wishlist);
  // Filters live in the address, so a filtered list can be shared and the back button works.
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState(false);
  const get = (k: string) => params.get(k) ?? '';
  const set = (k: string, v: string) => setParams((p) => { if (v) p.set(k, v); else p.delete(k); return p; }, { replace: true });
  const category = get('category');
  const q = get('q').trim().toLowerCase();
  const max = Number(get('max')) || TOP;
  const inStock = get('stock') === '1';
  const wished = get('show') === 'wishlist';
  const sort = get('sort') in SORTS ? get('sort') : 'popular';
  const list = useMemo(
    () => products.filter((p) => p.status === 'Active' && (!category || p.category === category) && (!q || `${p.name} ${p.description}`.toLowerCase().includes(q)) && p.price <= max && (!inStock || p.stock > 0) && (!wished || wishes.includes(p.id))).sort(SORTS[sort]![1]),
    [products, category, q, max, inStock, wished, wishes, sort],
  );
  return (
    <ShopFrame>
      <h1 className="text-3xl font-bold tracking-tight text-fg">{wished ? 'Your wishlist' : 'Shop'}</h1>
      <p className="mt-1 text-fg-muted">Free standard delivery from ₹499. Returns within 7 days.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Input icon="search" type="search" aria-label="Search products" placeholder="Search products" value={get('q')} onChange={(e) => set('q', e.target.value)} className="min-w-0 flex-1 basis-56" />
        <Select aria-label="Sort by" value={sort} onChange={(e) => set('sort', e.target.value)} className="w-full sm:w-52">{Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}</Select>
        <Button variant="outline" icon="filter" className="lg:hidden" aria-expanded={filters} onClick={() => setFilters(!filters)}>Filters</Button>
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside aria-label="Filters" className={cn('gap-6 lg:grid', filters ? 'grid' : 'hidden')}>
          <div>
            <h2 className="mb-2 text-sm font-semibold text-fg">Category</h2>
            <ul className="grid gap-0.5">
              {[{ id: '', name: 'All products' }, ...CATEGORIES].map((c) => (
                <li key={c.id}><button type="button" aria-pressed={category === c.id} onClick={() => set('category', c.id)} className={cn('w-full rounded-control px-3 py-1.5 text-start text-sm', category === c.id ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg')}>{c.name}</button></li>
              ))}
            </ul>
          </div>
          <div>
            <h2 id="price-label" className="mb-2 text-sm font-semibold text-fg">Highest price</h2>
            <Range aria-labelledby="price-label" value={max} min={300} max={TOP} step={100} onChange={(v) => set('max', v >= TOP ? '' : String(v))} format={(v) => (v >= TOP ? 'Any' : inr(v))} />
          </div>
          <Checkbox label="Only in stock" checked={inStock} onChange={(e) => set('stock', e.target.checked ? '1' : '')} />
        </aside>
        <section aria-label="Products">
          <p role="status" className="mb-3 text-sm text-fg-muted">{list.length} {list.length === 1 ? 'product' : 'products'}</p>
          {list.length ? (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">{list.map((p) => <li key={p.id}><ProductCard product={p} /></li>)}</ul>
          ) : (
            <EmptyState icon={wished ? 'heart' : 'search'} title={wished ? 'Nothing here yet' : 'No products found'} description={wished ? 'Tap the heart on a product to keep it here.' : 'Try fewer filters or another word.'} actions={<Button variant="outline" onClick={() => setParams({})}>Show all products</Button>} />
          )}
        </section>
      </div>
    </ShopFrame>
  );
}
