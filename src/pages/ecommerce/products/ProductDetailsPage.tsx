import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar, Rating } from '@/components/data/Display';
import { Alert, Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Table } from '@/components/tables/Table';
import { Icon } from '@/icons/Icon';
import { BarChart } from '@/plugins/charts/Charts';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { inr, inrShort, num, seeded } from '../../dashboards/kit';
import { brandById, categoryById, getCustomer, orderTotals, shop, stockLevel, useOrders, useProducts } from '../data';
import { InfoList, OrderStatusBadge, Price, ProductImage, ToneBadge } from '../shared';
import { PRODUCT_STATUS_TONE } from './ProductListPage';
import { REVIEWS } from './reviews';

export default function ProductDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const products = useProducts();
  const orders = useOrders();
  const product = products.find((p) => p.id === params.get('id')) ?? products[0]!;
  const [image, setImage] = useState(0);
  const [variant, setVariant] = useState(product.variants[0]!);

  const s = stockLevel(product);
  const cat = categoryById(product.category);
  const productOrders = orders.filter((o) => o.lines.some((l) => l.productId === product.id)).slice(0, 8);
  const reviews = REVIEWS.filter((r) => r.productId === product.id || (r.productId === '*' && product.reviews > 0)).slice(0, 5);
  const r = seeded(product.id.charCodeAt(3) * 31);
  const monthly = Array.from({ length: 6 }, () => Math.round((product.sold / 10) * (0.6 + r() * 0.9)));
  const dist = [5, 4, 3, 2, 1].map((star) => ({ star, pct: star === 5 ? 58 : star === 4 ? 24 : star === 3 ? 10 : star === 2 ? 5 : 3 }));

  const remove = async () => {
    if (!(await dialogs.confirm({ title: `Delete ${product.name}?`, message: 'This cannot be undone.', confirmLabel: 'Delete' }))) return;
    shop.removeProducts([product.id]);
    toast.success('Product deleted');
    navigate('/ecommerce/products/list');
  };

  return (
    <>
      <PageHeader
        title={product.name}
        description={`${cat.name} · ${brandById(product.brand).name} · SKU ${product.sku}`}
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products', to: '/ecommerce/products/list' }, { label: product.name }]}
        actions={
          <>
            <Button variant="outline" tone="danger" icon="trash" onClick={() => void remove()}>
              Delete
            </Button>
            <Button variant="outline" tone="secondary" icon="boxes" onClick={() => navigate(`/ecommerce/products/stock?id=${product.id}`)}>
              Adjust stock
            </Button>
            <Button icon="edit" onClick={() => navigate(`/ecommerce/products/edit?id=${product.id}`)}>
              Edit
            </Button>
          </>
        }
      />
      {product.status !== 'Active' && (
        <Alert tone="warning" className="mb-6" title={`This product is ${product.status.toLowerCase()}`}>
          Shoppers cannot see it. Edit the product and set it to Active to put it on sale.
        </Alert>
      )}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <div>
          <ProductImage product={product} size="xl" className={cn(image === 1 && 'opacity-80', image === 2 && 'opacity-60')} />
          <div className="mt-3 flex gap-2" role="group" aria-label="Product images">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                aria-label={`Image ${i + 1}`}
                aria-pressed={image === i}
                onClick={() => setImage(i)}
                className={cn('rounded-lg ring-offset-2 ring-offset-page', image === i ? 'ring-2 ring-primary' : 'opacity-70 hover:opacity-100')}
              >
                <ProductImage product={product} size="md" />
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <ToneBadge value={product.status} tones={PRODUCT_STATUS_TONE} />
            <Badge tone={s.tone}>{s.label}</Badge>
            {product.tags.map((t) => (
              <Badge key={t} tone="secondary" variant="outline">
                {t}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            <Rating value={product.rating} readOnly size={16} label={`Rated ${product.rating} out of 5`} />
            <span>
              {product.rating.toFixed(1)} from {num(product.reviews)} reviews
            </span>
          </div>
          <Price price={product.price} mrp={product.mrp} className="text-2xl [&>span:first-child]:text-3xl" />
          <p className="text-fg-muted">{product.description}</p>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-fg">Variant</legend>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((x) => (
                <button
                  key={x}
                  type="button"
                  aria-pressed={variant === x}
                  onClick={() => setVariant(x)}
                  className={cn(
                    'min-w-11 rounded-control border px-3 py-1.5 text-sm font-medium',
                    variant === x ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border text-fg hover:bg-surface-muted',
                  )}
                >
                  {x}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-3 gap-3">
            {[
              ['Units sold', num(product.sold), 'shopping-bag'],
              ['Revenue', inrShort(product.sold * product.price), 'rupee'],
              ['In stock', num(product.stock), 'package'],
            ].map(([l, val, ic]) => (
              <div key={l} className="min-w-0 rounded-card border border-border bg-surface p-3">
                <Icon name={ic!} size={18} className="text-primary" />
                <p className="mt-1.5 truncate text-xs text-fg-muted">{l}</p>
                <p className="font-semibold text-fg tabular-nums">{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Tabs
        className="mt-8"
        tabs={[
          {
            id: 'details',
            label: 'Details',
            content: (
              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Specifications">
                  <InfoList
                    items={[
                      ['Category', <Link key="c" className="text-link hover:underline" to="/ecommerce/products/categories">{cat.name}</Link>],
                      ['Brand', brandById(product.brand).name],
                      ['SKU', product.sku],
                      ['HSN code', product.hsn],
                      ['GST', `${product.gst}%`],
                      ['Variants', product.variants.join(', ')],
                    ]}
                  />
                </Card>
                <Card title="Pricing and stock">
                  <InfoList
                    items={[
                      ['Selling price', inr(product.price)],
                      ['MRP', inr(product.mrp)],
                      ['Cost price', inr(product.cost)],
                      ['Margin before GST', `${(((product.price * 100) / (100 + product.gst) - product.cost) / ((product.price * 100) / (100 + product.gst)) * 100).toFixed(1)}%`],
                      ['Warehouse', product.warehouse],
                      ['Reorder level', num(product.reorder)],
                    ]}
                  />
                </Card>
              </div>
            ),
          },
          {
            id: 'sales',
            label: 'Sales',
            content: <BarChart title="Units sold per month" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Units', data: monthly }]} showLegend={false} />,
          },
          {
            id: 'orders',
            label: 'Orders',
            badge: productOrders.length,
            content: (
              <Card flush>
                <Table
                  rowKey={(o) => o.id}
                  rows={productOrders}
                  hover
                  stackOnMobile
                  columns={[
                    { key: 'n', header: 'Order', cell: (o) => <Link className="font-medium text-link hover:underline" to={`/ecommerce/orders/details?id=${o.id}`}>{o.number}</Link> },
                    { key: 'c', header: 'Customer', cell: (o) => getCustomer(o.customerId)?.name ?? '—' },
                    { key: 'd', header: 'Date', cell: (o) => o.date, hideBelow: 'md' },
                    { key: 'q', header: 'Qty', align: 'end', cell: (o) => o.lines.filter((l) => l.productId === product.id).reduce((a, l) => a + l.qty, 0) },
                    { key: 't', header: 'Order total', align: 'end', cell: (o) => inr(orderTotals(o).total) },
                    { key: 's', header: 'Status', cell: (o) => <OrderStatusBadge status={o.status} /> },
                  ]}
                />
                {productOrders.length === 0 && <p className="p-6 text-center text-sm text-fg-muted">No orders yet.</p>}
              </Card>
            ),
          },
          {
            id: 'reviews',
            label: 'Reviews',
            badge: product.reviews,
            content: (
              <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
                <Card>
                  <p className="text-4xl font-semibold text-fg">{product.rating.toFixed(1)}</p>
                  <Rating value={product.rating} readOnly size={18} />
                  <p className="mt-1 text-sm text-fg-muted">{num(product.reviews)} reviews</p>
                  <div className="mt-4 space-y-2">
                    {dist.map((d) => (
                      <div key={d.star} className="flex items-center gap-2 text-xs text-fg-muted">
                        <span className="w-3">{d.star}</span>
                        <Progress value={d.pct} size="sm" tone="warning" className="flex-1" label={undefined} />
                        <span className="w-8 text-end">{d.pct}%</span>
                      </div>
                    ))}
                  </div>
                </Card>
                <ul className="space-y-4">
                  {reviews.map((rv) => (
                    <li key={rv.id} className="rounded-card border border-border bg-surface p-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={rv.author} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-fg">{rv.author}</p>
                          <p className="text-xs text-fg-muted">
                            {rv.date} {rv.verified && '· Verified purchase'}
                          </p>
                        </div>
                        <Rating value={rv.rating} readOnly size={14} />
                      </div>
                      <p className="mt-3 font-medium text-fg">{rv.title}</p>
                      <p className="mt-1 text-sm text-fg-muted">{rv.body}</p>
                    </li>
                  ))}
                  <li>
                    <Button variant="link" onClick={() => navigate('/ecommerce/products/reviews')}>
                      Moderate all reviews
                    </Button>
                  </li>
                </ul>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
