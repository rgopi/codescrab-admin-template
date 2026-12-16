import { Badge } from '@/components/feedback/Feedback';
import { num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { BLOG_CATEGORIES, slugify, usePosts } from './data';

type Row = { id: string; name: string; slug: string; description: string; color: string; posts: number; parent: string; showInMenu: boolean };

export default function BlogCategoriesPage() {
  const posts = usePosts();
  const initial: Row[] = BLOG_CATEGORIES.map((c) => ({ id: c.id, name: c.name, slug: slugify(c.name), description: c.description, color: c.color, posts: posts.filter((p) => p.category === c.id).length, parent: '—', showInMenu: c.id !== 'engineering' }));
  return (
    <EntityManager<Row>
      title="Blog categories"
      description="Sections of the blog. Each post belongs to one category."
      noun="category"
      icon="folder"
      initial={initial}
      blank={{ name: '', slug: '', description: '', color: 'primary', posts: 0, parent: '—', showInMenu: true }}
      validate={(r, others) => (!/^[a-z0-9-]+$/.test(r.slug) ? 'The slug can use lowercase letters, numbers and hyphens.' : others.some((o) => o.slug === r.slug) ? 'Another category uses this slug.' : undefined)}
      stats={(rows) => [
        { label: 'Categories', value: num(rows.length), icon: 'folder' },
        { label: 'In the blog menu', value: num(rows.filter((r) => r.showInMenu).length), icon: 'menu', tone: 'info' },
        { label: 'Posts', value: num(rows.reduce((a, r) => a + r.posts, 0)), icon: 'file-text', tone: 'success' },
        { label: 'Empty', value: num(rows.filter((r) => !r.posts).length), icon: 'alert-triangle', tone: 'warning' },
      ]}
      columns={[
        { key: 'name', header: 'Category', sortable: true, cell: (r) => <Badge tone={r.color as 'primary'} dot>{r.name}</Badge> },
        { key: 'slug', header: 'Address', cell: (r) => <span className="text-fg-muted">/blog/category/{r.slug}</span> },
        { key: 'description', header: 'Description', width: '18rem' },
        { key: 'parent', header: 'Parent', defaultHidden: true },
        { key: 'posts', header: 'Posts', align: 'end', sortable: true },
        { key: 'showInMenu', header: 'In menu', accessor: (r) => (r.showInMenu ? 'Yes' : 'No'), filter: 'select' },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'slug', label: 'Slug', required: true, placeholder: 'customer-stories' },
        { key: 'description', label: 'Description', type: 'textarea', wide: true },
        { key: 'parent', label: 'Parent', type: 'select', options: ['—', ...BLOG_CATEGORIES.map((c) => c.name)] },
        { key: 'color', label: 'Colour', type: 'select', options: ['primary', 'success', 'warning', 'danger', 'info', 'secondary'] },
        { key: 'showInMenu', label: 'Show in the blog menu', type: 'switch', wide: true },
      ]}
    />
  );
}
