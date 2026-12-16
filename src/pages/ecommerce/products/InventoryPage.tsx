import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Alert, Badge, Progress } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { PieChart } from '@/plugins/charts/Charts';
import { inrShort, num } from '../../dashboards/kit';
import { CATEGORIES, categoryById, stockLevel, useProducts, type Product } from '../data';
import { ProductImage, statGrid } from '../shared';

const WAREHOUSES = [
  { id: 'Bhiwandi', city: 'Bhiwandi, Maharashtra', capacity: 6000 },
  { id: 'Gurugram', city: 'Gurugram, Haryana', capacity: 4500 },
  { id: 'Hosur', city: 'Hosur, Tamil Nadu', capacity: 4000 },
];

export default function InventoryPage() {
  const products = useProducts();
  const navigate = useNavigate();
  const [warehouse, setWarehouse] = useState('all');
  const rows = useMemo(() => products.filter((p) => warehouse === 'all' || p.warehouse === warehouse), [products, warehouse]);
  const low = rows.filter((p) => p.stock > 0 && p.stock <= p.reorder);
  const out = rows.filter((p) => p.stock === 0);
  const units = rows.reduce((a, p) => a + p.stock, 0);
  const value = rows.reduce((a, p) => a + p.stock * p.cost, 0);
  const retail = rows.reduce((a, p) => a + p.stock * p.price, 0);

  const columns: DataColumn<Product>[] = [
    {
      key: 'name',
      header: 'Product',
      sortable: true,
      width: '16rem',
      cell: (p) => (
        <span className="flex items-center gap-3">
          <ProductImage product={p} size="xs" />
          <span>
            <span className="block font-medium text-fg">{p.name}</span>
            <span className="block text-xs text-fg-muted">{p.sku}</span>
          </span>
        </span>
      ),
    },
    { key: 'category', header: 'Category', filter: 'select', accessor: (p) => categoryById(p.category).name, sortable: true },
    { key: 'warehouse', header: 'Warehouse', filter: 'select', sortable: true },
    { key: 'stock', header: 'On hand', sortable: true, align: 'end', cell: (p) => num(p.stock) },
    { key: 'reserved', header: 'Reserved', align: 'end', accessor: (p) => Math.min(p.stock, Math.round(p.sold * 0.01)), sortable: true },
    { key: 'available', header: 'Available', align: 'end', accessor: (p) => p.stock - Math.min(p.stock, Math.round(p.sold * 0.01)), sortable: true },
    { key: 'reorder', header: 'Reorder at', align: 'end', sortable: true, defaultHidden: true },
    {
      key: 'cover',
      header: 'Days of cover',
      align: 'end',
      sortable: true,
      accessor: (p) => Math.round(p.stock / Math.max(0.5, p.sold / 180)),
      cell: (p) => {
        const d = Math.round(p.stock / Math.max(0.5, p.sold / 180));
        return <span className={d < 14 ? 'font-medium text-danger-soft-fg' : d < 30 ? 'text-warning-soft-fg' : ''}>{d} days</span>;
      },
    },
    { key: 'value', header: 'Value at cost', align: 'end', sortable: true, accessor: (p) => p.stock * p.cost, cell: (p) => inrShort(p.stock * p.cost) },
    {
      key: 'level',
      header: 'Status',
      filter: 'select',
      accessor: (p) => stockLevel(p).label,
      cell: (p) => (
        <Badge tone={stockLevel(p).tone} dot>
          {stockLevel(p).label}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Inventory"
        description="Stock on hand across warehouses, with what to reorder."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products', to: '/ecommerce/products/list' }, { label: 'Inventory' }]}
        actions={
          <Button icon="boxes" onClick={() => navigate('/ecommerce/products/stock')}>
            Stock management
          </Button>
        }
      />
      <div className="mb-4 overflow-x-auto">
        <SegmentedControl
          label="Warehouse"
          value={warehouse}
          onChange={setWarehouse}
          options={[{ value: 'all', label: 'All warehouses' }, ...WAREHOUSES.map((w) => ({ value: w.id, label: w.id }))]}
        />
      </div>
      <div className={statGrid}>
        <StatCard label="Units on hand" value={num(units)} icon="package" />
        <StatCard label="Value at cost" value={inrShort(value)} changeLabel={`${inrShort(retail)} at selling price`} icon="rupee" tone="success" />
        <StatCard label="Low stock" value={num(low.length)} icon="alert-triangle" tone="warning" />
        <StatCard label="Out of stock" value={num(out.length)} icon="package-x" tone="danger" />
      </div>
      {low.length + out.length > 0 && (
        <Alert
          tone="warning"
          className="mb-6"
          title={`${low.length + out.length} products need reordering`}
          actions={
            <Button size="sm" variant="outline" tone="warning" onClick={() => navigate('/ecommerce/products/stock')}>
              Create purchase order
            </Button>
          }
        >
          {[...out, ...low]
            .slice(0, 4)
            .map((p) => p.name)
            .join(', ')}
          {low.length + out.length > 4 ? ` and ${low.length + out.length - 4} more.` : '.'}
        </Alert>
      )}
      <div className="mb-6 grid gap-6 lg:grid-cols-[1fr_22rem]">
        <Card title="Warehouses">
          <ul className="space-y-5">
            {WAREHOUSES.map((w) => {
              const u = products.filter((p) => p.warehouse === w.id).reduce((a, p) => a + p.stock, 0);
              return (
                <li key={w.id}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>
                      <span className="font-medium text-fg">{w.id}</span> <span className="text-fg-muted">· {w.city}</span>
                    </span>
                    <span className="tabular-nums text-fg-muted">
                      {num(u)} / {num(w.capacity)} units
                    </span>
                  </div>
                  <Progress value={u} max={w.capacity} tone={u / w.capacity > 0.85 ? 'danger' : 'primary'} />
                </li>
              );
            })}
          </ul>
        </Card>
        <PieChart
          title="Stock value by category"
          innerRatio={0.62}
          format={inrShort}
          centerLabel="At cost"
          data={CATEGORIES.map((c) => ({ label: c.name, value: rows.filter((p) => p.category === c.id).reduce((a, p) => a + p.stock * p.cost, 0) }))}
        />
      </div>
      <DataTable title="Stock by product" data={rows} columns={columns} rowKey={(p) => p.id} searchable defaultPageSize={10} exportFileName="inventory" onRowClick={(p) => navigate(`/ecommerce/products/stock?id=${p.id}`)} />
      <p className="mt-3 text-xs text-fg-muted">
        Days of cover is stock divided by average daily sales over the last six months. <Link to="/ecommerce/products/list" className="text-link hover:underline">Back to products</Link>
      </p>
    </>
  );
}
