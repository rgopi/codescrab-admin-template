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
import { formatCompact } from '@/utilities/format';
import type { ComponentDoc } from '../types';

const MONTHS = ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar'];
const revenue = [42, 48, 45, 53, 61, 58, 72, 80, 76, 84, 91, 98].map((v) => v * 100000);
const expenses = [30, 33, 35, 34, 40, 42, 45, 50, 49, 52, 55, 57].map((v) => v * 100000);
const inr = (v: number) => `₹${formatCompact(v)}`;

const commonProps = [
  { name: 'title', type: 'string', description: 'Required. Accessible name; also captions the hidden data table.' },
  { name: 'description', type: 'string', description: 'Longer summary for screen readers.' },
  { name: 'height', type: 'number', default: '280', description: 'Height in px. Width follows the container.' },
  { name: 'format', type: '(v: number) => string', description: 'Formats axis labels and tooltip values (e.g. ₹ with lakh/crore).' },
  { name: 'showLegend', type: 'boolean', default: 'true', description: 'Legend under the chart; click an item to hide that series.' },
];

const a11y = [
  'Each chart is an SVG with role="img" and an aria-label, inside a <figure> with a caption.',
  'A visually hidden data table repeats every value for screen readers.',
  'Colors come from the theme chart tokens, so contrast follows the active theme and dark mode.',
  'Legend items are buttons with aria-pressed.',
];

export const chartPluginDocs: ComponentDoc[] = [
  {
    slug: 'line-chart',
    name: 'Line and area charts',
    category: 'Charts',
    icon: 'chart-line-up',
    description: 'Line and area charts with several series, smooth or straight lines, stacking, hover tooltips and a toggling legend.',
    importCode: "import { LineChart, AreaChart } from '@/plugins/charts/Charts';",
    source: 'src/plugins/charts/Charts.tsx',
    keywords: ['line', 'area', 'trend', 'time series', 'svg chart'],
    examples: [
      {
        title: 'Line chart',
        render: () => <LineChart title="Revenue and expenses, FY 2026–27" labels={MONTHS} series={[{ name: 'Revenue', data: revenue }, { name: 'Expenses', data: expenses }]} format={inr} />,
        code: `<LineChart
  title="Revenue and expenses, FY 2026–27"
  labels={['Apr', 'May', 'Jun', ...]}
  series={[
    { name: 'Revenue', data: revenue },
    { name: 'Expenses', data: expenses },
  ]}
  format={(v) => '₹' + formatCompact(v)}
/>`,
      },
      {
        title: 'Stacked area chart',
        render: () => (
          <AreaChart
            title="Orders by channel"
            labels={MONTHS}
            stacked
            series={[
              { name: 'Website', data: [120, 132, 101, 134, 190, 230, 210, 250, 270, 260, 300, 320] },
              { name: 'App', data: [80, 92, 110, 120, 140, 150, 180, 190, 210, 230, 250, 280] },
              { name: 'Stores', data: [60, 62, 61, 64, 70, 72, 75, 76, 80, 79, 82, 85] },
            ]}
          />
        ),
        code: `<AreaChart title="Orders by channel" labels={months} stacked series={[...]} />`,
      },
    ],
    props: [
      ...commonProps,
      { name: 'labels', type: 'string[]', description: 'X-axis labels.' },
      { name: 'series', type: '{ name, data: number[], color? }[]', description: 'One entry per line.' },
      { name: 'area / stacked / smooth / showDots', type: 'boolean', default: 'false / false / true / false', description: 'Fill, stack, curve and point markers.' },
      { name: 'zeroBased', type: 'boolean', default: 'true', description: 'Start the y axis at zero.' },
    ],
    a11y,
  },
  {
    slug: 'bar-chart',
    name: 'Bar charts',
    category: 'Charts',
    icon: 'chart-column',
    description: 'Vertical and horizontal bar charts, grouped or stacked, with hover highlight and tooltips.',
    importCode: "import { BarChart, HorizontalBarChart } from '@/plugins/charts/Charts';",
    source: 'src/plugins/charts/Charts.tsx',
    keywords: ['bar', 'column', 'histogram', 'stacked bar'],
    examples: [
      {
        title: 'Grouped bars',
        render: () => (
          <BarChart
            title="Quarterly sales by region"
            labels={['Q1', 'Q2', 'Q3', 'Q4']}
            series={[
              { name: 'North', data: [32, 41, 38, 52] },
              { name: 'South', data: [45, 48, 55, 61] },
              { name: 'West', data: [28, 35, 42, 47] },
            ]}
          />
        ),
        code: `<BarChart title="Quarterly sales by region" labels={['Q1', 'Q2', 'Q3', 'Q4']} series={[...]} />`,
      },
      {
        title: 'Horizontal, stacked',
        render: () => (
          <HorizontalBarChart
            title="Tickets by city"
            height={260}
            stacked
            labels={['Mumbai', 'Bengaluru', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata']}
            series={[
              { name: 'Resolved', data: [320, 290, 260, 180, 170, 120] },
              { name: 'Open', data: [45, 60, 38, 22, 30, 18] },
            ]}
          />
        ),
        code: `<HorizontalBarChart title="Tickets by city" stacked labels={cities} series={[...]} />`,
      },
    ],
    props: [...commonProps, { name: 'labels / series', type: 'string[] / Series[]', description: 'Categories and values.' }, { name: 'horizontal / stacked', type: 'boolean', default: 'false', description: 'Orientation and stacking.' }, { name: 'radius', type: 'number', default: '4', description: 'Bar corner radius.' }],
    a11y,
  },
  {
    slug: 'pie-chart',
    name: 'Pie, doughnut and polar area',
    category: 'Charts',
    icon: 'chart-donut',
    description: 'Share-of-total charts: pie, doughnut with a centre total, and polar area where the radius shows the value.',
    importCode: "import { PieChart, DoughnutChart, PolarAreaChart } from '@/plugins/charts/Charts';",
    source: 'src/plugins/charts/Charts.tsx',
    keywords: ['pie', 'doughnut', 'donut', 'polar', 'share'],
    examples: [
      {
        title: 'Doughnut and pie',
        render: () => {
          const data = [
            { label: 'UPI', value: 52 },
            { label: 'Cards', value: 21 },
            { label: 'Net banking', value: 12 },
            { label: 'Wallets', value: 9 },
            { label: 'Cash on delivery', value: 6 },
          ];
          return (
            <div className="grid w-full gap-6 md:grid-cols-2">
              <DoughnutChart title="Payments by method (%)" data={data} centerLabel="Payments" center="100%" />
              <PieChart title="Payments by method, pie (%)" data={data} showLegend={false} />
            </div>
          );
        },
        code: `<DoughnutChart title="Payments by method" data={[{ label: 'UPI', value: 52 }, ...]} centerLabel="Payments" />
<PieChart title="Payments by method" data={data} />`,
      },
      {
        title: 'Polar area',
        render: () => (
          <PolarAreaChart
            title="Support channel volume"
            data={[
              { label: 'Email', value: 34 },
              { label: 'Chat', value: 48 },
              { label: 'Phone', value: 22 },
              { label: 'WhatsApp', value: 40 },
              { label: 'Social', value: 14 },
            ]}
          />
        ),
        code: `<PolarAreaChart title="Support channel volume" data={[{ label: 'Email', value: 34 }, ...]} />`,
      },
    ],
    props: [...commonProps, { name: 'data', type: '{ label, value, color? }[]', description: 'Slices.' }, { name: 'innerRatio', type: 'number', default: '0 (0.62 for doughnut)', description: 'Hole size as a share of the radius.' }, { name: 'center / centerLabel', type: 'ReactNode / string', description: 'Text in the doughnut hole (defaults to the total).' }],
    a11y,
  },
  {
    slug: 'radar-scatter-charts',
    name: 'Radar, scatter and bubble',
    category: 'Charts',
    icon: 'chart-radar',
    description: 'Radar for comparing profiles across axes; scatter and bubble for relationships between two or three measures.',
    importCode: "import { RadarChart, ScatterChart, BubbleChart } from '@/plugins/charts/Charts';",
    source: 'src/plugins/charts/Charts.tsx',
    keywords: ['radar', 'spider', 'scatter', 'bubble', 'correlation'],
    examples: [
      {
        title: 'Radar',
        render: () => (
          <RadarChart
            title="Product scores"
            labels={['Speed', 'Design', 'Support', 'Price', 'Features', 'Reliability']}
            max={10}
            series={[
              { name: 'Our product', data: [8, 9, 7, 6, 8, 9] },
              { name: 'Market average', data: [6, 6, 6, 7, 6, 7] },
            ]}
          />
        ),
        code: `<RadarChart title="Product scores" labels={axes} max={10} series={[...]} />`,
      },
      {
        title: 'Scatter and bubble',
        render: () => (
          <div className="grid w-full gap-6 md:grid-cols-2">
            <ScatterChart
              title="Ad spend vs leads"
              xLabel="Spend (₹ thousand)"
              yLabel="Leads"
              series={[
                { name: 'Search', points: [[12, 40], [18, 55], [25, 70], [30, 82], [40, 95], [48, 110]].map(([x, y]) => ({ x: x!, y: y! })) },
                { name: 'Social', points: [[10, 22], [16, 35], [22, 41], [28, 52], [35, 58], [45, 66]].map(([x, y]) => ({ x: x!, y: y! })) },
              ]}
            />
            <BubbleChart
              title="Cities: orders, average value and customers"
              xLabel="Orders"
              yLabel="Avg. value (₹)"
              series={[
                {
                  name: 'Cities',
                  points: [
                    { x: 820, y: 1450, r: 5200, label: 'Mumbai' },
                    { x: 760, y: 1320, r: 4800, label: 'Bengaluru' },
                    { x: 690, y: 1250, r: 4100, label: 'Delhi' },
                    { x: 420, y: 1100, r: 2300, label: 'Pune' },
                    { x: 380, y: 980, r: 1900, label: 'Jaipur' },
                  ],
                },
              ]}
              showLegend={false}
            />
          </div>
        ),
        code: `<ScatterChart title="Ad spend vs leads" xLabel="Spend" yLabel="Leads" series={[{ name: 'Search', points: [{ x: 12, y: 40 }, ...] }]} />
<BubbleChart title="Cities" series={[{ name: 'Cities', points: [{ x: 820, y: 1450, r: 5200, label: 'Mumbai' }, ...] }]} />`,
      },
    ],
    props: [...commonProps, { name: 'labels / series / max', type: 'Radar', description: 'Axis names, series and the outer value.' }, { name: 'series', type: '{ name, points: { x, y, r?, label? }[] }[]', description: 'Scatter and bubble points; r sets bubble size.' }, { name: 'xLabel / yLabel', type: 'string', description: 'Axis titles.' }],
    a11y,
  },
  {
    slug: 'gauge-funnel-sparkline',
    name: 'Gauge, funnel and sparkline',
    category: 'Charts',
    icon: 'gauge',
    description: 'Gauge for a single value against a target, funnel for stage-by-stage drop-off, and sparklines for tiny inline trends.',
    importCode: "import { GaugeChart, FunnelChart, Sparkline } from '@/plugins/charts/Charts';",
    source: 'src/plugins/charts/Charts.tsx',
    keywords: ['gauge', 'meter', 'funnel', 'conversion', 'sparkline', 'mini chart'],
    examples: [
      {
        title: 'Gauge',
        render: () => (
          <div className="grid w-full gap-6 sm:grid-cols-2">
            <GaugeChart title="Server load" value={68} label="CPU %" />
            <GaugeChart
              title="Customer satisfaction"
              value={4.3}
              min={1}
              max={5}
              format={(v) => v.toFixed(1)}
              label="CSAT out of 5"
              bands={[
                { to: 2.5, color: 'var(--color-danger)' },
                { to: 3.8, color: 'var(--color-warning)' },
                { to: 5, color: 'var(--color-success)' },
              ]}
            />
          </div>
        ),
        code: `<GaugeChart title="Server load" value={68} label="CPU %" />
<GaugeChart title="CSAT" value={4.3} min={1} max={5} bands={[{ to: 2.5, color: 'var(--color-danger)' }, ...]} />`,
      },
      {
        title: 'Funnel',
        render: () => (
          <FunnelChart
            title="Checkout funnel"
            data={[
              { label: 'Visited product', value: 24000 },
              { label: 'Added to cart', value: 9800 },
              { label: 'Started checkout', value: 5200 },
              { label: 'Paid', value: 3900 },
            ]}
          />
        ),
        code: `<FunnelChart title="Checkout funnel" data={[{ label: 'Visited product', value: 24000 }, ...]} />`,
      },
      {
        title: 'Sparklines',
        render: () => (
          <div className="flex flex-wrap items-center gap-6 text-sm">
            <span className="flex items-center gap-2">Revenue <Sparkline data={[5, 7, 6, 9, 8, 11, 13]} label="Revenue, last 7 days, rising" /></span>
            <span className="flex items-center gap-2">Refunds <Sparkline data={[9, 8, 8, 6, 7, 5, 4]} color="var(--color-danger)" label="Refunds, falling" /></span>
            <span className="flex items-center gap-2">Signups <Sparkline type="bar" data={[3, 5, 4, 6, 8, 7, 9, 12]} color="var(--color-success)" label="Signups per day" /></span>
          </div>
        ),
        code: `<Sparkline data={[5, 7, 6, 9, 8, 11, 13]} label="Revenue, last 7 days, rising" />
<Sparkline type="bar" data={signups} color="var(--color-success)" />`,
      },
    ],
    props: [
      { name: 'value / min / max', type: 'number', default: '— / 0 / 100', description: 'Gauge value and scale.' },
      { name: 'bands', type: '{ to, color }[]', description: 'Gauge colour zones.' },
      { name: 'data', type: '{ label, value }[] · number[]', description: 'Funnel stages, or sparkline values.' },
      { name: 'type', type: "'line' | 'bar'", default: "'line'", description: 'Sparkline style.' },
      { name: 'label', type: 'string', description: 'Sparkline accessible description.' },
    ],
    a11y,
  },
];
