import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Pagination } from '@/components/navigation/Pagination';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { num } from '../../dashboards/kit';
import { BRANDS, CATEGORIES, stockLevel, useProducts } from '../data';
import { Price, ProductImage } from '../shared';

const SORTS = {
  popular: { label: 'Most popular', fn: (a: { sold: number }, b: { sold: number }) => b.sold - a.sold },
  priceLow: { label: 'Price: low to high', fn: (a: { price: number }, b: { price: number }) => a.price - b.price },
  priceHigh: { label: 'Price: high to low', fn: (a: { price: number }, b: { price: number }) => b.price - a.price },
  rating: { label: 'Top rated', fn: (a: { rating: number }, b: { rating: number }) => b.rating - a.rating },
  name: { label: 'Name', fn: (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name) },
} as const;
type SortKey = keyof typeof SORTS;
const PER_PAGE = 12;

export default function ProductGridPage() {
  const products = useProducts();
  const navigate = useNavigate();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [cats, setCats] = useState<string[]>([]);
  const [brand, setBrand] = useState('');
  const [inStock, setInStock] = useState(false);
  const [sort, setSort] = useState<SortKey>('popular');
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return products
      .filter((p) => p.status !== 'Archived')
      .filter((p) => !t || p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t))
      .filter((p) => !cats.length || cats.includes(p.category))
      .filter((p) => !brand || p.brand === brand)
      .filter((p) => !inStock || p.stock > 0)
      .sort(SORTS[sort].fn as (a: (typeof products)[number], b: (typeof products)[number]) => number);
  }, [products, q, cats, brand, inStock, sort]);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const shown = list.slice((Math.min(page, pages) - 1) * PER_PAGE, Math.min(page, pages) * PER_PAGE);
  const clear = () => {
    setQ('');
    setCats([]);
    setBrand('');
    setInStock(false);
    setPage(1);
  };
  const filtered = !!(q || cats.length || brand || inStock);

  const filters = (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-2 text-sm font-semibold text-fg">Category</legend>
        <div className="space-y-2">
          {CATEGORIES.map((c) => (
            <Checkbox
              key={c.id}
              label={`${c.name} (${products.filter((p) => p.category === c.id && p.status !== 'Archived').length})`}
              checked={cats.includes(c.id)}
              onChange={(e) => {
                setPage(1);
                setCats((s) => (e.target.checked ? [...s, c.id] : s.filter((x) => x !== c.id)));
              }}
            />
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-2 block text-sm font-semibold text-fg">Brand</span>
        <Select
          value={brand}
          onChange={(e) => {
            setPage(1);
            setBrand(e.target.value);
          }}
        >
          <option value="">All brands</option>
          {BRANDS.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
      </label>
      <Checkbox label="In stock only" checked={inStock} onChange={(e) => setInStock(e.target.checked)} />
      {filtered && (
        <Button variant="link" size="sm" onClick={clear}>
          Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <>
      <PageHeader
        title="Product grid"
        description="Browse the catalogue the way shoppers see it."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products', to: '/ecommerce/products/list' }, { label: 'Grid' }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="list" onClick={() => navigate('/ecommerce/products/list')}>
              List view
            </Button>
            <Button icon="plus" onClick={() => navigate('/ecommerce/products/add')}>
              Add product
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[15rem_1fr]">
        <aside className="hidden lg:block" aria-label="Filters">
          {filters}
        </aside>
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Input
              aria-label="Search products"
              icon="search"
              placeholder="Search by name or SKU"
              value={q}
              onChange={(e) => {
                setPage(1);
                setQ(e.target.value);
              }}
              className="min-w-0 flex-1 sm:max-w-xs"
            />
            <Button variant="outline" tone="secondary" icon="filter" className="lg:hidden" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}>
              Filters{cats.length + (brand ? 1 : 0) + (inStock ? 1 : 0) ? ` (${cats.length + (brand ? 1 : 0) + (inStock ? 1 : 0)})` : ''}
            </Button>
            <label className="ms-auto flex items-center gap-2 text-sm text-fg-muted">
              Sort
              <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="w-48">
                {Object.entries(SORTS).map(([k, s]) => (
                  <option key={k} value={k}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </label>
          </div>
          {filtersOpen && <div className="mb-4 rounded-card border border-border bg-surface p-4 lg:hidden">{filters}</div>}
          <p className="mb-3 text-sm text-fg-muted" aria-live="polite">
            {num(list.length)} products
          </p>
          {shown.length === 0 ? (
            <EmptyState icon="package-search" title="No products match" description="Try another search or clear the filters." actions={<Button onClick={clear}>Clear filters</Button>} />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {shown.map((p) => {
                const s = stockLevel(p);
                return (
                  <li key={p.id} className="group relative flex flex-col overflow-hidden rounded-card border border-border bg-surface shadow-xs transition hover:shadow-md">
                    <div className="relative p-3">
                      <ProductImage product={p} size="xl" />
                      {p.mrp > p.price && (
                        <Badge tone="danger" className="absolute start-5 top-5">
                          {Math.round(((p.mrp - p.price) / p.mrp) * 100)}% off
                        </Badge>
                      )}
                      {p.status === 'Draft' && (
                        <Badge tone="warning" className="absolute end-5 top-5">
                          Draft
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col px-4 pb-4">
                      <Link to={`/ecommerce/products/details?id=${p.id}`} className="font-medium text-fg after:absolute after:inset-0 hover:text-link">
                        {p.name}
                      </Link>
                      <span className="mt-1 inline-flex items-center gap-1 text-xs text-fg-muted">
                        <Icon name="star" size={13} className="text-warning" />
                        {p.rating.toFixed(1)} · {num(p.reviews)} reviews
                      </span>
                      <Price price={p.price} mrp={p.mrp} className="mt-2" />
                      <div className="mt-auto flex items-center justify-between gap-2 pt-3">
                        <span className={cn('text-xs font-medium', s.tone === 'success' ? 'text-success-soft-fg' : s.tone === 'warning' ? 'text-warning-soft-fg' : 'text-danger-soft-fg')}>
                          {s.tone === 'success' ? `${num(p.stock)} in stock` : s.label}
                        </span>
                        <Button
                          size="sm"
                          variant="soft"
                          icon="cart-plus"
                          disabled={p.stock === 0}
                          className="relative z-10"
                          onClick={() => toast.success('Added to the order draft', p.name)}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
          {pages > 1 && <Pagination page={Math.min(page, pages)} total={pages} onChange={setPage} className="mt-6 justify-center" />}
        </div>
      </div>
    </>
  );
}
