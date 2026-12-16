import { StatCard } from '@/components/cards/Card';
import { Table } from '@/components/tables/Table';
import { BarChart, FunnelChart, LineChart, PieChart, Sparkline } from '@/plugins/charts/Charts';
import { WorldMap } from '@/plugins/maps/Maps';
import { Change, DashboardHeader, kpiGrid, num, Panel, panelMenu, pct, periodScale, RankList, row, trend, usePeriod } from './kit';

const DAYS = Array.from({ length: 30 }, (_, i) => `${i + 1} Nov`);
const VISITORS: Record<string, number> = { IN: 182400, US: 64200, GB: 21800, AE: 15400, SG: 9800, DE: 8700, CA: 7900, AU: 7100, BD: 6200, NP: 5400, SA: 4800, MY: 3900, LK: 3100, FR: 2900, JP: 2600, BR: 2100, NG: 1900, KE: 1500 };

const PAGES_ROWS = [
  { path: '/', title: 'Home', views: 84210, time: '1m 42s', bounce: 32.1, change: 6.2 },
  { path: '/pricing', title: 'Pricing', views: 31840, time: '2m 18s', bounce: 24.6, change: 12.8 },
  { path: '/blog/gst-invoicing-guide', title: 'GST invoicing guide', views: 22760, time: '4m 05s', bounce: 41.3, change: 31.4 },
  { path: '/features/upi-payments', title: 'UPI payments', views: 18410, time: '2m 51s', bounce: 28.9, change: -2.1 },
  { path: '/signup', title: 'Sign up', views: 12980, time: '1m 10s', bounce: 18.4, change: 4.7 },
  { path: '/docs/api', title: 'API docs', views: 9840, time: '5m 32s', bounce: 22.0, change: 9.3 },
];

export default function AnalyticsDashboard() {
  const [period, setPeriod] = usePeriod();
  const k = periodScale[period];
  return (
    <>
      <DashboardHeader title="Analytics" description="Traffic, engagement and conversions across web and app." period={period} onPeriod={setPeriod} />

      <div className={kpiGrid}>
        <StatCard label="Visitors" value={num(Math.round(384200 * k))} change={9.6} icon="users" chart={<Sparkline data={trend(21, 20, 50, 0.02)} width={220} height={36} label="Visitors trend" />} />
        <StatCard label="Page views" value={num(Math.round(1248000 * k))} change={7.2} icon="eye" tone="info" chart={<Sparkline data={trend(22, 20, 80, 0.015)} width={220} height={36} color="var(--color-info)" label="Page views trend" />} />
        <StatCard label="Avg. session" value="3m 24s" change={4.1} icon="clock" tone="success" chart={<Sparkline data={trend(23, 20, 30, 0.01)} width={220} height={36} color="var(--color-success)" label="Session trend" />} />
        <StatCard label="Bounce rate" value="34.8%" change={-2.6} changeLabel="lower is better" icon="door-open" tone="warning" chart={<Sparkline data={trend(24, 20, 30, -0.01)} width={220} height={36} color="var(--color-warning)" label="Bounce trend" />} />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Traffic" subtitle="Visitors and sessions per day" menu={panelMenu()} className="xl:col-span-2">
          <LineChart title="Visitors and sessions per day, November" labels={DAYS} series={[{ name: 'Visitors', data: trend(25, 30, 11000, 0.01, 0.18) }, { name: 'Sessions', data: trend(26, 30, 15500, 0.012, 0.16) }]} height={300} />
        </Panel>
        <Panel title="Devices">
          <PieChart title="Sessions by device" innerRatio={0.6} data={[{ label: 'Mobile', value: 68 }, { label: 'Desktop', value: 27 }, { label: 'Tablet', value: 5 }]} format={(v) => `${v}%`} center="68%" centerLabel="Mobile" height={220} />
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4 text-center text-xs text-fg-muted">
            <div><p className="text-base font-semibold text-fg">Android</p>54%</div>
            <div><p className="text-base font-semibold text-fg">iOS</p>14%</div>
            <div><p className="text-base font-semibold text-fg">Windows</p>21%</div>
          </div>
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Visitors by country" className="xl:col-span-2">
          <WorldMap label="Visitors by country" values={VISITORS} formatValue={(v) => `${num(v)} visitors`} zoomable={false} />
        </Panel>
        <Panel title="Traffic sources">
          <RankList
            items={[
              { id: 'org', icon: 'search', label: 'Organic search', sub: 'Google, Bing', value: '41.2%', progress: 41, change: 5.1 },
              { id: 'dir', icon: 'link', tone: 'info', label: 'Direct', value: '23.8%', progress: 24, change: 1.2 },
              { id: 'soc', icon: 'share', tone: 'success', label: 'Social', sub: 'Instagram, LinkedIn, X', value: '17.5%', progress: 18, change: 8.4 },
              { id: 'ref', icon: 'external-link', tone: 'warning', label: 'Referral', value: '9.9%', progress: 10, change: -0.6 },
              { id: 'mail', icon: 'mail', tone: 'secondary', label: 'Email', value: '7.6%', progress: 8, change: 2.3 },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Top pages" flush className="xl:col-span-2">
          <Table
            rows={PAGES_ROWS}
            rowKey={(r) => r.path}
            hover
            stackOnMobile
            columns={[
              { key: 'title', header: 'Page', cell: (r) => <><p className="font-medium text-fg">{r.title}</p><p className="font-mono text-xs text-fg-muted">{r.path}</p></> },
              { key: 'views', header: 'Views', align: 'end', sortValue: (r) => r.views, cell: (r) => num(Math.round(r.views * k)) },
              { key: 'time', header: 'Avg. time', align: 'end', hideBelow: 'md' },
              { key: 'bounce', header: 'Bounce', align: 'end', sortValue: (r) => r.bounce, cell: (r) => pct(r.bounce), hideBelow: 'sm' },
              { key: 'change', header: 'Change', align: 'end', sortValue: (r) => r.change, cell: (r) => <Change value={r.change} /> },
            ]}
          />
        </Panel>
        <Panel title="Conversion funnel">
          <FunnelChart title="Visitor to customer funnel" data={[{ label: 'Visited', value: 384200 }, { label: 'Viewed pricing', value: 96400 }, { label: 'Started sign-up', value: 21800 }, { label: 'Activated', value: 9600 }, { label: 'Paid', value: 3120 }]} format={num} height={260} />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Visitors by hour" subtitle="India Standard Time">
          <BarChart title="Average visitors by hour of day" labels={Array.from({ length: 24 }, (_, h) => `${h}:00`)} series={[{ name: 'Visitors', data: [320, 210, 150, 120, 140, 260, 610, 1040, 1520, 1890, 2140, 2280, 2190, 2050, 2010, 1980, 1920, 1890, 2050, 2310, 2420, 2160, 1440, 720] }]} height={220} showLegend={false} />
        </Panel>
        <Panel title="Languages" subtitle="Browser language of visitors">
          <RankList
            items={[
              { id: 'en', label: 'English', value: '61%', progress: 61 },
              { id: 'hi', label: 'हिन्दी Hindi', value: '18%', progress: 18, tone: 'info' },
              { id: 'ta', label: 'தமிழ் Tamil', value: '6%', progress: 6, tone: 'success' },
              { id: 'te', label: 'తెలుగు Telugu', value: '5%', progress: 5, tone: 'warning' },
              { id: 'mr', label: 'मराठी Marathi', value: '4%', progress: 4, tone: 'secondary' },
              { id: 'bn', label: 'বাংলা Bengali', value: '3%', progress: 3, tone: 'danger' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
