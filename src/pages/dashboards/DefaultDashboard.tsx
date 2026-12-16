import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Timeline } from '@/components/data/Display';
import { Table } from '@/components/tables/Table';
import { AreaChart, BarChart, PieChart, Sparkline } from '@/plugins/charts/Charts';
import { DashboardHeader, FY_MONTHS, inr, inrShort, kpiGrid, num, Panel, panelMenu, periodScale, RankList, row, StatusBadge, trend, usePeriod } from './kit';

const ORDERS = [
  { id: 'ORD-20491', customer: 'Rahul Verma', city: 'Pune', date: '16 Dec', amount: 12480, status: 'Processing' },
  { id: 'ORD-20490', customer: 'Sneha Iyer', city: 'Chennai', date: '16 Dec', amount: 3250, status: 'Paid' },
  { id: 'ORD-20489', customer: 'Sunrise Gifting Desk', city: 'Mumbai', date: '15 Dec', amount: 48900, status: 'Shipped' },
  { id: 'ORD-20488', customer: 'Farhan Qureshi', city: 'Lucknow', date: '15 Dec', amount: 1899, status: 'Delivered' },
  { id: 'ORD-20487', customer: 'Kavya Reddy', city: 'Hyderabad', date: '14 Dec', amount: 7640, status: 'Pending' },
  { id: 'ORD-20486', customer: 'Gurpreet Kaur', city: 'Amritsar', date: '14 Dec', amount: 2150, status: 'Cancelled' },
];

export default function DefaultDashboard() {
  const [period, setPeriod] = usePeriod();
  const k = periodScale[period];
  const revenue = trend(11, 12, 1850000, 0.035);
  const expenses = trend(12, 12, 1250000, 0.02);
  return (
    <>
      <DashboardHeader title="Welcome back, Gopi" description="Here is what is happening across your business today." period={period} onPeriod={setPeriod} action={<Button icon="plus">New order</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Revenue" value={inrShort(2484000 * k)} change={12.4} icon="rupee" chart={<Sparkline data={trend(1, 14, 80, 0.04)} width={220} height={36} label="Revenue trend" />} />
        <StatCard label="Orders" value={num(Math.round(1846 * k))} change={8.1} icon="shopping-cart" tone="info" chart={<Sparkline data={trend(2, 14, 60, 0.03)} width={220} height={36} color="var(--color-info)" label="Orders trend" />} />
        <StatCard label="New customers" value={num(Math.round(412 * k))} change={-3.2} icon="users" tone="success" chart={<Sparkline data={trend(3, 14, 40, -0.01)} width={220} height={36} color="var(--color-success)" label="Customers trend" />} />
        <StatCard label="Refund rate" value="1.8%" change={-0.4} changeLabel="lower is better" icon="refund" tone="warning" chart={<Sparkline data={trend(4, 14, 20, -0.02)} width={220} height={36} color="var(--color-warning)" label="Refund trend" />} />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Revenue and expenses" subtitle="Financial year 2026–27" menu={panelMenu()} className="xl:col-span-2">
          <AreaChart title="Revenue and expenses by month" labels={FY_MONTHS} series={[{ name: 'Revenue', data: revenue }, { name: 'Expenses', data: expenses }]} format={inrShort} height={300} />
        </Panel>
        <Panel title="Sales by channel" menu={panelMenu()}>
          <PieChart
            title="Sales by channel"
            innerRatio={0.62}
            data={[
              { label: 'Website', value: 46 },
              { label: 'Mobile app', value: 28 },
              { label: 'Marketplaces', value: 17 },
              { label: 'Retail stores', value: 9 },
            ]}
            format={(v) => `${v}%`}
            center="₹24.8L"
            centerLabel="This month"
            height={240}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Recent orders" flush className="xl:col-span-2" actions={<Link to="/dashboards/ecommerce" className="text-sm font-medium text-link hover:underline">View all</Link>}>
          <Table
            rows={ORDERS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'id', header: 'Order', cell: (r) => <span className="font-medium text-fg">{r.id}</span> },
              { key: 'customer', header: 'Customer', cell: (r) => <><p className="text-fg">{r.customer}</p><p className="text-xs text-fg-muted">{r.city}</p></> },
              { key: 'date', header: 'Date', hideBelow: 'md' },
              { key: 'amount', header: 'Amount', align: 'end', sortValue: (r) => r.amount, cell: (r) => inr(r.amount) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
        <Panel title="Top regions" subtitle="Share of revenue">
          <RankList
            items={[
              { id: 'mh', label: 'Maharashtra', value: '24%', progress: 24 * 3, change: 4.2 },
              { id: 'ka', label: 'Karnataka', value: '18%', progress: 18 * 3, change: 2.1 },
              { id: 'dl', label: 'Delhi NCR', value: '15%', progress: 15 * 3, change: -1.3 },
              { id: 'tn', label: 'Tamil Nadu', value: '11%', progress: 11 * 3, change: 0.8 },
              { id: 'tg', label: 'Telangana', value: '9%', progress: 9 * 3, change: 3.4 },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2 xl:grid-cols-3`}>
        <Panel title="Weekly visitors">
          <BarChart title="Visitors by day" labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} series={[{ name: 'Visitors', data: [4200, 4810, 5120, 4980, 5630, 7210, 6840] }]} height={220} showLegend={false} />
        </Panel>
        <Panel title="Activity" subtitle="Last 24 hours">
          <Timeline
            events={[
              { id: '1', title: 'Payment of ₹48,900 received', time: '10 min ago', icon: 'credit-card', tone: 'success', description: 'Sunrise Gifting Desk, ORD-20489' },
              { id: '2', title: 'GST return GSTR-1 filed', time: '2 hours ago', icon: 'file-check', tone: 'info' },
              { id: '3', title: 'Stock low: Wireless Mouse M220', time: '5 hours ago', icon: 'package', tone: 'warning' },
              { id: '4', title: 'New team member: Arjun Nair', time: 'Yesterday', icon: 'user-plus', tone: 'primary' },
            ]}
          />
        </Panel>
        <Panel title="Goals this month" className="lg:col-span-2 xl:col-span-1">
          <RankList
            items={[
              { id: 'g1', label: 'Revenue', sub: `${inr(2484000)} of ${inr(3000000)}`, value: '83%', progress: 83, tone: 'primary' },
              { id: 'g2', label: 'New customers', sub: '412 of 500', value: '82%', progress: 82, tone: 'success' },
              { id: 'g3', label: 'Support CSAT', sub: '4.6 of 4.8', value: '96%', progress: 96, tone: 'info' },
              { id: 'g4', label: 'Returns under 2%', sub: '1.8% now', value: 'On track', progress: 100, tone: 'success' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
