import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Timeline } from '@/components/data/Display';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart, RadarChart } from '@/plugins/charts/Charts';
import { DashboardHeader, inrShort, kpiGrid, Panel, RankList, row, StatusBadge } from './kit';

const TOPPERS = [
  { id: 's1', name: 'Aarav Gupta', cls: 'XII Science A', roll: 12, pct: 97.4, attendance: 98 },
  { id: 's2', name: 'Saanvi Reddy', cls: 'XII Commerce', roll: 4, pct: 96.8, attendance: 96 },
  { id: 's3', name: 'Mohammed Ayaan', cls: 'X B', roll: 21, pct: 96.2, attendance: 99 },
  { id: 's4', name: 'Ishaan Chatterjee', cls: 'XII Science B', roll: 9, pct: 95.6, attendance: 94 },
  { id: 's5', name: 'Diya Thomas', cls: 'X A', roll: 3, pct: 95.1, attendance: 97 },
];

const FEES = [
  { id: 'f1', student: 'Rohan Saxena', cls: 'IX C', due: 18500, since: '10 Oct', status: 'Overdue' },
  { id: 'f2', student: 'Ananya Das', cls: 'XI Arts', due: 22000, since: '10 Nov', status: 'Overdue' },
  { id: 'f3', student: 'Kabir Malhotra', cls: 'VI A', due: 12500, since: '10 Dec', status: 'Pending' },
  { id: 'f4', student: 'Meher Kaur', cls: 'VIII B', due: 14000, since: '10 Dec', status: 'Pending' },
];

export default function EducationDashboard() {
  return (
    <>
      <DashboardHeader title="School" description="Students, attendance, results, fees and events for session 2026–27." action={<Button icon="megaphone">Send notice</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Students" value="2,184" change={6.2} changeLabel="vs last session" icon="school" />
        <StatCard label="Teachers" value="126" change={4} changeLabel="new this session" icon="chalkboard" tone="info" />
        <StatCard label="Attendance today" value="94.6%" change={0.8} icon="user-check" tone="success" />
        <StatCard label="Fees collected" value={inrShort(48200000)} change={-3.1} changeLabel="of ₹5.6 Cr due" icon="rupee" tone="warning" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Attendance" subtitle="Last 4 weeks, by stage" className="xl:col-span-2">
          <LineChart title="Weekly attendance by stage" labels={['W1', 'W2', 'W3', 'W4']} series={[{ name: 'Primary (I–V)', data: [95.2, 94.1, 96.0, 95.4] }, { name: 'Middle (VI–VIII)', data: [93.8, 92.6, 94.4, 94.9] }, { name: 'Secondary (IX–XII)', data: [91.2, 89.6, 92.1, 93.0] }]} format={(v) => `${v.toFixed(0)}%`} zeroBased={false} height={280} showDots />
        </Panel>
        <Panel title="Students by stage">
          <PieChart title="Students by stage" innerRatio={0.6} data={[{ label: 'Pre-primary', value: 214 }, { label: 'Primary', value: 682 }, { label: 'Middle', value: 498 }, { label: 'Secondary', value: 790 }]} height={250} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Mid-term results" subtitle="Average marks by subject, class X">
          <BarChart title="Class X average marks by subject" labels={['English', 'Hindi', 'Maths', 'Science', 'Social sci.', 'Computer']} series={[{ name: 'Section A', data: [78, 74, 71, 76, 81, 88] }, { name: 'Section B', data: [74, 79, 66, 72, 77, 84] }]} height={260} />
        </Panel>
        <Panel title="Toppers" flush className="xl:col-span-2">
          <Table
            rows={TOPPERS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Student', cell: (r) => <><p className="font-medium text-fg">{r.name}</p><p className="text-xs text-fg-muted">{r.cls} · Roll {r.roll}</p></> },
              { key: 'pct', header: 'Percentage', align: 'end', sortValue: (r) => r.pct, cell: (r) => `${r.pct}%` },
              { key: 'attendance', header: 'Attendance', align: 'end', hideBelow: 'sm', sortValue: (r) => r.attendance, cell: (r) => `${r.attendance}%` },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Fee defaulters" flush>
          <Table
            rows={FEES}
            rowKey={(r) => r.id}
            hover
            columns={[
              { key: 'student', header: 'Student', cell: (r) => <><p className="text-fg">{r.student}</p><p className="text-xs text-fg-muted">{r.cls}</p></> },
              { key: 'due', header: 'Due', align: 'end', cell: (r) => inrShort(r.due) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
        <Panel title="School skills index" subtitle="Inspection scores out of 5">
          <RadarChart title="School skills index" labels={['Academics', 'Sports', 'Arts', 'Infrastructure', 'Safety', 'Parent satisfaction']} series={[{ name: '2026–27', data: [4.5, 3.9, 4.1, 4.2, 4.7, 4.3] }, { name: '2025–26', data: [4.3, 3.6, 3.8, 3.9, 4.5, 4.0] }]} max={5} height={260} />
        </Panel>
        <Panel title="Upcoming">
          <Timeline
            events={[
              { id: 'e1', title: 'Parent-teacher meeting, classes VI–VIII', time: '20 Dec, 9:00 AM', icon: 'users', tone: 'primary' },
              { id: 'e2', title: 'Winter break begins', time: '25 Dec', icon: 'snowflake', tone: 'info' },
              { id: 'e3', title: 'Pre-board exams, class XII', time: '06 Jan', icon: 'pencil', tone: 'warning' },
              { id: 'e4', title: 'Republic Day assembly', time: '26 Jan', icon: 'flag', tone: 'success' },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Transport">
          <RankList
            items={[
              { id: 'b1', icon: 'bus', label: 'Route 4, Whitefield', sub: '52 of 56 seats', value: 'On time', tone: 'success', progress: 93 },
              { id: 'b2', icon: 'bus', label: 'Route 7, Electronic City', sub: '48 of 56 seats', value: '12 min late', tone: 'warning', progress: 86 },
              { id: 'b3', icon: 'bus', label: 'Route 11, Hebbal', sub: '39 of 40 seats', value: 'On time', tone: 'success', progress: 98 },
            ]}
          />
        </Panel>
        <Panel title="Library">
          <RankList
            items={[
              { id: 'l1', icon: 'book', label: 'Books issued this month', value: '1,642' },
              { id: 'l2', icon: 'book', tone: 'danger', label: 'Overdue returns', value: '87' },
              { id: 'l3', icon: 'book', tone: 'success', label: 'Most read: Wings of Fire', sub: 'A. P. J. Abdul Kalam', value: '64 issues' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
