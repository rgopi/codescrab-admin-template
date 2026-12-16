import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, kpiGrid, num, Panel, periodScale, RankList, row, StatusBadge, usePeriod, WEEK_DAYS } from './kit';

const TICKETS = [
  { id: '#18422', subject: 'UPI payment deducted but order not placed', customer: 'Rahul Verma', priority: 'Urgent', agent: 'Sana Ali', age: '12 min', status: 'Open' },
  { id: '#18419', subject: 'Unable to download GST invoice', customer: 'Kavya Reddy', priority: 'High', agent: 'Ajay Pandey', age: '48 min', status: 'In progress' },
  { id: '#18415', subject: 'Change delivery address', customer: 'Gurpreet Kaur', priority: 'Normal', agent: 'Divya Krishnan', age: '2 h', status: 'Pending' },
  { id: '#18409', subject: 'Refund not received after 7 days', customer: 'Farhan Qureshi', priority: 'High', agent: 'Sana Ali', age: '1 d', status: 'Escalated' },
  { id: '#18402', subject: 'How do I add a second GSTIN?', customer: 'Sunrise Gifting Desk', priority: 'Low', agent: 'Ajay Pandey', age: '2 d', status: 'Resolved' },
];

const PRIORITY: Record<string, string> = { Urgent: 'text-danger', High: 'text-warning', Normal: 'text-fg', Low: 'text-fg-muted' };

export default function SupportDashboard() {
  const [period, setPeriod] = usePeriod('7d');
  const k = periodScale[period] / periodScale['7d'];
  return (
    <>
      <DashboardHeader title="Support" description="Ticket volume, response times, satisfaction and agent workload." period={period} onPeriod={setPeriod} action={<Button icon="plus">New ticket</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Open tickets" value="184" change={-6.2} changeLabel="lower is better" icon="ticket" />
        <StatCard label="First response" value="14 min" change={-9.8} changeLabel="faster" icon="clock" tone="success" />
        <StatCard label="Resolution time" value="6.2 h" change={3.1} changeLabel="slower" icon="hourglass" tone="warning" />
        <StatCard label="CSAT" value="4.6 / 5" change={1.2} icon="smile" tone="info" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Tickets created and solved" className="xl:col-span-2">
          <LineChart title="Tickets created and solved per day" labels={WEEK_DAYS} series={[{ name: 'Created', data: [412, 438, 401, 455, 470, 288, 196].map((v) => Math.round(v * k)) }, { name: 'Solved', data: [398, 430, 420, 441, 466, 301, 214].map((v) => Math.round(v * k)) }]} height={280} format={num} />
        </Panel>
        <Panel title="By channel">
          <PieChart title="Tickets by channel" innerRatio={0.6} data={[{ label: 'WhatsApp', value: 38 }, { label: 'Email', value: 26 }, { label: 'Chat', value: 19 }, { label: 'Phone', value: 12 }, { label: 'Social', value: 5 }]} format={(v) => `${v}%`} height={250} />
        </Panel>
      </div>

      <div className={`${row}`}>
        <Panel title="Queue" flush>
          <Table
            rows={TICKETS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'subject', header: 'Ticket', cell: (r) => <><p className="font-medium text-fg">{r.subject}</p><p className="text-xs text-fg-muted">{r.id} · {r.customer}</p></> },
              { key: 'priority', header: 'Priority', cell: (r) => <span className={`font-medium ${PRIORITY[r.priority]}`}>{r.priority}</span> },
              { key: 'agent', header: 'Agent', hideBelow: 'md', cell: (r) => <span className="flex items-center gap-2"><Avatar name={r.agent} size="xs" />{r.agent}</span> },
              { key: 'age', header: 'Age', align: 'end', hideBelow: 'sm' },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Agents" subtitle="Solved this week, CSAT">
          <RankList
            items={[
              { id: 'a1', avatar: 'Divya Krishnan', label: 'Divya Krishnan', sub: 'CSAT 4.9 · Tamil, English', value: '214', progress: 100, tone: 'success' },
              { id: 'a2', avatar: 'Sana Ali', label: 'Sana Ali', sub: 'CSAT 4.7 · Hindi, Urdu, English', value: '196', progress: 92 },
              { id: 'a3', avatar: 'Ajay Pandey', label: 'Ajay Pandey', sub: 'CSAT 4.5 · Hindi, English', value: '171', progress: 80 },
              { id: 'a4', avatar: 'Bhavna Patel', label: 'Bhavna Patel', sub: 'CSAT 4.4 · Gujarati, English', value: '142', progress: 66, tone: 'warning' },
            ]}
          />
        </Panel>
        <Panel title="Top topics">
          <BarChart title="Tickets by topic" horizontal labels={['Payments and UPI', 'Delivery', 'Refunds', 'Invoices and GST', 'Account and login', 'Product questions']} series={[{ name: 'Tickets', data: [412, 361, 284, 198, 152, 121] }]} height={260} showLegend={false} />
        </Panel>
        <Panel title="Service levels">
          <RankList
            items={[
              { id: 's1', label: 'First response within 30 min', value: '91%', progress: 91, tone: 'success' },
              { id: 's2', label: 'Resolved within 24 h', value: '84%', progress: 84 },
              { id: 's3', label: 'Urgent resolved within 4 h', value: '72%', progress: 72, tone: 'warning' },
              { id: 's4', label: 'Reopened tickets', value: '4.1%', progress: 4.1 * 4, tone: 'danger' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
