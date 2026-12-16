import { Badge } from '@/components/feedback/Feedback';
import { num } from '../../dashboards/kit';
import { CATEGORIES, useProducts } from '../data';
import { EntityManager, IconTile } from '../shared';

type Row = { id: string; name: string; slug: string; parent: string; description: string; icon: string; products: number; visible: boolean; order: number };

export default function CategoriesPage() {
  const products = useProducts();
  const initial: Row[] = [
    ...CATEGORIES.map((c, i) => ({ id: c.id, name: c.name, slug: c.id, parent: '—', description: c.description, icon: c.icon, products: products.filter((p) => p.category === c.id).length, visible: true, order: i + 1 })),
    { id: 'audio', name: 'Audio', slug: 'audio', parent: 'Electronics', description: 'Earbuds, headphones and speakers.', icon: 'headphones', products: 3, visible: true, order: 9 },
    { id: 'ethnic', name: 'Ethnic wear', slug: 'ethnic-wear', parent: 'Fashion', description: 'Kurtas, sarees and sets.', icon: 'shirt', products: 2, visible: true, order: 10 },
    { id: 'festive', name: 'Festive gifting', slug: 'festive-gifting', parent: '—', description: 'Seasonal collection for Diwali and weddings.', icon: 'gift', products: 0, visible: false, order: 11 },
  ];
  return (
    <EntityManager<Row>
      title="Categories"
      description="Group products so shoppers can browse and filter."
      noun="category"
      icon="layers"
      initial={initial}
      exportFileName="categories"
      blank={{ name: '', slug: '', parent: '—', description: '', icon: 'tag', products: 0, visible: true, order: initial.length + 1 }}
      validate={(r, others) => (others.some((o) => o.slug === r.slug) ? 'Another category already uses this slug.' : !/^[a-z0-9-]+$/.test(r.slug) ? 'The slug can use lowercase letters, numbers and hyphens.' : undefined)}
      stats={(rows) => [
        { label: 'Categories', value: num(rows.length), icon: 'layers' },
        { label: 'Top level', value: num(rows.filter((r) => r.parent === '—').length), icon: 'folder', tone: 'info' },
        { label: 'Hidden', value: num(rows.filter((r) => !r.visible).length), icon: 'eye-off', tone: 'warning' },
        { label: 'Empty', value: num(rows.filter((r) => r.products === 0).length), icon: 'package-x', tone: 'danger' },
      ]}
      columns={[
        {
          key: 'name',
          header: 'Category',
          sortable: true,
          cell: (r) => (
            <span className="flex items-center gap-3">
              <IconTile icon={r.icon} />
              <span>
                <span className="block font-medium text-fg">{r.name}</span>
                <span className="block text-xs text-fg-muted">/{r.slug}</span>
              </span>
            </span>
          ),
        },
        { key: 'parent', header: 'Parent', sortable: true, filter: 'select' },
        { key: 'description', header: 'Description', width: '18rem', defaultHidden: true },
        { key: 'products', header: 'Products', sortable: true, align: 'end' },
        { key: 'order', header: 'Order', sortable: true, align: 'end', defaultHidden: true },
        { key: 'visible', header: 'Visibility', accessor: (r) => (r.visible ? 'Visible' : 'Hidden'), filter: 'select', cell: (r) => <Badge tone={r.visible ? 'success' : 'secondary'} dot>{r.visible ? 'Visible' : 'Hidden'}</Badge> },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'slug', label: 'Slug', required: true, hint: 'Used in the web address', placeholder: 'ethnic-wear' },
        { key: 'parent', label: 'Parent category', type: 'select', options: ['—', ...CATEGORIES.map((c) => c.name)] },
        { key: 'icon', label: 'Icon name', hint: 'Any icon from the icon library', placeholder: 'tag' },
        { key: 'description', label: 'Description', type: 'textarea', wide: true },
        { key: 'order', label: 'Display order', type: 'number' },
        { key: 'visible', label: 'Show in the store menu', type: 'switch' },
      ]}
    />
  );
}
