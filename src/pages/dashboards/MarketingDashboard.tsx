import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart, ScatterChart } from '@/plugins/charts/Charts';
import { Change, DashboardHeader, inr, inrShort, kpiGrid, num, Panel, panelMenu, pct, periodScale, RankList, row, StatusBadge, trend, usePeriod } from './kit';

const CAMPAIGNS = [
  { id: 'c1', name: 'Diwali Mega Sale', channel: 'Meta Ads', spend: 840000, leads: 6420, roas: 5.8, status: 'Completed' },
  { id: 'c2', name: 'Year-end B2B webinar', channel: 'LinkedIn', spend: 310000, leads: 1180, roas: 3.1, status: 'Active' },
  { id: 'c3', name: 'Pongal and Sankranti', channel: 'Google Ads', spend: 450000, leads: 0, roas: 0, status: 'Scheduled' },
  { id: 'c4', name: 'Brand search', channel: 'Google Ads', spend: 220000, leads: 2940, roas: 7.4, status: 'Active' },
  { id: 'c5', name: 'Creator collab, Hindi', channel: 'YouTube', spend: 600000, leads: 1830, roas: 1.9, status: 'Review' },
];

export default function MarketingDashboard() {
  const [period, setPeriod] = usePeriod();
  const k = periodScale[period];
  return (
    <>
      <DashboardHeader title="Marketing" description="Campaign spend, acquisition cost, channels and content performance." period={period} onPeriod={setPeriod} action={<Button icon="megaphone">New campaign</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Ad spend" value={inrShort(2420000 * k)} change={5.2} icon="rupee" />
        <StatCard label="Leads" value={num(Math.round(12370 * k))} change={16.8} icon="magnet" tone="info" />
        <StatCard label="Cost per lead" value={inr(196)} change={-9.4} changeLabel="lower is better" icon="rupee-tag" tone="success" />
        <StatCard label="Return on ad spend" value="4.6x" change={0.8} icon="rupee-trend-up" tone="warning" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Leads by channel" subtitle="Weekly" menu={panelMenu()} className="xl:col-span-2">
          <BarChart title="Weekly leads by channel" stacked labels={['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8']} series={[{ name: 'Google', data: trend(61, 8, 900, 0.03) }, { name: 'Meta', data: trend(62, 8, 1100, 0.05) }, { name: 'LinkedIn', data: trend(63, 8, 320, 0.02) }, { name: 'Organic', data: trend(64, 8, 640, 0.04) }]} height={290} />
        </Panel>
        <Panel title="Audience">
          <PieChart title="Leads by age group" innerRatio={0.6} data={[{ label: '18–24', value: 22 }, { label: '25–34', value: 41 }, { label: '35–44', value: 23 }, { label: '45+', value: 14 }]} format={(v) => `${v}%`} height={220} />
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-border pt-4 text-center text-xs text-fg-muted">
            <div><p className="text-base font-semibold text-fg">Tier 1</p>58% of leads</div>
            <div><p className="text-base font-semibold text-fg">Tier 2 and 3</p>42% of leads</div>
          </div>
        </Panel>
      </div>

      <div className={`${row}`}>
        <Panel title="Campaigns" flush>
          <Table
            rows={CAMPAIGNS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Campaign', cell: (r) => <><p className="font-medium text-fg">{r.name}</p><p className="text-xs text-fg-muted">{r.channel}</p></> },
              { key: 'spend', header: 'Spend', align: 'end', sortValue: (r) => r.spend, cell: (r) => inr(r.spend) },
              { key: 'leads', header: 'Leads', align: 'end', sortValue: (r) => r.leads, cell: (r) => (r.leads ? num(r.leads) : '—'), hideBelow: 'sm' },
              { key: 'cpl', header: 'Cost per lead', align: 'end', hideBelow: 'md', sortValue: (r) => (r.leads ? r.spend / r.leads : 0), cell: (r) => (r.leads ? inr(Math.round(r.spend / r.leads)) : '—') },
              { key: 'roas', header: 'ROAS', align: 'end', sortValue: (r) => r.roas, cell: (r) => (r.roas ? <span className={r.roas < 2 ? 'font-semibold text-danger' : ''}>{r.roas.toFixed(1)}x</span> : '—') },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Spend vs leads" subtitle="Each dot is an ad set">
          <ScatterChart title="Ad set spend against leads" series={[{ name: 'Meta', points: [[42, 310], [58, 390], [80, 520], [96, 560], [120, 610], [35, 260]].map(([x, y]) => ({ x: x!, y: y! })) }, { name: 'Google', points: [[30, 290], [44, 380], [66, 470], [88, 540], [110, 700]].map(([x, y]) => ({ x: x!, y: y! })) }]} xLabel="Spend (₹ thousand)" yLabel="Leads" height={260} />
        </Panel>
        <Panel title="Email performance">
          <RankList
            items={[
              { id: 'o', label: 'Open rate', value: pct(38.4), progress: 38, change: 2.1 },
              { id: 'c', label: 'Click rate', value: pct(6.2), progress: 6 * 5, tone: 'info', change: 0.7 },
              { id: 'u', label: 'Unsubscribe rate', value: pct(0.4), progress: 4, tone: 'danger', change: -0.1 },
              { id: 'b', label: 'Bounce rate', value: pct(1.1), progress: 11, tone: 'warning', change: -0.2 },
            ]}
          />
        </Panel>
        <Panel title="Social followers">
          <LineChart title="Followers by network" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Instagram', data: [41200, 44800, 49100, 56300, 61800, 64900] }, { name: 'LinkedIn', data: [18200, 19100, 20400, 21900, 23800, 25200] }, { name: 'YouTube', data: [9100, 9800, 11200, 12900, 14100, 16800] }]} height={220} format={(v) => `${Math.round(v / 1000)}K`} />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Top content" subtitle="By leads generated">
          <RankList
            items={[
              { id: 'b1', icon: 'file-text', label: 'How to file GST returns in 10 minutes', sub: 'Blog · 22,760 views', value: '1,240 leads', change: 31.4 },
              { id: 'b2', icon: 'video', tone: 'danger', label: 'UPI AutoPay explained (Hindi)', sub: 'YouTube · 184K views', value: '980 leads', change: 12.0 },
              { id: 'b3', icon: 'file-download', tone: 'success', label: 'Payroll compliance checklist 2027', sub: 'E-book · 4,100 downloads', value: '820 leads', change: 8.6 },
            ]}
          />
        </Panel>
        <Panel title="Attribution" subtitle="Share of conversions, data-driven model">
          <div className="space-y-3">
            {[
              ['Paid search', 34, 4.1],
              ['Paid social', 27, 6.3],
              ['Organic', 21, -1.2],
              ['Email', 11, 0.4],
              ['Referral', 7, 1.0],
            ].map(([name, v, c]) => (
              <div key={name as string} className="flex items-center gap-3 text-sm">
                <span className="w-24 shrink-0 text-fg">{name}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(v as number) * 2.5}%` }} /></div>
                <span className="w-10 text-end font-medium text-fg tabular-nums">{v}%</span>
                <Change value={c as number} className="w-14 justify-end" />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </>
  );
}
