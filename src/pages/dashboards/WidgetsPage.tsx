import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card, StatCard } from '@/components/cards/Card';
import { Ribbon } from '@/components/cards/Ribbon';
import { Avatar, AvatarGroup, Rating, Timeline } from '@/components/data/Display';
import { Badge, EmptyState, Progress, ProgressRing } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { BarChart, DoughnutChart, LineChart, Sparkline } from '@/plugins/charts/Charts';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { cn } from '@/utilities/cn';
import { solidStatic, type Tone } from '@/utilities/tones';
import { Change, inr, inrShort, num, WEEK_DAYS } from './kit';

const Section = ({ id, title, text, children }: { id: string; title: string; text: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="mt-10 first:mt-0">
    <h2 id={id} className="text-lg font-semibold text-fg">{title}</h2>
    <p className="mt-0.5 mb-4 text-sm text-fg-muted">{text}</p>
    {children}
  </section>
);

/** Icon beside the number: the horizontal layout. */
function RowStat({ icon, tone, label, value, change, solid }: { icon: string; tone: Tone; label: string; value: string; change?: number; solid?: boolean }) {
  return (
    <div className="flex items-center gap-4 rounded-card border border-border bg-surface p-4 shadow-card">
      <span className={cn('grid size-12 shrink-0 place-items-center rounded-full', solid ? solidStatic[tone] : 'border border-border text-fg-muted')}><Icon name={icon} size={22} /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-fg-muted">{label}</p>
        <p className="text-xl font-bold text-fg">{value}</p>
      </div>
      {change !== undefined && <Change value={change} />}
    </div>
  );
}

/** Small figure for tight spaces. */
const CompactStat = ({ label, value, data, tone }: { label: string; value: string; data: number[]; tone: 'success' | 'danger' | 'primary' | 'secondary' }) => (
  <div className="flex items-center justify-between gap-3 px-4 py-3">
    <div><p className="text-xs text-fg-muted">{label}</p><p className="font-semibold text-fg">{value}</p></div>
    <Sparkline data={data} width={72} height={26} color={`var(--color-${tone})`} label={`${label}, last 8 weeks`} />
  </div>
);

function TasksWidget() {
  const [items, setItems] = useState([{ t: 'Approve the leave requests', done: true }, { t: 'Send the December invoice', done: false }, { t: 'Check the returns report', done: false }, { t: 'Plan the stock count', done: false }]);
  const done = items.filter((i) => i.done).length;
  return (
    <Card title="Today" subtitle={`${done} of ${items.length} done`} footer={<Link to="/apps/todo" className="text-link hover:underline">Open the to-do list</Link>}>
      <Progress value={(done / items.length) * 100} size="xs" tone="success" hideLabel label="Tasks done today" />
      <ul className="mt-4 space-y-3">
        {items.map((i, n) => (
          <li key={i.t}>
            <label className="flex items-center gap-3 text-sm text-fg">
              <input type="checkbox" checked={i.done} onChange={() => setItems(items.map((x, k) => (k === n ? { ...x, done: !x.done } : x)))} className="size-4 accent-primary" />
              <span className={cn(i.done && 'text-fg-muted line-through')}>{i.t}</span>
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const NOTES = [
  { id: 'n1', icon: 'shopping-bag', title: 'Order 1048 was paid', time: '4 minutes ago' },
  { id: 'n2', icon: 'alert-triangle', title: 'Desk lamps are low in stock', time: '1 hour ago' },
  { id: 'n3', icon: 'user', title: 'Tanvi Desai joined Sales', time: 'Yesterday' },
];
function NotificationsWidget() {
  const [list, setList] = useState(NOTES);
  return (
    <Card title="Notifications" actions={list.length ? <Button size="xs" variant="ghost" onClick={() => setList([])}>Clear all</Button> : undefined}>
      {list.length ? (
        <ul className="space-y-4">
          {list.map((n) => (
            <li key={n.id} className="flex items-center gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-primary-soft-fg"><Icon name={n.icon} size={17} /></span>
              <span className="min-w-0 flex-1"><span className="block text-sm text-fg">{n.title}</span><span className="text-xs text-fg-muted">{n.time}</span></span>
              <button type="button" aria-label={`Dismiss: ${n.title}`} onClick={() => setList(list.filter((x) => x.id !== n.id))} className="grid size-8 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg"><Icon name="close" size={14} /></button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState compact icon="bell" title="All caught up" actions={<Button size="sm" variant="outline" tone="secondary" onClick={() => setList(NOTES)}>Show the samples again</Button>} />
      )}
    </Card>
  );
}

const EVENTS: Record<number, [time: string, title: string][]> = { 16: [['10:00', 'Weekly review'], ['15:30', 'Call with the courier']], 17: [['11:00', 'Design workshop']], 18: [], 19: [['09:30', 'Stock count'], ['17:00', 'Team tea']], 20: [['16:00', 'Month-end planning']] };
function EventsWidget() {
  const [d, setD] = useState(16);
  return (
    <Card title="December" subtitle="Pick a day" footer={<Link to="/apps/calendar" className="text-link hover:underline">Open the calendar</Link>}>
      <div className="grid grid-cols-5 gap-2" role="group" aria-label="Day">
        {Object.keys(EVENTS).map(Number).map((n, i) => (
          <button key={n} type="button" aria-pressed={d === n} onClick={() => setD(n)} className={cn('rounded-control py-2 text-center', d === n ? 'bg-primary text-on-primary' : 'text-fg hover:bg-surface-muted')}>
            <span className="block text-xs">{['Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}</span>
            <span className="block font-semibold">{n}</span>
          </button>
        ))}
      </div>
      <ul className="mt-4 min-h-24 space-y-2">
        {EVENTS[d]!.map(([time, title]) => <li key={title} className="flex gap-3 rounded-control bg-surface-muted p-2.5 text-sm"><span className="tabular-nums text-fg-muted">{time}</span><span className="text-fg">{title}</span></li>)}
        {!EVENTS[d]!.length && <li className="text-sm text-fg-muted">Nothing planned.</li>}
      </ul>
    </Card>
  );
}

export default function WidgetsPage() {
  const toast = useToast();
  const { theme } = useTheme();
  const [range, setRange] = useState<'week' | 'last'>('week');
  const [followed, setFollowed] = useState(false);
  const week = range === 'week' ? [42, 55, 48, 61, 72, 90, 66] : [38, 49, 52, 50, 64, 81, 70];

  return (
    <>
      <PageHeader title="Widgets" description="Ready-made dashboard cards to copy into your own pages. Every figure is sample data." breadcrumbs={[{ label: 'Dashboards' }, { label: 'Widgets' }]} />

      <Section id="w-numbers" title="Numbers" text="One figure per card, with or without a trend.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Revenue" value={inr(482300)} change={12.4} icon="wallet" />
          <StatCard label="Refunds" value={inr(18450)} change={-3.2} icon="undo" tone="danger" />
          <StatCard label="Active plans" value="1,204" change={0} icon="repeat" tone="info" changeLabel="no change since November" />
          <StatCard label="Open tickets" value="37" changeLabel="8 waiting for a customer" icon="ticket" tone="warning" />
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <RowStat solid icon="shopping-cart" tone="primary" label="Orders" value={num(1842)} change={6.1} />
          <RowStat solid icon="users" tone="success" label="New customers" value={num(326)} change={-1.8} />
          <RowStat icon="eye" tone="secondary" label="Visits" value={num(28410)} />
          <RowStat icon="clock" tone="secondary" label="Average reply" value="14 min" />
        </div>
      </Section>

      <Section id="w-trends" title="Trends" text="Small charts show direction. Larger ones answer a question.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard label="Sales this quarter" value={inrShort(3840000)} change={8.9} chart={<Sparkline data={[12, 14, 13, 17, 19, 18, 22, 25]} width={260} height={48} label="Sales, rising" className="w-full" />} />
          <StatCard label="Cart exits" value="62%" change={-4.5} chart={<Sparkline type="bar" data={[70, 69, 71, 68, 66, 65, 63, 62]} width={260} height={48} color="var(--color-danger)" label="Cart exits, falling" className="w-full" />} />
          <Card flush title="At a glance" className="sm:col-span-2 lg:col-span-1">
            <div className="divide-y divide-border">
              <CompactStat label="Conversion" value="3.8%" data={[2, 3, 3, 4, 3, 4, 5, 5]} tone="success" />
              <CompactStat label="Returns" value="2.1%" data={[5, 4, 5, 4, 4, 3, 3, 2]} tone="danger" />
              <CompactStat label="Repeat buyers" value="41%" data={[4, 4, 4, 4, 4, 4, 4, 4]} tone="secondary" />
            </div>
          </Card>
        </div>
        <div className="mt-4 grid gap-4 xl:grid-cols-3">
          <Card title="Orders per day" className="min-w-0 xl:col-span-2" actions={<SegmentedControl label="Week" value={range} onChange={setRange} options={[{ value: 'week', label: 'This week' }, { value: 'last', label: 'Last week' }]} />}>
            <BarChart title="Orders per day" labels={WEEK_DAYS} series={[{ name: 'Orders', data: week }]} height={220} showLegend={false} />
          </Card>
          <Card title="Sales by channel" className="min-w-0">
            <DoughnutChart title="Sales by channel" data={[{ label: 'Website', value: 54 }, { label: 'Store', value: 28 }, { label: 'Phone', value: 18 }]} height={220} />
          </Card>
        </div>
      </Section>

      <Section id="w-summary" title="Summaries and goals" text="Compare, sum up, or show how far there is to go.">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Card title="Revenue summary" subtitle="December so far">
            <p className="text-3xl font-bold text-fg">{inr(1264500)}</p>
            <dl className="mt-4 space-y-2.5 text-sm">
              {([['Products', 942000], ['Shipping', 118500], ['Services', 204000]] as const).map(([k, v]) => <div key={k} className="flex justify-between border-t border-border pt-2.5"><dt className="text-fg-muted">{k}</dt><dd className="font-medium text-fg">{inr(v)}</dd></div>)}
            </dl>
          </Card>
          <Card title="This month and last" subtitle="Sample comparison">
            <table className="w-full text-sm">
              <thead><tr className="text-start text-xs text-fg-muted"><th scope="col" className="pb-2 text-start font-medium">Measure</th><th scope="col" className="pb-2 text-end font-medium">Dec</th><th scope="col" className="pb-2 text-end font-medium">Nov</th><th scope="col" className="pb-2 text-end font-medium">Change</th></tr></thead>
              <tbody>
                {([['Orders', 1842, 1736, 6.1], ['Customers', 326, 332, -1.8], ['Reviews', 48, 48, 0]] as const).map(([k, a, b, c]) => <tr key={k} className="border-t border-border"><th scope="row" className="py-2.5 text-start font-normal text-fg">{k}</th><td className="text-end font-medium text-fg tabular-nums">{num(a)}</td><td className="text-end text-fg-muted tabular-nums">{num(b)}</td><td className="text-end">{c === 0 ? <span className="text-xs text-fg-muted">No change</span> : <Change value={c} />}</td></tr>)}
              </tbody>
            </table>
          </Card>
          <Card title="Yearly goal">
            <div className="flex items-center gap-5">
              <ProgressRing value={76} size={112} stroke={10} tone="success" label="Yearly goal"><span className="text-xl font-bold text-fg">76%</span></ProgressRing>
              <div className="text-sm"><p className="font-medium text-fg">{inrShort(15200000)} of {inrShort(20000000)}</p><p className="mt-1 text-fg-muted">{inrShort(4800000)} to go in 15 weeks</p></div>
            </div>
          </Card>
          <Card title="Team goals">
            <ul className="space-y-4">
              {([['Reply within an hour', 92, 'success'], ['Ship the same day', 64, 'primary'], ['Reduce returns', 28, 'warning']] as const).map(([k, v, t]) => <li key={k}><p className="mb-1.5 flex justify-between text-sm"><span className="text-fg">{k}</span><span className="text-fg-muted">{v}%</span></p><Progress value={v} tone={t} size="sm" hideLabel label={k} /></li>)}
            </ul>
          </Card>
          <Card title="New customers" subtitle="Joined this week">
            <div className="flex items-end justify-between"><p className="text-3xl font-bold text-fg">84</p><AvatarGroup max={5} size="md" people={['Aditi Rao', 'Farhan Shah', 'Gauri Menon', 'Omkar Bhat', 'Ritu Verma', 'Sahil Jain', 'Yash Gupta'].map((name) => ({ name }))} /></div>
            <div className="mt-5 flex h-2 overflow-hidden rounded-full" aria-hidden="true"><span className="w-[58%] bg-primary" /><span className="w-[27%] bg-info" /><span className="flex-1 bg-warning" /></div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">{([['Website', '58%', 'bg-primary'], ['Referral', '27%', 'bg-info'], ['Store', '15%', 'bg-warning']] as const).map(([k, v, c]) => <li key={k} className="flex items-center gap-1.5"><span className={cn('size-2 rounded-full', c)} />{k} {v}</li>)}</ul>
          </Card>
          <Card title="Visits and sign-ups" className="min-w-0"><LineChart title="Visits and sign-ups" labels={WEEK_DAYS} series={[{ name: 'Visits', data: [320, 410, 380, 460, 520, 610, 480] }, { name: 'Sign-ups', data: [40, 62, 51, 70, 88, 104, 76] }]} height={180} smooth /></Card>
        </div>
      </Section>

      <Section id="w-work" title="People and work" text="Interactive cards for the side of a dashboard.">
        <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          <TasksWidget />
          <NotificationsWidget />
          <EventsWidget />
          <Card title="Activity">
            <Timeline events={[{ id: '1', title: 'Rohan closed a ticket', time: '10 minutes ago', icon: 'check-circle', tone: 'success' }, { id: '2', title: 'Meera uploaded three designs', time: '1 hour ago', icon: 'upload', tone: 'info' }, { id: '3', title: 'The nightly backup finished', time: '6 hours ago', icon: 'database', tone: 'primary' }]} />
          </Card>
          <Card flush>
            <div className="h-20 rounded-t-card bg-primary-soft" />
            <div className="-mt-9 flex flex-col items-center px-5 pb-5 text-center">
              <Avatar name="Ananya Rao" size="xl" status="online" className="rounded-full ring-4 ring-surface" />
              <p className="mt-2 font-semibold text-fg">Ananya Rao</p>
              <p className="text-sm text-fg-muted">Operations manager</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant={followed ? 'soft' : 'solid'} aria-pressed={followed} onClick={() => setFollowed(!followed)}>{followed ? 'Following' : 'Follow'}</Button>
                <Link to="/users/profiles" className="inline-flex h-8 items-center rounded-control border border-border px-3 text-sm font-medium text-fg hover:bg-surface-muted">Profile</Link>
              </div>
            </div>
          </Card>
          <Card title="Support team" subtitle="On shift now">
            <ul className="space-y-3">{([['Pooja Nambiar', 'online', '12 chats'], ['Sana Ali', 'busy', '9 chats'], ['Karan Patel', 'away', 'Back at 3 pm']] as const).map(([n, s, t]) => <li key={n} className="flex items-center gap-3"><Avatar name={n} size="sm" status={s} /><span className="flex-1 text-sm text-fg">{n}</span><span className="text-xs text-fg-muted">{t}</span></li>)}</ul>
          </Card>
        </div>
      </Section>

      <Section id="w-orders" title="Products and orders" text="Wide and tall cards for a store.">
        <div className="grid items-start gap-4 lg:grid-cols-3">
          <div className="relative flex overflow-hidden rounded-card border border-border bg-surface shadow-card max-sm:flex-col lg:col-span-2">
            <Ribbon tone="success" variant="tag" side="start">Best seller</Ribbon>
            <img src={SAMPLE_IMAGES[4]!.src} alt="Pattern of a sample product" loading="lazy" className="h-48 object-cover sm:h-auto sm:w-56" />
            <div className="flex-1 p-5">
              <h3 className="font-semibold text-fg">Handloom cotton throw</h3>
              <Rating value={4.6} size={16} readOnly showValue />
              <p className="mt-2 text-sm text-fg-muted">Woven in small batches. 38 left in the main warehouse.</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><p className="text-2xl font-bold text-fg">{inr(1899)}</p><Button size="sm" icon="plus" onClick={() => toast.success('Demo restock added', '20 more units, on this page only.')}>Restock</Button></div>
            </div>
          </div>
          <Card title="Order 1048" actions={<Badge tone="info">Packed</Badge>}>
            <ul className="space-y-2 text-sm">{([['Cotton throw × 2', 3798], ['Desk lamp × 1', 1249], ['Delivery', 0]] as const).map(([k, v]) => <li key={k} className="flex justify-between"><span className="text-fg-muted">{k}</span><span className="text-fg">{v ? inr(v) : 'Free'}</span></li>)}</ul>
            <p className="mt-3 flex justify-between border-t border-border pt-3 font-semibold text-fg"><span>Total</span><span>{inr(5047)}</span></p>
          </Card>
        </div>
      </Section>

      <Section id="w-modes" title="Light and dark" text="Cards read the theme of their nearest parent, so one page can mix both.">
        <div className="grid gap-4 md:grid-cols-2">
          {(['light', 'dark'] as const).map((m) => (
            <div key={m} data-theme={theme} data-mode={m} className="rounded-card border border-border bg-page p-5 text-fg">
              <p className="mb-3 text-sm font-medium">{m === 'light' ? 'Light' : 'Dark'}</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <StatCard label="Revenue" value={inr(482300)} change={12.4} icon="wallet" />
                <StatCard label="Refunds" value={inr(18450)} change={-3.2} icon="undo" tone="danger" />
              </div>
            </div>
          ))}
        </div>
      </Section>
    </>
  );
}
