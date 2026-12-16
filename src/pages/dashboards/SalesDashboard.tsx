import { StatCard } from '@/components/cards/Card';
import { AvatarGroup } from '@/components/data/Display';
import { Table } from '@/components/tables/Table';
import { BarChart, GaugeChart, LineChart, RadarChart } from '@/plugins/charts/Charts';
import { DashboardHeader, Figure, FY_MONTHS, inr, inrShort, kpiGrid, Panel, panelMenu, periodScale, RankList, row, StatusBadge, trend, usePeriod } from './kit';

const DEALS = [
  { id: 'D-781', account: 'Tata Steel', owner: 'Kabir Singh', value: 4800000, stage: 'Negotiation', close: '22 Dec' },
  { id: 'D-779', account: 'Infosys', owner: 'Meera Joshi', value: 3250000, stage: 'Proposal', close: '28 Dec' },
  { id: 'D-774', account: 'Apollo Hospitals', owner: 'Arjun Nair', value: 2100000, stage: 'Won', close: '12 Dec' },
  { id: 'D-770', account: 'Zomato', owner: 'Diya Sharma', value: 1640000, stage: 'Qualified', close: '10 Jan' },
  { id: 'D-768', account: 'Mahindra Logistics', owner: 'Kabir Singh', value: 1380000, stage: 'Lost', close: '09 Dec' },
];

export default function SalesDashboard() {
  const [period, setPeriod] = usePeriod('90d');
  const k = periodScale[period] / 3.05;
  return (
    <>
      <DashboardHeader title="Sales" description="Targets, pipeline, team performance and deals closing soon." period={period} onPeriod={setPeriod} />

      <div className={kpiGrid}>
        <StatCard label="Bookings" value={inrShort(28600000 * k)} change={18.2} icon="rupee" />
        <StatCard label="Pipeline" value={inrShort(94200000 * k)} change={6.4} icon="filter" tone="info" />
        <StatCard label="Win rate" value="31.6%" change={2.3} icon="trophy" tone="success" />
        <StatCard label="Sales cycle" value="38 days" change={-4.8} changeLabel="shorter is better" icon="hourglass" tone="warning" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Bookings vs target" subtitle="FY 2026–27, by month" menu={panelMenu()} className="xl:col-span-2">
          <BarChart title="Monthly bookings against target" labels={FY_MONTHS} series={[{ name: 'Bookings', data: trend(41, 12, 8200000, 0.04) }, { name: 'Target', data: FY_MONTHS.map((_, i) => 8500000 + i * 350000) }]} format={inrShort} height={300} />
        </Panel>
        <Panel title="Quarter target">
          <GaugeChart title="Quarter target achieved" value={78} label="of ₹3.65 Cr" format={(v) => `${Math.round(v)}%`} bands={[{ to: 50, color: 'var(--color-danger)' }, { to: 80, color: 'var(--color-warning)' }, { to: 100, color: 'var(--color-success)' }]} height={200} />
          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4">
            <Figure label="Closed" value={inrShort(28600000)} />
            <Figure label="Remaining" value={inrShort(7900000)} sub="16 working days left" />
          </div>
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Leaderboard" subtitle="This quarter">
          <RankList
            items={[
              { id: 'k', avatar: 'Kabir Singh', label: 'Kabir Singh', sub: 'Enterprise · 9 deals', value: inrShort(9200000), progress: 115, tone: 'success' },
              { id: 'm', avatar: 'Meera Joshi', label: 'Meera Joshi', sub: 'Mid-market · 14 deals', value: inrShort(7400000), progress: 93 },
              { id: 'a', avatar: 'Arjun Nair', label: 'Arjun Nair', sub: 'Healthcare · 6 deals', value: inrShort(5600000), progress: 80 },
              { id: 'd', avatar: 'Diya Sharma', label: 'Diya Sharma', sub: 'Startups · 21 deals', value: inrShort(4100000), progress: 68, tone: 'warning' },
              { id: 'r', avatar: 'Rohan Das', label: 'Rohan Das', sub: 'SMB · 26 deals', value: inrShort(2300000), progress: 46, tone: 'danger' },
            ]}
          />
        </Panel>
        <Panel title="Revenue by region" className="xl:col-span-2">
          <LineChart title="Revenue by region per month" area stacked labels={FY_MONTHS} series={[{ name: 'West', data: trend(42, 12, 2900000, 0.03) }, { name: 'South', data: trend(43, 12, 2500000, 0.04) }, { name: 'North', data: trend(44, 12, 1900000, 0.035) }, { name: 'East', data: trend(45, 12, 900000, 0.05) }]} format={inrShort} height={280} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Deals closing soon" flush className="xl:col-span-2">
          <Table
            rows={DEALS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'account', header: 'Account', cell: (r) => <><p className="font-medium text-fg">{r.account}</p><p className="text-xs text-fg-muted">{r.id}</p></> },
              { key: 'owner', header: 'Owner', hideBelow: 'md' },
              { key: 'value', header: 'Value', align: 'end', sortValue: (r) => r.value, cell: (r) => inr(r.value) },
              { key: 'stage', header: 'Stage', cell: (r) => <StatusBadge status={r.stage} /> },
              { key: 'close', header: 'Close date', align: 'end', hideBelow: 'sm' },
            ]}
          />
        </Panel>
        <Panel title="Team skills" subtitle="Manager scores out of 10">
          <RadarChart title="Sales skills by team" labels={['Prospecting', 'Discovery', 'Demo', 'Negotiation', 'Closing', 'CRM hygiene']} series={[{ name: 'Enterprise', data: [7, 9, 8, 9, 8, 6] }, { name: 'SMB', data: [9, 6, 7, 6, 7, 8] }]} max={10} height={260} />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-3`}>
        <Panel title="Activities this week">
          <div className="grid grid-cols-2 gap-4">
            <Figure label="Calls" value="642" sub="+12% vs last week" />
            <Figure label="Meetings" value="118" sub="+4%" />
            <Figure label="Emails" value="1,904" sub="-3%" />
            <Figure label="Demos" value="37" sub="+9%" />
          </div>
        </Panel>
        <Panel title="Top products sold">
          <RankList
            items={[
              { id: 'p1', label: 'Payroll Pro', value: inrShort(11200000), progress: 82 },
              { id: 'p2', label: 'GST Suite', value: inrShort(8400000), progress: 61, tone: 'info' },
              { id: 'p3', label: 'Inventory Cloud', value: inrShort(5300000), progress: 39, tone: 'success' },
            ]}
          />
        </Panel>
        <Panel title="Deal room" subtitle="Tata Steel renewal">
          <p className="text-sm text-fg-muted">Legal review of the MSA is done. Waiting on the final price approval from procurement.</p>
          <div className="mt-4 flex items-center justify-between">
            <AvatarGroup people={[{ name: 'Kabir Singh' }, { name: 'Priya Nair' }, { name: 'Legal Team' }, { name: 'Finance Desk' }, { name: 'Ravi Kumar' }]} max={4} />
            <StatusBadge status="Negotiation" />
          </div>
        </Panel>
      </div>
    </>
  );
}
