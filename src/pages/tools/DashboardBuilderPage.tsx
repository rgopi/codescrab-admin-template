import { useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { EmptyState, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Drawer } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { AreaChart, BarChart, DoughnutChart, GaugeChart } from '@/plugins/charts/Charts';
import { Heatmap, Treemap } from '@/plugins/charts/MoreCharts';
import { DashboardGrid } from '@/plugins/dashboard/DashboardGrid';
import { addItem, normalizeItem, settle, type GridItem } from '@/plugins/dashboard/layout';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { createStore, newId, useStore } from '@/utilities/store';
import { FY_MONTHS, inr, inrShort, seeded, trend, WEEK_DAYS } from '../dashboards/kit';

interface Widget extends GridItem {
  kind: string;
  title?: string;
}
interface WidgetType {
  title: string;
  about: string;
  icon: string;
  w: number;
  h: number;
  /** `room` is the height left for a chart. */
  render: (title: string, room: number) => ReactNode;
}

const stat = (label: string, value: string, change: number, icon: string, tone: 'primary' | 'success' | 'warning' | 'info'): WidgetType => ({
  title: label, about: 'One figure with its change', icon, w: 3, h: 2,
  render: (title) => <StatCard label={title} value={value} change={change} icon={icon} tone={tone} className="h-full" />,
});
const hours = seeded(7);
const HEAT = WEEK_DAYS.map((_, d) => Array.from({ length: 12 }, (_, h) => Math.round(hours() * 20 + (h > 2 && h < 9 ? 30 : 6) + (d > 4 ? 14 : 0))));

const TYPES: Record<string, WidgetType> = {
  revenue: stat('Revenue', inr(1842500), 12.4, 'rupee', 'primary'),
  orders: stat('Orders', '1,284', 6.1, 'shopping-cart', 'success'),
  customers: stat('New customers', '362', -2.3, 'users', 'info'),
  returns: stat('Returns', '41', -8, 'refresh', 'warning'),
  trend: { title: 'Revenue trend', about: 'Area chart by month', icon: 'chart-line', w: 8, h: 4, render: (t, room) => <AreaChart title={t} labels={FY_MONTHS} series={[{ name: 'This year', data: trend(3, 12, 120000, 0.05) }, { name: 'Last year', data: trend(5, 12, 100000, 0.03) }]} format={inrShort} height={room - 28} /> },
  channels: { title: 'Sales by channel', about: 'Doughnut chart', icon: 'chart-pie', w: 4, h: 4, render: (t, room) => <DoughnutChart title={t} height={room - 52} data={[{ label: 'Website', value: 46 }, { label: 'Store', value: 28 }, { label: 'Marketplace', value: 18 }, { label: 'Phone', value: 8 }]} format={(v) => `${v}%`} /> },
  regions: { title: 'Sales by city', about: 'Bar chart', icon: 'chart-bar', w: 6, h: 4, render: (t, room) => <BarChart title={t} labels={['Mumbai', 'Delhi', 'Chennai', 'Pune', 'Kochi']} series={[{ name: 'Sales', data: [420000, 380000, 290000, 210000, 160000] }]} format={inrShort} height={room} /> },
  gauge: { title: 'Monthly target', about: 'Gauge', icon: 'gauge', w: 3, h: 3, render: (t, room) => <GaugeChart title={t} value={78} label="of the target" format={(v) => `${Math.round(v)}%`} height={room} /> },
  heat: { title: 'Busy hours', about: 'Heatmap by day and hour', icon: 'grid', w: 6, h: 4, render: (t, room) => <Heatmap title={t} rows={WEEK_DAYS} columns={Array.from({ length: 12 }, (_, i) => `${((i + 8) % 12) + 1}${i + 9 < 12 ? 'a' : 'p'}`)} data={HEAT} unit="Orders" cellHeight={Math.max(16, (room - 60) / 7)} /> },
  tree: { title: 'Sales by category', about: 'Treemap', icon: 'layout-dashboard', w: 6, h: 4, render: (t, room) => <Treemap title={t} height={room} format={inrShort} data={[{ label: 'Electronics', value: 620000 }, { label: 'Fashion', value: 410000 }, { label: 'Home', value: 300000 }, { label: 'Beauty', value: 180000 }, { label: 'Grocery', value: 150000 }, { label: 'Books', value: 70000 }]} /> },
  team: { title: 'Top sellers', about: 'List with progress', icon: 'trophy', w: 4, h: 4, render: () => (
    <ul className="grid gap-3">
      {[['Arjun Reddy', 92], ['Priya Nair', 81], ['Neha Gupta', 74], ['Rohan Mehta', 63]].map(([n, v]) => (
        <li key={n} className="flex items-center gap-3">
          <Avatar name={String(n)} size="sm" />
          <div className="min-w-0 flex-1"><p className="truncate text-sm text-fg">{n}</p><Progress value={Number(v)} size="xs" label={`${n}, share of target`} hideLabel /></div>
          <span className="text-sm font-medium tabular-nums">{v}%</span>
        </li>
      ))}
    </ul>
  ) },
};
const at = (kind: string, x: number, y: number): Widget => ({ id: kind, kind, x, y, w: TYPES[kind]!.w, h: TYPES[kind]!.h });
const DEFAULT: Widget[] = [at('revenue', 0, 0), at('orders', 3, 0), at('customers', 6, 0), at('returns', 9, 0), at('trend', 0, 2), at('channels', 8, 2), at('heat', 0, 6), at('tree', 6, 6)];
const store = createStore<Widget[]>(DEFAULT, {
  key: 'codescrab:dashboard-builder',
  read: (v) =>
    Array.isArray(v)
      ? settle((v as Record<string, unknown>[]).filter((i) => i && typeof i.id === 'string' && String(i.kind) in TYPES).map((i) => ({ id: String(i.id), kind: String(i.kind), ...(typeof i.title === 'string' && { title: i.title }), ...normalizeItem(i) })))
      : undefined,
});

export default function DashboardBuilderPage() {
  const saved = useStore(store);
  const [draft, setDraft] = useState<Widget[] | null>(null);
  const [adding, setAdding] = useState(false);
  const toast = useToast();
  const dialogs = useDialogs();
  const items = draft ?? saved;
  const nameOf = (w: Widget) => w.title ?? TYPES[w.kind]!.title;

  return (
    <>
      <PageHeader
        title="Dashboard builder"
        description="Arrange your own dashboard. Drag widgets, change their size, then save."
        actions={
          draft ? (
            <>
              <Button variant="outline" icon="plus" onClick={() => setAdding(true)}>Add widget</Button>
              <Button variant="ghost" tone="secondary" onClick={() => setDraft(DEFAULT)}>Restore default</Button>
              <Button variant="ghost" tone="secondary" onClick={() => setDraft(null)}>Cancel</Button>
              <Button icon="check" onClick={() => { store.set(draft); setDraft(null); toast.success('Dashboard saved', 'It is kept in this browser.'); }}>Save</Button>
            </>
          ) : (
            <Button icon="edit" onClick={() => setDraft(saved)}>Edit dashboard</Button>
          )
        }
      />
      {!items.length && (
        <EmptyState icon="layout-dashboard" title="This dashboard is empty" description="Add your first widget." actions={<Button icon="plus" onClick={() => { setDraft(items); setAdding(true); }}>Add widget</Button>} />
      )}
      <DashboardGrid
        items={items}
        onChange={setDraft}
        editing={!!draft}
        itemLabel={nameOf}
        itemActions={(w) => (
          <>
            <button
              type="button"
              aria-label={`Rename ${nameOf(w)}`}
              onClick={async () => {
                const title = await dialogs.prompt({ title: 'Rename widget', label: 'Title', defaultValue: nameOf(w), confirmLabel: 'Rename', validate: (v) => (v.trim() ? undefined : 'Enter a title.') });
                if (title) setDraft((d) => d && d.map((i) => (i.id === w.id ? { ...i, title: title.trim() } : i)));
              }}
              className="grid size-7 place-items-center rounded text-fg-muted hover:bg-surface-muted"
            >
              <Icon name="edit" size={15} />
            </button>
            <button type="button" aria-label={`Remove ${nameOf(w)}`} onClick={() => setDraft((d) => d && settle(d.filter((i) => i.id !== w.id)))} className="grid size-7 place-items-center rounded text-fg-muted hover:bg-surface-muted hover:text-danger">
              <Icon name="trash" size={15} />
            </button>
          </>
        )}
        render={(w) => {
          const type = TYPES[w.kind]!;
          const title = nameOf(w);
          // Card header and padding take about 100 px.
          return type.about.startsWith('One figure') ? type.render(title, 0) : (
            <Card title={title} className="h-full overflow-hidden">
              {type.render(title, w.h * 96 - 16 - 108)}
            </Card>
          );
        }}
      />
      <Drawer open={adding} onClose={() => setAdding(false)} title="Add widget">
        <ul className="grid gap-2">
          {Object.entries(TYPES).map(([kind, t]) => (
            <li key={kind}>
              <button
                type="button"
                onClick={() => {
                  setDraft((d) => addItem(d ?? saved, { id: newId(kind), kind, x: 0, y: 0, w: t.w, h: t.h }));
                  setAdding(false);
                  toast.success(`${t.title} added`);
                }}
                className="flex w-full items-center gap-3 rounded-card border border-border p-3 text-start hover:border-primary hover:bg-primary-soft"
              >
                <Icon name={t.icon} className="text-fg-subtle" />
                <span><span className="block text-sm font-medium text-fg">{t.title}</span><span className="block text-xs text-fg-muted">{t.about}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </Drawer>
    </>
  );
}
