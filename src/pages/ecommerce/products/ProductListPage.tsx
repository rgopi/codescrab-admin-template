import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { inr, inrShort, num } from '../../dashboards/kit';
import { brandById, CATEGORIES, categoryById, shop, stockLevel, useProducts, type Product } from '../data';
import { Price, ProductImage, statGrid, ToneBadge } from '../shared';

export const PRODUCT_STATUS_TONE = { Active: 'success', Draft: 'warning', Archived: 'secondary' } as const;

export default function ProductListPage() {
  const products = useProducts();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();

  const remove = async (rows: Product[], clear?: () => void) => {
    const what = rows.length === 1 ? `"${rows[0]!.name}"` : `${rows.length} products`;
    if (!(await dialogs.confirm({ title: `Delete ${what}?`, message: 'Products with past orders stay on those orders. This cannot be undone.', confirmLabel: 'Delete' }))) return;
    shop.removeProducts(rows.map((r) => r.id));
    clear?.();
    toast.success('Deleted', `${what} removed from the catalogue.`);
  };

  const columns = useMemo<DataColumn<Product>[]>(
    () => [
      {
        key: 'name',
        header: 'Product',
        sortable: true,
        width: '18rem',
        cell: (p) => (
          <span className="flex items-center gap-3">
            <ProductImage product={p} />
            <span className="min-w-0">
              <Link to={`/ecommerce/products/details?id=${p.id}`} onClick={(e) => e.stopPropagation()} className="block font-medium text-fg hover:text-link">
                {p.name}
              </Link>
              <span className="block text-xs text-fg-muted">{p.sku}</span>
            </span>
          </span>
        ),
      },
      { key: 'category', header: 'Category', sortable: true, filter: 'select', accessor: (p) => categoryById(p.category).name, options: CATEGORIES.map((c) => c.name) },
      { key: 'brand', header: 'Brand', sortable: true, filter: 'select', accessor: (p) => brandById(p.brand).name, defaultHidden: true },
      { key: 'price', header: 'Price', sortable: true, filter: 'range', align: 'end', cell: (p) => <Price price={p.price} mrp={p.mrp} className="justify-end" /> },
      {
        key: 'stock',
        header: 'Stock',
        sortable: true,
        align: 'end',
        cell: (p) => {
          const s = stockLevel(p);
          return (
            <span className="inline-flex flex-col items-end gap-0.5">
              <span className="tabular-nums">{num(p.stock)}</span>
              <Badge tone={s.tone} size="sm">
                {s.label}
              </Badge>
            </span>
          );
        },
      },
      { key: 'level', header: 'Stock level', filter: 'select', accessor: (p) => stockLevel(p).label, options: ['In stock', 'Low stock', 'Out of stock'], defaultHidden: true },
      { key: 'sold', header: 'Sold', sortable: true, align: 'end', accessor: (p) => p.sold, cell: (p) => num(p.sold) },
      { key: 'revenue', header: 'Revenue', sortable: true, align: 'end', accessor: (p) => p.sold * p.price, cell: (p) => inrShort(p.sold * p.price), defaultHidden: true },
      {
        key: 'rating',
        header: 'Rating',
        sortable: true,
        align: 'end',
        cell: (p) => (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Icon name="star" size={14} className="text-warning" />
            {p.rating.toFixed(1)}
          </span>
        ),
      },
      { key: 'status', header: 'Status', sortable: true, filter: 'select', options: ['Active', 'Draft', 'Archived'], cell: (p) => <ToneBadge value={p.status} tones={PRODUCT_STATUS_TONE} /> },
      {
        key: 'actions',
        header: 'Actions',
        align: 'end',
        exportable: false,
        hideable: false,
        cell: (p) => (
          <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex">
            <Dropdown
              placement="bottom-end"
              items={[
                { id: 'view', label: 'View', icon: 'eye', onSelect: () => navigate(`/ecommerce/products/details?id=${p.id}`) },
                { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => navigate(`/ecommerce/products/edit?id=${p.id}`) },
                {
                  id: 'dup',
                  label: 'Duplicate',
                  icon: 'copy',
                  onSelect: () => {
                    shop.saveProduct({ ...p, id: shop.newProductId(), sku: `${p.sku}-C`, name: `${p.name} (copy)`, status: 'Draft', sold: 0, reviews: 0 });
                    toast.success('Duplicated', 'The copy is saved as a draft.');
                  },
                },
                { id: 'stock', label: 'Adjust stock', icon: 'boxes', onSelect: () => navigate(`/ecommerce/products/stock?id=${p.id}`) },
                { type: 'divider', id: 'd' },
                { id: 'del', label: 'Delete', icon: 'trash', danger: true, onSelect: () => void remove([p]) },
              ]}
              trigger={(t) => (
                <button type="button" {...t} aria-label={`Actions for ${p.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                  <Icon name="dots-vertical" size={16} />
                </button>
              )}
            />
          </span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate],
  );

  const active = products.filter((p) => p.status === 'Active').length;
  const low = products.filter((p) => p.stock > 0 && p.stock <= p.reorder).length;
  const out = products.filter((p) => p.stock === 0).length;
  const value = products.reduce((a, p) => a + p.stock * p.cost, 0);

  return (
    <>
      <PageHeader
        title="Products"
        description="Everything in your catalogue, with price, stock and sales."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products' }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="grid" onClick={() => navigate('/ecommerce/products/grid')}>
              Grid view
            </Button>
            <Button icon="plus" onClick={() => navigate('/ecommerce/products/add')}>
              Add product
            </Button>
          </>
        }
      />
      <div className={statGrid}>
        <StatCard label="Products" value={num(products.length)} changeLabel={`${active} active`} icon="package" />
        <StatCard label="Low stock" value={num(low)} changeLabel="At or below reorder level" icon="alert-triangle" tone="warning" />
        <StatCard label="Out of stock" value={num(out)} changeLabel="Hidden from the store" icon="package-x" tone="danger" />
        <StatCard label="Stock value" value={inrShort(value)} changeLabel="At cost price" icon="rupee" tone="success" />
      </div>
      <DataTable
        title="All products"
        data={products}
        columns={columns}
        rowKey={(p) => p.id}
        searchable
        selectable
        defaultPageSize={10}
        exportFileName="products"
        onRowClick={(p) => navigate(`/ecommerce/products/details?id=${p.id}`)}
        bulkActions={(rows, clear) => (
          <>
            <Button
              size="sm"
              variant="outline"
              tone="secondary"
              icon="check"
              onClick={() => {
                shop.updateProducts(rows.map((r) => r.id), { status: 'Active' });
                clear();
                toast.success('Published', `${rows.length} products are live.`);
              }}
            >
              Publish
            </Button>
            <Button
              size="sm"
              variant="outline"
              tone="secondary"
              icon="archive"
              onClick={() => {
                shop.updateProducts(rows.map((r) => r.id), { status: 'Archived' });
                clear();
                toast.success('Archived', `${rows.length} products hidden from the store.`);
              }}
            >
              Archive
            </Button>
            <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => void remove(rows, clear)}>
              Delete
            </Button>
          </>
        )}
      />
      <p className="mt-3 text-xs text-fg-muted">Prices include GST. Average price {inr(Math.round(products.reduce((a, p) => a + p.price, 0) / Math.max(1, products.length)))}.</p>
    </>
  );
}
