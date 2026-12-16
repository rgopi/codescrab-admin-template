import { useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import {
  AreaChart,
  BarChart,
  BubbleChart,
  DoughnutChart,
  FunnelChart,
  GaugeChart,
  HorizontalBarChart,
  LineChart,
  PieChart,
  PolarAreaChart,
  RadarChart,
  ScatterChart,
  Sparkline,
} from '@/plugins/charts/Charts';
import { formatCompact, formatCurrency } from '@/utilities/format';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const inr = (v: number) => formatCurrency(v);
const lakh = (v: number) => `₹${formatCompact(v)}`;

/** Deterministic pseudo-random series so the demo looks the same on every load. */
function wave(n: number, base: number, swing: number, seed: number) {
  return Array.from({ length: n }, (_, i) => Math.round(base + swing * Math.sin(i / 1.7 + seed) + (swing / 2) * Math.cos(i * 1.3 + seed * 2) + i * (swing / 10)));
}

type Range = '6' | '12';

function Tile({ title, slug, children, wide }: { title: string; slug: string; children: ReactNode; wide?: boolean }) {
  return (
    <Card
      title={title}
      className={wide ? 'lg:col-span-2' : undefined}
      actions={
        <Link to={`/ui/plugins/${slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-link hover:underline">
          Docs <Icon name="arrow-right" size={14} className="rtl:rotate-180" />
        </Link>
      }
    >
      {children}
    </Card>
  );
}

/** One page with every chart type from the charts plugin, on shared sample data. */
export default function ChartsPage() {
  const [range, setRange] = useState<Range>('12');
  const n = Number(range);
  const labels = MONTHS.slice(12 - n);
  const d = useMemo(
    () => ({
      revenue: wave(12, 820000, 160000, 1).slice(12 - n),
      expenses: wave(12, 560000, 90000, 2).slice(12 - n),
      orders: wave(12, 1400, 300, 3).slice(12 - n),
      returns: wave(12, 120, 40, 4).slice(12 - n),
      visitors: wave(12, 42000, 9000, 5).slice(12 - n),
    }),
    [n],
  );

  const channels = [
    { label: 'Website', value: 46 },
    { label: 'Mobile app', value: 31 },
    { label: 'Marketplace', value: 14 },
    { label: 'Retail store', value: 9 },
  ];

  return (
    <>
      <PageHeader
        title="Charts"
        description="Every chart type in the CodeScrab charts plugin, drawn in SVG with no chart library. Colours follow the active theme; hover for values and click legend items to hide a series."
        breadcrumbs={[{ label: 'UI kit', to: '/ui/components' }, { label: 'Charts' }]}
        actions={<SegmentedControl label="Range" value={range} onChange={setRange} options={[{ value: '6', label: 'Last 6 months' }, { value: '12', label: '12 months' }]} />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Revenue', data: d.revenue, value: lakh(d.revenue.reduce((a, b) => a + b, 0)) },
          { label: 'Orders', data: d.orders, value: d.orders.reduce((a, b) => a + b, 0).toLocaleString('en-IN') },
          { label: 'Visitors', data: d.visitors, value: formatCompact(d.visitors.reduce((a, b) => a + b, 0)) },
          { label: 'Returns', data: d.returns, value: d.returns.reduce((a, b) => a + b, 0).toLocaleString('en-IN') },
        ].map((s, i) => (
          <div key={s.label} className="min-w-0 rounded-card border border-border bg-surface p-4 shadow-card">
            <p className="text-sm text-fg-muted">{s.label}</p>
            <p className="mt-1 text-xl font-semibold text-fg">{s.value}</p>
            <Sparkline data={s.data} width={160} height={36} type={i === 3 ? 'bar' : 'line'} label={`${s.label} trend`} className="mt-2 w-full" />
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Tile title="Line chart" slug="line-chart" wide>
          <LineChart title="Revenue and expenses" labels={labels} series={[{ name: 'Revenue', data: d.revenue }, { name: 'Expenses', data: d.expenses }]} smooth showDots format={lakh} />
        </Tile>
        <Tile title="Area chart" slug="line-chart">
          <AreaChart title="Visitors" labels={labels} series={[{ name: 'Visitors', data: d.visitors }]} smooth format={formatCompact} />
        </Tile>
        <Tile title="Stacked area" slug="line-chart">
          <AreaChart title="Orders and returns" labels={labels} series={[{ name: 'Orders', data: d.orders }, { name: 'Returns', data: d.returns }]} stacked />
        </Tile>
        <Tile title="Bar chart" slug="bar-chart">
          <BarChart title="Monthly orders" labels={labels} series={[{ name: 'Orders', data: d.orders }]} />
        </Tile>
        <Tile title="Stacked bar chart" slug="bar-chart">
          <BarChart title="Revenue and expenses, stacked" labels={labels} series={[{ name: 'Revenue', data: d.revenue }, { name: 'Expenses', data: d.expenses }]} stacked format={lakh} />
        </Tile>
        <Tile title="Horizontal bar chart" slug="bar-chart">
          <HorizontalBarChart title="Sales by region" labels={['North', 'South', 'East', 'West', 'Central']} series={[{ name: 'Sales', data: [4200000, 5100000, 2900000, 3800000, 2200000] }]} format={lakh} />
        </Tile>
        <Tile title="Pie chart" slug="pie-chart">
          <PieChart title="Orders by channel" data={channels} format={(v) => `${v}%`} />
        </Tile>
        <Tile title="Doughnut chart" slug="pie-chart">
          <DoughnutChart title="Orders by channel" data={channels} center="100%" centerLabel="All orders" format={(v) => `${v}%`} />
        </Tile>
        <Tile title="Polar area chart" slug="pie-chart">
          <PolarAreaChart title="Support tickets by type" data={[{ label: 'Billing', value: 38 }, { label: 'Delivery', value: 52 }, { label: 'Returns', value: 24 }, { label: 'Account', value: 17 }, { label: 'Other', value: 9 }]} />
        </Tile>
        <Tile title="Radar chart" slug="radar-scatter-charts">
          <RadarChart title="Team skills" labels={['Design', 'Frontend', 'Backend', 'Testing', 'DevOps', 'Support']} series={[{ name: 'Team A', data: [80, 92, 70, 65, 55, 75] }, { name: 'Team B', data: [60, 70, 88, 80, 82, 60] }]} max={100} />
        </Tile>
        <Tile title="Scatter chart" slug="radar-scatter-charts">
          <ScatterChart
            title="Discount against order value"
            xLabel="Discount %"
            yLabel="Order value"
            format={inr}
            series={[{ name: 'Orders', points: Array.from({ length: 24 }, (_, i) => ({ x: (i * 7) % 30, y: 1200 + ((i * 431) % 2600) })) }]}
          />
        </Tile>
        <Tile title="Bubble chart" slug="radar-scatter-charts">
          <BubbleChart
            title="Products: price, rating and sales"
            xLabel="Price"
            yLabel="Rating"
            format={(v) => `${v}`}
            series={[
              { name: 'Gifts', points: [{ x: 499, y: 4.1, r: 120, label: 'Mug set' }, { x: 1299, y: 4.5, r: 80, label: 'Hamper' }, { x: 2499, y: 4.7, r: 40, label: 'Premium box' }] },
              { name: 'Decor', points: [{ x: 799, y: 3.9, r: 70, label: 'Lamp' }, { x: 1899, y: 4.3, r: 55, label: 'Wall art' }, { x: 3499, y: 4.6, r: 25, label: 'Rug' }] },
            ]}
          />
        </Tile>
        <Tile title="Funnel chart" slug="gauge-funnel-sparkline">
          <FunnelChart title="Checkout funnel" data={[{ label: 'Visited', value: 42000 }, { label: 'Viewed product', value: 18400 }, { label: 'Added to cart', value: 6200 }, { label: 'Checkout', value: 2900 }, { label: 'Paid', value: 2350 }]} format={formatCompact} />
        </Tile>
        <Tile title="Gauge chart" slug="gauge-funnel-sparkline">
          <div className="grid grid-cols-2 gap-4">
            <GaugeChart title="Server load" value={62} label="CPU" format={(v) => `${Math.round(v)}%`} />
            <GaugeChart title="Monthly target" value={84} label="of target" format={(v) => `${Math.round(v)}%`} bands={[{ to: 50, color: 'var(--color-danger)' }, { to: 80, color: 'var(--color-warning)' }, { to: 100, color: 'var(--color-success)' }]} />
          </div>
        </Tile>
      </div>
    </>
  );
}
