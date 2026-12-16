import { num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { slugify, usePosts } from './data';

type Row = { id: string; name: string; slug: string; posts: number; description: string };

export default function TagsPage() {
  const posts = usePosts();
  const counts = new Map<string, number>();
  posts.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1)));
  const initial: Row[] = [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => ({ id: t, name: t, slug: slugify(t), posts: n, description: '' }));
  const max = Math.max(...initial.map((r) => r.posts));
  return (
    <EntityManager<Row>
      title="Tags"
      description="Keywords that connect related posts across categories."
      noun="tag"
      icon="tag"
      initial={initial}
      blank={{ name: '', slug: '', posts: 0, description: '' }}
      validate={(r, others) => (others.some((o) => o.name.toLowerCase() === r.name.toLowerCase()) ? 'This tag exists already.' : !/^[a-z0-9-]+$/.test(r.slug) ? 'The slug can use lowercase letters, numbers and hyphens.' : undefined)}
      stats={(rows) => [
        { label: 'Tags', value: num(rows.length), icon: 'tag' },
        { label: 'Used once', value: num(rows.filter((r) => r.posts === 1).length), icon: 'alert-triangle', tone: 'warning' },
        { label: 'Most used', value: rows.slice().sort((a, b) => b.posts - a.posts)[0]?.name ?? '—', icon: 'trending-up', tone: 'success' },
        { label: 'Unused', value: num(rows.filter((r) => !r.posts).length), icon: 'trash', tone: 'danger' },
      ]}
      before={(rows) => (
        <div className="mb-6 flex flex-wrap gap-2 rounded-card border border-border bg-surface p-4" aria-label="Tag cloud">
          {rows.map((r) => (
            <span key={r.id} className="rounded-full bg-primary-soft px-3 py-1 text-primary-soft-fg" style={{ fontSize: `${0.75 + (r.posts / Math.max(1, max)) * 0.5}rem` }}>
              #{r.name}
            </span>
          ))}
        </div>
      )}
      columns={[
        { key: 'name', header: 'Tag', sortable: true, cell: (r) => <span className="font-medium text-fg">#{r.name}</span> },
        { key: 'slug', header: 'Address', cell: (r) => <span className="text-fg-muted">/blog/tag/{r.slug}</span> },
        { key: 'description', header: 'Description', defaultHidden: true },
        { key: 'posts', header: 'Posts', align: 'end', sortable: true },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'slug', label: 'Slug', required: true },
        { key: 'description', label: 'Description', type: 'textarea', wide: true },
      ]}
    />
  );
}
