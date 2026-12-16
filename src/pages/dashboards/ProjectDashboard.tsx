import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { AvatarGroup, Timeline } from '@/components/data/Display';
import { Progress } from '@/components/feedback/Feedback';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, inrShort, kpiGrid, Panel, panelMenu, RankList, row, StatusBadge } from './kit';

const PROJECTS = [
  { id: 'p1', name: 'Customer portal v2', lead: 'Ananya Iyer', team: ['Ananya Iyer', 'Kabir Singh', 'Rohan Das', 'Meera Joshi'], progress: 72, due: '31 Jan', budget: 4200000, status: 'On track' },
  { id: 'p2', name: 'UPI AutoPay integration', lead: 'Aditya Kulkarni', team: ['Aditya Kulkarni', 'Diya Sharma'], progress: 45, due: '15 Jan', budget: 1800000, status: 'At risk' },
  { id: 'p3', name: 'Hindi and Tamil localisation', lead: 'Kavya Menon', team: ['Kavya Menon', 'Arjun Nair', 'Ishita Banerjee'], progress: 88, due: '22 Dec', budget: 900000, status: 'On track' },
  { id: 'p4', name: 'Warehouse app (Android)', lead: 'Vikram Rathore', team: ['Vikram Rathore', 'Siddharth Rao', 'Priya Nair', 'Joseph Mathew', 'Fatima Sheikh'], progress: 31, due: '28 Feb', budget: 6500000, status: 'Delayed' },
  { id: 'p5', name: 'SOC 2 readiness', lead: 'Neha Kapoor', team: ['Neha Kapoor', 'Ravi Kumar'], progress: 100, due: '30 Nov', budget: 1200000, status: 'Completed' },
];

export default function ProjectDashboard() {
  return (
    <>
      <DashboardHeader title="Projects" description="Delivery status, workload, milestones and budget across the portfolio." action={<Button icon="plus">New project</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Active projects" value="14" change={2} changeLabel="new this month" icon="folders" />
        <StatCard label="Tasks completed" value="1,286" change={12.4} icon="list-check" tone="success" />
        <StatCard label="Overdue tasks" value="23" change={-18.6} changeLabel="lower is better" icon="clock-alarm" tone="danger" />
        <StatCard label="Budget used" value="61%" change={4.0} changeLabel="vs plan" icon="rupee-wallet" tone="warning" />
      </div>

      <div className={`${row}`}>
        <Panel title="Portfolio" flush menu={panelMenu()}>
          <Table
            rows={PROJECTS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Project', cell: (r) => <><p className="font-medium text-fg">{r.name}</p><p className="text-xs text-fg-muted">Lead: {r.lead}</p></> },
              { key: 'team', header: 'Team', hideBelow: 'md', cell: (r) => <AvatarGroup people={r.team.map((name) => ({ name }))} max={3} size="xs" /> },
              { key: 'progress', header: 'Progress', sortValue: (r) => r.progress, cell: (r) => <div className="w-32"><Progress value={r.progress} size="sm" tone={r.status === 'Delayed' ? 'danger' : r.status === 'At risk' ? 'warning' : 'primary'} label={`${r.name} progress`} showValue /></div> },
              { key: 'due', header: 'Due', hideBelow: 'sm' },
              { key: 'budget', header: 'Budget', align: 'end', hideBelow: 'lg', sortValue: (r) => r.budget, cell: (r) => inrShort(r.budget) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Burn-down" subtitle="Customer portal v2, sprint 14" className="xl:col-span-2">
          <LineChart title="Sprint burn-down, remaining story points" labels={['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10']} series={[{ name: 'Ideal', data: [80, 72, 64, 56, 48, 40, 32, 24, 16, 8] }, { name: 'Actual', data: [80, 78, 70, 66, 55, 51, 43, 36, 29, 21] }]} height={280} smooth={false} showDots />
        </Panel>
        <Panel title="Tasks by status">
          <PieChart title="Tasks by status" innerRatio={0.62} data={[{ label: 'Done', value: 1286 }, { label: 'In progress', value: 214 }, { label: 'In review', value: 88 }, { label: 'To do', value: 402 }, { label: 'Blocked', value: 19 }]} height={250} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Team workload" subtitle="Open tasks per person">
          <BarChart title="Open tasks per person" horizontal labels={['Ananya', 'Kabir', 'Aditya', 'Kavya', 'Vikram', 'Diya']} series={[{ name: 'Open tasks', data: [14, 11, 19, 8, 22, 9] }]} height={240} showLegend={false} />
        </Panel>
        <Panel title="Upcoming milestones">
          <Timeline
            events={[
              { id: 'm1', title: 'Localisation goes live', time: '22 Dec', icon: 'flag', tone: 'success', description: 'Hindi and Tamil for web and app' },
              { id: 'm2', title: 'UPI AutoPay bank certification', time: '08 Jan', icon: 'shield-check', tone: 'warning' },
              { id: 'm3', title: 'Portal v2 beta for 50 customers', time: '15 Jan', icon: 'rocket', tone: 'primary' },
              { id: 'm4', title: 'Warehouse app pilot in Bhiwandi', time: '10 Feb', icon: 'warehouse', tone: 'info' },
            ]}
          />
        </Panel>
        <Panel title="Risks">
          <RankList
            items={[
              { id: 'r1', icon: 'alert-triangle', tone: 'danger', label: 'Bank API sandbox unstable', sub: 'UPI AutoPay · high impact', value: 'High' },
              { id: 'r2', icon: 'users', tone: 'warning', label: 'Two Android developers on leave', sub: 'Warehouse app · 2 weeks', value: 'Medium' },
              { id: 'r3', icon: 'rupee', tone: 'warning', label: 'Cloud costs 12% over plan', sub: 'Customer portal', value: 'Medium' },
              { id: 'r4', icon: 'file-text', tone: 'info', label: 'Translation review backlog', sub: 'Localisation', value: 'Low' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
