import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, FY_MONTHS, inrShort, kpiGrid, Panel, RankList, row, StatusBadge } from './kit';

const LEAVE = [
  { id: 'lv1', name: 'Arjun Mehta', type: 'Earned leave', dates: '22–24 Dec', days: 3, status: 'Pending' },
  { id: 'lv2', name: 'Sneha Iyer', type: 'Sick leave', dates: '16 Dec', days: 1, status: 'Approved' },
  { id: 'lv3', name: 'Farhan Qureshi', type: 'Casual leave', dates: '26 Dec', days: 1, status: 'Pending' },
  { id: 'lv4', name: 'Lakshmi Narayan', type: 'Maternity leave', dates: '02 Jan – 25 Jun', days: 182, status: 'Approved' },
  { id: 'lv5', name: 'Gurpreet Kaur', type: 'Comp off', dates: '19 Dec', days: 1, status: 'Rejected' },
];

const OPENINGS = [
  { id: 'j1', role: 'Senior React developer', team: 'Engineering', location: 'Bengaluru · Hybrid', applicants: 214, stage: 'Interviews' },
  { id: 'j2', role: 'Payroll specialist', team: 'Finance', location: 'Pune', applicants: 86, stage: 'Screening' },
  { id: 'j3', role: 'Customer success lead', team: 'Support', location: 'Remote, India', applicants: 142, stage: 'Offer' },
  { id: 'j4', role: 'Field sales executive', team: 'Sales', location: 'Lucknow', applicants: 61, stage: 'Sourcing' },
];

export default function HrDashboard() {
  return (
    <>
      <DashboardHeader title="People" description="Headcount, hiring, attendance, leave and payroll." action={<Button icon="user-plus">Add employee</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Employees" value="486" change={3.4} changeLabel="since April" icon="users" />
        <StatCard label="Open positions" value="18" change={5} changeLabel="new this month" icon="briefcase" tone="info" />
        <StatCard label="Attendance today" value="93.2%" change={1.1} icon="fingerprint" tone="success" />
        <StatCard label="Attrition (12 months)" value="11.8%" change={-2.4} changeLabel="lower is better" icon="door-open" tone="warning" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Headcount" subtitle="Joiners and leavers by month" className="xl:col-span-2">
          <BarChart title="Joiners and leavers by month" labels={FY_MONTHS.slice(0, 9)} series={[{ name: 'Joined', data: [14, 11, 18, 9, 12, 16, 21, 13, 10], color: 'var(--color-success)' }, { name: 'Left', data: [6, 4, 7, 5, 8, 4, 6, 5, 3], color: 'var(--color-danger)' }]} height={280} />
        </Panel>
        <Panel title="By department">
          <PieChart title="Employees by department" innerRatio={0.6} data={[{ label: 'Engineering', value: 182 }, { label: 'Sales', value: 96 }, { label: 'Support', value: 74 }, { label: 'Operations', value: 58 }, { label: 'Finance and HR', value: 41 }, { label: 'Marketing', value: 35 }]} height={260} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Leave requests" flush className="xl:col-span-2">
          <Table
            rows={LEAVE}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Employee', cell: (r) => <span className="flex items-center gap-2"><Avatar name={r.name} size="xs" /><span className="text-fg">{r.name}</span></span> },
              { key: 'type', header: 'Type', hideBelow: 'sm' },
              { key: 'dates', header: 'Dates' },
              { key: 'days', header: 'Days', align: 'end', hideBelow: 'md' },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status === 'Approved' ? 'Completed' : r.status === 'Rejected' ? 'Cancelled' : 'Pending'} /> },
            ]}
          />
        </Panel>
        <Panel title="Today">
          <RankList
            items={[
              { id: 'p', icon: 'user-check', tone: 'success', label: 'Present', value: '412' },
              { id: 'w', icon: 'home', tone: 'info', label: 'Working from home', value: '41' },
              { id: 'l', icon: 'calendar', tone: 'warning', label: 'On leave', value: '22' },
              { id: 'a', icon: 'user-x', tone: 'danger', label: 'Absent, not informed', value: '11' },
            ]}
          />
          <div className="mt-5 border-t border-border pt-4">
            <p className="mb-2 text-sm font-medium text-fg">Birthdays this week</p>
            <div className="flex flex-wrap gap-3 text-xs text-fg-muted">
              {['Kavya Menon · Thu', 'Rohit Bansal · Fri', 'Joseph Mathew · Sun'].map((b) => (
                <span key={b} className="inline-flex items-center gap-1.5"><Avatar name={b} size="xs" />{b}</span>
              ))}
            </div>
          </div>
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Open positions" flush className="xl:col-span-2">
          <Table
            rows={OPENINGS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'role', header: 'Role', cell: (r) => <><p className="font-medium text-fg">{r.role}</p><p className="text-xs text-fg-muted">{r.team}</p></> },
              { key: 'location', header: 'Location', hideBelow: 'md' },
              { key: 'applicants', header: 'Applicants', align: 'end', sortValue: (r) => r.applicants },
              { key: 'stage', header: 'Stage', cell: (r) => <StatusBadge status={r.stage === 'Offer' ? 'Won' : r.stage === 'Interviews' ? 'In progress' : 'New'} /> },
            ]}
          />
        </Panel>
        <Panel title="Payroll" subtitle="December run">
          <LineChart title="Monthly payroll cost" labels={FY_MONTHS.slice(0, 9)} series={[{ name: 'Payroll', data: [21400000, 21600000, 21900000, 22100000, 22300000, 22800000, 23400000, 23500000, 23700000] }]} format={inrShort} height={180} showLegend={false} />
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div><p className="text-xs text-fg-muted">Gross</p><p className="font-semibold text-fg">{inrShort(23700000)}</p></div>
            <div><p className="text-xs text-fg-muted">PF and ESI</p><p className="font-semibold text-fg">{inrShort(2610000)}</p></div>
            <div><p className="text-xs text-fg-muted">TDS</p><p className="font-semibold text-fg">{inrShort(3180000)}</p></div>
            <div><p className="text-xs text-fg-muted">Pay date</p><p className="font-semibold text-fg">31 Dec</p></div>
          </div>
        </Panel>
      </div>
    </>
  );
}
