import { Badge } from '@/components/feedback/Feedback';
import { inrShort, num } from '../../dashboards/kit';
import { BRANDS, useProducts } from '../data';
import { EntityManager } from '../shared';

type Row = { id: string; name: string; country: string; website: string; products: number; revenue: number; featured: boolean; status: string };

const COUNTRY: Record<string, string> = { IN: 'India', SG: 'Singapore', DE: 'Germany' };

export default function BrandsPage() {
  const products = useProducts();
  const initial: Row[] = BRANDS.map((b) => {
    const own = products.filter((p) => p.brand === b.id);
    return { id: b.id, name: b.name, country: COUNTRY[b.country] ?? b.country, website: b.website, products: own.length, revenue: own.reduce((a, p) => a + p.sold * p.price, 0), featured: b.featured, status: 'Active' };
  });
  return (
    <EntityManager<Row>
      title="Brands"
      description="Brands you sell, shown on product pages and in filters."
      noun="brand"
      icon="tag"
      initial={initial}
      blank={{ name: '', country: 'India', website: 'https://yourdomain.com', products: 0, revenue: 0, featured: false, status: 'Active' }}
      validate={(r) => (!/^https?:\/\/\S+\.\S+$/.test(r.website) ? 'Enter the website as a full address, such as https://yourdomain.com.' : undefined)}
      stats={(rows) => [
        { label: 'Brands', value: num(rows.length), icon: 'tag' },
        { label: 'Featured', value: num(rows.filter((r) => r.featured).length), icon: 'star', tone: 'warning' },
        { label: 'Indian brands', value: num(rows.filter((r) => r.country === 'India').length), icon: 'flag', tone: 'success' },
        { label: 'Brand revenue', value: inrShort(rows.reduce((a, r) => a + r.revenue, 0)), icon: 'rupee', tone: 'info' },
      ]}
      columns={[
        {
          key: 'name',
          header: 'Brand',
          sortable: true,
          cell: (r) => (
            <span className="flex items-center gap-3">
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg bg-surface-muted text-sm font-bold text-fg">
                {r.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="font-medium text-fg">{r.name}</span>
            </span>
          ),
        },
        { key: 'country', header: 'Country', sortable: true, filter: 'select' },
        { key: 'website', header: 'Website', defaultHidden: true },
        { key: 'products', header: 'Products', sortable: true, align: 'end' },
        { key: 'revenue', header: 'Revenue', sortable: true, align: 'end', cell: (r) => inrShort(r.revenue) },
        { key: 'featured', header: 'Featured', accessor: (r) => (r.featured ? 'Yes' : 'No'), filter: 'select', cell: (r) => (r.featured ? <Badge tone="warning">Featured</Badge> : <span className="text-fg-subtle">—</span>) },
        { key: 'status', header: 'Status', filter: 'select', cell: (r) => <Badge tone={r.status === 'Active' ? 'success' : 'secondary'} dot>{r.status}</Badge> },
      ]}
      fields={[
        { key: 'name', label: 'Brand name', required: true },
        { key: 'country', label: 'Country', type: 'select', options: ['India', 'Singapore', 'Germany', 'United States', 'Japan', 'China'] },
        { key: 'website', label: 'Website', required: true, wide: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'] },
        { key: 'featured', label: 'Feature on the brands page', type: 'switch' },
      ]}
    />
  );
}
