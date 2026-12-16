import { useMemo, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { LISTED_PAGES } from '@/configuration/pages';
import { cn } from '@/utilities/cn';
import { EMPLOYEES } from '../business/data';
import { usePosts } from '../cms/data';
import { useCustomers, useOrders, useProducts } from '../ecommerce/data';

type Kind = 'Pages' | 'Products' | 'Orders' | 'Customers' | 'Posts' | 'People';
interface Hit {
  id: string;
  kind: Kind;
  title: string;
  sub: string;
  to: string;
  icon?: string;
  person?: string;
}
const KIND_ICON: Record<Kind, string> = { Pages: 'file', Products: 'package', Orders: 'shopping-bag', Customers: 'user', Posts: 'file-text', People: 'users' };

/** Wraps each match of the query in <mark>. */
function Highlight({ text, q }: { text: string; q: string }): ReactNode {
  if (!q) return text;
  const parts = text.split(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'));
  return parts.map((p, i) => (p.toLowerCase() === q.toLowerCase() ? <mark key={i} className="rounded-sm bg-warning/30 text-fg">{p}</mark> : p));
}

export default function SearchResultsPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') ?? 'silk').trim();
  const [draft, setDraft] = useState(q);
  const [kind, setKind] = useState<'All' | Kind>('All');
  const products = useProducts();
  const orders = useOrders();
  const customers = useCustomers();
  const posts = usePosts();

  const hits = useMemo<Hit[]>(() => {
    const t = q.toLowerCase();
    if (!t) return [];
    const has = (...s: string[]) => s.some((x) => x.toLowerCase().includes(t));
    return [
      ...LISTED_PAGES.filter((p) => has(p.title, p.description, ...(p.keywords ?? []))).map((p) => ({ id: p.path, kind: 'Pages' as const, title: p.title, sub: p.description, to: p.path, icon: p.icon })),
      ...products.filter((p) => has(p.name, p.sku, p.brand, p.category)).map((p) => ({ id: p.id, kind: 'Products' as const, title: p.name, sub: `${p.sku} · ₹${p.price.toLocaleString('en-IN')} · ${p.stock} in stock`, to: `/ecommerce/products/details?id=${p.id}` })),
      ...orders.filter((o) => has(o.number, customers.find((c) => c.id === o.customerId)?.name ?? '')).slice(0, 20).map((o) => ({ id: o.id, kind: 'Orders' as const, title: o.number, sub: `${customers.find((c) => c.id === o.customerId)?.name ?? ''} · ${o.status} · ${o.date}`, to: `/ecommerce/orders/details?id=${o.id}` })),
      ...customers.filter((c) => has(c.name, c.email, c.city)).map((c) => ({ id: c.id, kind: 'Customers' as const, title: c.name, sub: `${c.email} · ${c.city}`, to: `/ecommerce/customers/details?id=${c.id}`, person: c.name })),
      ...posts.filter((p) => has(p.title, p.excerpt, ...p.tags)).map((p) => ({ id: p.id, kind: 'Posts' as const, title: p.title, sub: `${p.author} · ${p.date}`, to: `/cms/posts/details?id=${p.id}` })),
      ...EMPLOYEES.filter((e) => has(e.name, e.title, e.department)).map((e) => ({ id: e.id, kind: 'People' as const, title: e.name, sub: `${e.title} · ${e.department}`, to: '/business/employees', person: e.name })),
    ];
  }, [q, products, orders, customers, posts]);

  const kinds = (Object.keys(KIND_ICON) as Kind[]).filter((k) => hits.some((h) => h.kind === k));
  const shown = kind === 'All' ? hits : hits.filter((h) => h.kind === kind);

  return (
    <>
      <PageHeader title="Search results" description={q ? `${hits.length} results for “${q}”` : 'Search pages, products, orders, customers, posts and people.'} breadcrumbs={[{ label: 'Pages' }, { label: 'Search results' }]} />
      <form
        role="search"
        className="mb-6 max-w-xl"
        onSubmit={(e) => {
          e.preventDefault();
          setKind('All');
          setParams(draft.trim() ? { q: draft.trim() } : {});
        }}
      >
        <Input icon="search" aria-label="Search" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Search everything" />
      </form>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <nav aria-label="Filter results">
          <ul className="flex gap-1 overflow-x-auto lg:flex-col">
            {(['All', ...kinds] as const).map((k) => (
              <li key={k}>
                <button
                  type="button"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                  className={cn('flex w-full items-center gap-2 whitespace-nowrap rounded-control px-3 py-2 text-sm', kind === k ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg hover:bg-surface-muted')}
                >
                  <Icon name={k === 'All' ? 'search' : KIND_ICON[k]} size={16} />
                  <span className="flex-1 text-start">{k}</span>
                  <span className="text-xs text-fg-muted">{k === 'All' ? hits.length : hits.filter((h) => h.kind === k).length}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          {shown.length === 0 ? (
            <EmptyState icon="search" title={q ? `Nothing found for “${q}”` : 'Type something to search'} description={q ? 'Check the spelling or try a shorter word, such as a product name or order number.' : undefined} />
          ) : (
            <ul className="divide-y divide-border rounded-card border border-border bg-surface">
              {shown.slice(0, 60).map((h) => (
                <li key={`${h.kind}-${h.id}`}>
                  <Link to={h.to} className="flex items-center gap-3 px-4 py-3 hover:bg-surface-muted">
                    {h.person ? (
                      <Avatar name={h.person} size="sm" />
                    ) : (
                      <span className="grid size-9 shrink-0 place-items-center rounded-control bg-surface-muted text-fg-muted">
                        <Icon name={h.icon ?? KIND_ICON[h.kind]} size={18} />
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-fg">
                        <Highlight text={h.title} q={q} />
                      </span>
                      <span className="block truncate text-sm text-fg-muted">
                        <Highlight text={h.sub} q={q} />
                      </span>
                    </span>
                    <Badge size="sm" tone="secondary" variant="outline" className="shrink-0">{h.kind}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {shown.length > 60 && <p className="mt-3 text-sm text-fg-muted">Showing the first 60. Narrow the search to see more.</p>}
        </div>
      </div>
    </>
  );
}
