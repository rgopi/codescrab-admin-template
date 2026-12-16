import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Timeline } from '@/components/data/Display';
import { Table } from '@/components/tables/Table';
import { BarChart, FunnelChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, inrShort, kpiGrid, num, Panel, periodScale, RankList, row, StatusBadge, usePeriod } from './kit';

const LEADS = [
  { id: 'L-3301', name: 'Neha Kapoor', company: 'Sunrise Hospitals', source: 'Website', score: 92, status: 'Qualified' },
  { id: 'L-3300', name: 'Ravi Kumar', company: 'Kumar Textiles', source: 'Referral', score: 81, status: 'New' },
  { id: 'L-3299', name: 'Fatima Sheikh', company: 'EduSpark Academy', source: 'LinkedIn', score: 74, status: 'Proposal' },
  { id: 'L-3298', name: 'Anil Deshmukh', company: 'Deshmukh Builders', source: 'Trade show', score: 66, status: 'Negotiation' },
  { id: 'L-3297', name: 'Joseph Mathew', company: 'Kerala Spices Co.', source: 'Google Ads', score: 58, status: 'New' },
  { id: 'L-3296', name: 'Pooja Agarwal', company: 'Agarwal Jewellers', source: 'Website', score: 41, status: 'Lost' },
];

export default function CrmDashboard() {
  const [period, setPeriod] = usePeriod();
  const k = periodScale[period];
  return (
    <>
      <DashboardHeader title="CRM" description="Leads, pipeline stages, customer health and follow-ups." period={period} onPeriod={setPeriod} action={<Button icon="user-plus">Add lead</Button>} />

      <div className={kpiGrid}>
        <StatCard label="New leads" value={num(Math.round(864 * k))} change={11.3} icon="user-plus" />
        <StatCard label="Open opportunities" value="312" change={4.6} icon="target" tone="info" />
        <StatCard label="Customer lifetime value" value={inrShort(186000)} change={7.9} icon="rupee" tone="success" />
        <StatCard label="Churn" value="2.1%" change={-0.3} changeLabel="lower is better" icon="user-minus" tone="danger" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Pipeline by stage" subtitle="Open opportunities, value in ₹">
          <FunnelChart title="Pipeline value by stage" data={[{ label: 'Lead', value: 128000000 }, { label: 'Qualified', value: 74000000 }, { label: 'Proposal', value: 41000000 }, { label: 'Negotiation', value: 22000000 }, { label: 'Won', value: 11800000 }]} format={inrShort} height={280} />
        </Panel>
        <Panel title="Leads by source">
          <PieChart title="Leads by source" innerRatio={0.6} data={[{ label: 'Website', value: 312 }, { label: 'Referral', value: 188 }, { label: 'LinkedIn', value: 141 }, { label: 'Google Ads', value: 122 }, { label: 'Events', value: 101 }]} height={260} />
        </Panel>
        <Panel title="Follow-ups today">
          <Timeline
            events={[
              { id: '1', title: 'Call Neha Kapoor about the clinic plan', time: '10:30 AM', icon: 'phone', tone: 'primary' },
              { id: '2', title: 'Send revised quote to EduSpark', time: '12:00 PM', icon: 'mail', tone: 'info' },
              { id: '3', title: 'Demo for Deshmukh Builders', time: '3:00 PM', icon: 'video', tone: 'success', description: 'Google Meet, 45 min' },
              { id: '4', title: 'Renewal reminder: Kerala Spices', time: '5:30 PM', icon: 'bell', tone: 'warning' },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Hot leads" flush className="xl:col-span-2">
          <Table
            rows={LEADS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Lead', cell: (r) => <><p className="font-medium text-fg">{r.name}</p><p className="text-xs text-fg-muted">{r.company}</p></> },
              { key: 'source', header: 'Source', hideBelow: 'md' },
              {
                key: 'score',
                header: 'Score',
                sortValue: (r) => r.score,
                cell: (r) => (
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface-muted"><span className={`block h-full rounded-full ${r.score >= 80 ? 'bg-success' : r.score >= 60 ? 'bg-warning' : 'bg-danger'}`} style={{ width: `${r.score}%` }} /></span>
                    <span className="tabular-nums">{r.score}</span>
                  </span>
                ),
              },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
        <Panel title="Customer health">
          <RankList
            items={[
              { id: 'h', icon: 'heart', tone: 'success', label: 'Healthy', sub: 'Active, paying on time', value: '1,284', progress: 72, },
              { id: 'n', icon: 'alert-triangle', tone: 'warning', label: 'Needs attention', sub: 'Usage dropped 30%+', value: '362', progress: 20 },
              { id: 'r', icon: 'alert-octagon', tone: 'danger', label: 'At risk', sub: 'Overdue or complaints', value: '141', progress: 8 },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Deals won and lost" subtitle="Last 6 months">
          <BarChart title="Deals won and lost by month" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Won', data: [42, 48, 51, 46, 58, 39], color: 'var(--color-success)' }, { name: 'Lost', data: [21, 19, 24, 18, 22, 14], color: 'var(--color-danger)' }]} height={240} />
        </Panel>
        <Panel title="Top accounts by revenue">
          <RankList
            items={[
              { id: 'a1', avatar: 'Tata Steel', label: 'Tata Steel', sub: 'Manufacturing · Jamshedpur', value: inrShort(14200000), change: 12.1 },
              { id: 'a2', avatar: 'Apollo Hospitals', label: 'Apollo Hospitals', sub: 'Healthcare · Chennai', value: inrShort(9800000), change: 6.4 },
              { id: 'a3', avatar: 'Infosys', label: 'Infosys', sub: 'IT services · Bengaluru', value: inrShort(8100000), change: -2.2 },
              { id: 'a4', avatar: 'Zomato', label: 'Zomato', sub: 'Food delivery · Gurugram', value: inrShort(5600000), change: 18.9 },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
