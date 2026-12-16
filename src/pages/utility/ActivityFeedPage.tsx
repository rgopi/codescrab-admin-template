import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

type Kind = 'Orders' | 'Products' | 'Team' | 'Finance' | 'Content';
interface Item {
  id: string;
  who: string;
  verb: string;
  target: string;
  to: string;
  kind: Kind;
  when: string;
  day: 'Today' | 'Yesterday' | 'Earlier this week';
  detail?: string;
}
const KIND: Record<Kind, { icon: string; tone: 'primary' | 'success' | 'warning' | 'info' | 'danger' }> = {
  Orders: { icon: 'shopping-bag', tone: 'primary' },
  Products: { icon: 'package', tone: 'info' },
  Team: { icon: 'users', tone: 'success' },
  Finance: { icon: 'wallet', tone: 'warning' },
  Content: { icon: 'file-text', tone: 'danger' },
};
const RAW: [string, string, string, string, Kind, string, Item['day'], string?][] = [
  ['Gopi Ram', 'marked as shipped', 'order CS-48260', '/ecommerce/orders/details', 'Orders', '10:24 am', 'Today'],
  ['Meera Iyer', 'published', 'How to accept UPI payments on your store', '/cms/posts/details', 'Content', '9:58 am', 'Today'],
  ['Rohan Mehta', 'recorded a payment of ₹1,18,000 on', 'INV-2026-0141', '/business/invoices', 'Finance', '9:40 am', 'Today'],
  ['Arjun Nair', 'changed the price of', 'Indigo block-print kurta', '/ecommerce/products/details', 'Products', '9:12 am', 'Today', '₹1,499 → ₹1,299'],
  ['Pooja Nambiar', 'approved a return for', 'order CS-48231', '/ecommerce/orders/returns', 'Orders', '8:47 am', 'Today'],
  ['Kabir Singh', 'invited', 'Tanvi Desai to the Sales team', '/business/teams', 'Team', '6:30 pm', 'Yesterday'],
  ['Ishita Banerjee', 'scheduled the campaign', 'Year-end sale', '/ecommerce/marketing/campaigns', 'Content', '4:15 pm', 'Yesterday'],
  ['Gopi Ram', 'received 120 units of', 'Brass diya set', '/ecommerce/products/stock', 'Products', '2:05 pm', 'Yesterday'],
  ['Rohan Mehta', 'approved 6 expense claims worth', '₹14,820', '/business/expenses', 'Finance', '11:30 am', 'Yesterday'],
  ['Divya Menon', 'added', 'Holiday list 2027', '/business/documents', 'Team', 'Monday', 'Earlier this week'],
  ['Meera Iyer', 'updated the menu', 'Header navigation', '/cms/navigation', 'Content', 'Monday', 'Earlier this week'],
  ['Kabir Singh', 'sent the quotation', 'QT-2026-0147 to Bloom Weddings', '/business/quotations', 'Finance', 'Monday', 'Earlier this week'],
];
const ITEMS: Item[] = RAW.map(([who, verb, target, to, kind, when, day, detail], i) => ({ id: `a${i}`, who, verb, target, to, kind, when, day, detail }));

export default function ActivityFeedPage() {
  const [kind, setKind] = useState<'all' | Kind>('all');
  const [who, setWho] = useState('all');
  const [shown, setShown] = useState(8);
  const people = [...new Set(ITEMS.map((i) => i.who))];
  const list = useMemo(() => ITEMS.filter((i) => (kind === 'all' || i.kind === kind) && (who === 'all' || i.who === who)), [kind, who]);
  const visible = list.slice(0, shown);
  const days = [...new Set(visible.map((i) => i.day))];

  return (
    <>
      <PageHeader title="Activity feed" description="What your team did across orders, products, content and finance." breadcrumbs={[{ label: 'Pages' }, { label: 'Activity feed' }]} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by type">
            {(['all', ...Object.keys(KIND)] as ('all' | Kind)[]).map((k) => (
              <button
                key={k}
                type="button"
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={cn('rounded-full border px-3 py-1 text-sm', kind === k ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg hover:border-border-strong')}
              >
                {k === 'all' ? 'Everything' : k}
              </button>
            ))}
          </div>
          {days.map((d) => (
            <section key={d} className="mb-6" aria-labelledby={`day-${d}`}>
              <h2 id={`day-${d}`} className="mb-3 text-sm font-semibold text-fg-muted">{d}</h2>
              <ul className="space-y-3">
                {visible.filter((i) => i.day === d).map((i) => (
                  <li key={i.id} className="flex gap-3 rounded-card border border-border bg-surface p-4">
                    <span className="relative shrink-0">
                      <Avatar name={i.who} size="md" />
                      <span className={cn('absolute -end-1 -bottom-1 grid size-5 place-items-center rounded-full ring-2 ring-surface', { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', info: 'bg-info', danger: 'bg-danger' }[KIND[i.kind].tone], 'text-on-primary')}>
                        <Icon name={KIND[i.kind].icon} size={11} />
                      </span>
                    </span>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="text-fg">
                        <span className="font-medium">{i.who}</span> {i.verb}{' '}
                        <Link to={i.to} className="font-medium text-link hover:underline">{i.target}</Link>
                      </p>
                      {i.detail && <p className="mt-1 inline-block rounded bg-surface-muted px-2 py-0.5 font-mono text-xs text-fg-muted">{i.detail}</p>}
                      <p className="mt-1 text-xs text-fg-subtle">{i.when}</p>
                    </div>
                    <Badge size="sm" tone={KIND[i.kind].tone} variant="outline" className="hidden h-fit sm:inline-flex">{i.kind}</Badge>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {list.length === 0 && <p className="text-sm text-fg-muted">No activity matches these filters.</p>}
          {shown < list.length && (
            <Button variant="outline" tone="secondary" block onClick={() => setShown((n) => n + 6)}>
              Show older activity ({list.length - shown})
            </Button>
          )}
        </div>
        <div className="space-y-6">
          <Card title="Filter by person">
            <Select aria-label="Person" value={who} onChange={(e) => setWho(e.target.value)}>
              <option value="all">Everyone</option>
              {people.map((p) => <option key={p}>{p}</option>)}
            </Select>
          </Card>
          <Card title="Most active this week">
            <ul className="space-y-3">
              {people
                .map((p) => [p, ITEMS.filter((i) => i.who === p).length] as const)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([p, n]) => (
                  <li key={p} className="flex items-center gap-3 text-sm">
                    <Avatar name={p} size="sm" />
                    <span className="flex-1 text-fg">{p}</span>
                    <span className="tabular-nums text-fg-muted">{n}</span>
                  </li>
                ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
