import { StatCard } from '@/components/cards/Card';
import { Table } from '@/components/tables/Table';
import { AreaChart, BarChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, Figure, FY_MONTHS, inr, inrShort, kpiGrid, Panel, panelMenu, RankList, row, StatusBadge, usePeriod } from './kit';

const COHORTS = [
  ['Jul', 100, 88, 81, 77, 74, 72],
  ['Aug', 100, 90, 84, 80, 77],
  ['Sep', 100, 87, 80, 76],
  ['Oct', 100, 91, 85],
  ['Nov', 100, 92],
  ['Dec', 100],
] as const;

const ACCOUNTS = [
  { id: 'acc1', name: 'Bharat Textiles', plan: 'Business', seats: 120, mrr: 179880, status: 'Active' },
  { id: 'acc2', name: 'Swasthya Clinics', plan: 'Pro', seats: 45, mrr: 40455, status: 'Trial' },
  { id: 'acc3', name: 'Kaveri Foods', plan: 'Business', seats: 80, mrr: 119920, status: 'At risk' },
  { id: 'acc4', name: 'Navi Logistics', plan: 'Enterprise', seats: 400, mrr: 520000, status: 'Active' },
  { id: 'acc5', name: 'Chai Point Cafes', plan: 'Pro', seats: 18, mrr: 16182, status: 'Churned' },
];

export default function SaasDashboard() {
  const [period, setPeriod] = usePeriod('12m');
  const mrr = [3820000, 4010000, 4180000, 4420000, 4590000, 4810000, 5060000, 5240000, 5480000, 5710000, 5930000, 6180000];
  return (
    <>
      <DashboardHeader title="SaaS metrics" description="Recurring revenue, growth, retention and plans." period={period} onPeriod={setPeriod} />

      <div className={kpiGrid}>
        <StatCard label="MRR" value={inrShort(6180000)} change={4.2} icon="rupee-trend-up" />
        <StatCard label="ARR" value={inrShort(74160000)} change={61.8} changeLabel="year on year" icon="rupee-calendar" tone="success" />
        <StatCard label="Paying customers" value="1,942" change={3.1} icon="building" tone="info" />
        <StatCard label="Net revenue retention" value="118%" change={2.0} icon="refresh" tone="warning" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="MRR growth" subtitle="FY 2026–27" menu={panelMenu()} className="xl:col-span-2">
          <AreaChart title="Monthly recurring revenue" labels={FY_MONTHS} series={[{ name: 'MRR', data: mrr }]} format={inrShort} height={280} showLegend={false} />
        </Panel>
        <Panel title="MRR movement" subtitle="December">
          <BarChart
            title="MRR movement in December"
            labels={['New', 'Expansion', 'Reactivation', 'Contraction', 'Churn']}
            stacked
            series={[{ name: 'Added', data: [312000, 184000, 21000, 0, 0], color: 'var(--color-success)' }, { name: 'Lost', data: [0, 0, 0, 48000, 219000], color: 'var(--color-danger)' }]}
            format={inrShort}
            height={220}
          />
          <div className="mt-3 border-t border-border pt-3 text-sm">
            <span className="text-fg-muted">Net new MRR </span>
            <span className="font-semibold text-success">+{inr(250000)}</span>
          </div>
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Retention cohorts" subtitle="% of customers still paying, by sign-up month" className="xl:col-span-2" flush>
          <div className="overflow-x-auto p-4">
            <table className="w-full min-w-[30rem] text-center text-xs">
              <thead className="text-fg-muted">
                <tr>
                  <th scope="col" className="p-1.5 text-start font-medium">Cohort</th>
                  {['M0', 'M1', 'M2', 'M3', 'M4', 'M5'].map((m) => (
                    <th key={m} scope="col" className="p-1.5 font-medium">{m}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COHORTS.map(([name, ...vals]) => (
                  <tr key={name}>
                    <th scope="row" className="p-1.5 text-start font-medium text-fg">{name}</th>
                    {Array.from({ length: 6 }, (_, i) => {
                      const v = vals[i];
                      return (
                        <td key={i} className="p-0.5">
                          {v !== undefined && (
                            <span className="block rounded px-1 py-1.5 font-medium tabular-nums" style={{ background: `color-mix(in oklab, var(--color-primary) ${Math.round((v - 60) * 2.2)}%, var(--color-surface))`, color: v > 85 ? 'var(--color-on-primary)' : 'var(--color-fg)' }}>
                              {v}%
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Customers by plan">
          <PieChart title="Paying customers by plan" innerRatio={0.6} data={[{ label: 'Starter', value: 1024 }, { label: 'Pro', value: 612 }, { label: 'Business', value: 268 }, { label: 'Enterprise', value: 38 }]} height={240} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Unit economics">
          <div className="grid grid-cols-2 gap-4">
            <Figure label="ARPA" value={inr(3182)} sub="per account per month" />
            <Figure label="CAC" value={inr(14200)} />
            <Figure label="LTV" value={inr(186000)} sub="LTV:CAC 13.1" />
            <Figure label="Payback" value="5.2 months" />
          </div>
        </Panel>
        <Panel title="Accounts to watch" flush className="xl:col-span-2">
          <Table
            rows={ACCOUNTS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Account', cell: (r) => <span className="font-medium text-fg">{r.name}</span> },
              { key: 'plan', header: 'Plan' },
              { key: 'seats', header: 'Seats', align: 'end', hideBelow: 'sm' },
              { key: 'mrr', header: 'MRR', align: 'end', sortValue: (r) => r.mrr, cell: (r) => inr(r.mrr) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Feature adoption" subtitle="% of active accounts using it weekly">
          <RankList
            items={[
              { id: 'f1', label: 'GST e-invoicing', value: '82%', progress: 82 },
              { id: 'f2', label: 'UPI payment links', value: '67%', progress: 67, tone: 'info' },
              { id: 'f3', label: 'WhatsApp reminders', value: '54%', progress: 54, tone: 'success' },
              { id: 'f4', label: 'Multi-branch inventory', value: '23%', progress: 23, tone: 'warning' },
            ]}
          />
        </Panel>
        <Panel title="System status">
          <RankList
            items={[
              { id: 's1', icon: 'server', tone: 'success', label: 'API (Mumbai region)', sub: 'p95 latency 182 ms', value: '99.98%' },
              { id: 's2', icon: 'database', tone: 'success', label: 'Database', sub: 'Replication lag 0.4 s', value: '100%' },
              { id: 's3', icon: 'mail', tone: 'warning', label: 'Email delivery', sub: 'Provider delays since 10:20', value: 'Degraded' },
              { id: 's4', icon: 'chat', tone: 'success', label: 'WhatsApp and SMS', value: '99.9%' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
