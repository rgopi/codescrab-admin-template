import { StatCard } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { Table } from '@/components/tables/Table';
import { AreaChart, BarChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, Figure, FY_MONTHS, inr, inrShort, kpiGrid, Panel, panelMenu, RankList, row, StatusBadge, trend, usePeriod } from './kit';

const INVOICES = [
  { id: 'INV-1048', client: 'Sunrise Gifting Desk', issued: '02 Dec', due: '17 Dec', amount: 248000, gst: 44640, status: 'Pending' },
  { id: 'INV-1047', client: 'Sunrise Hospitals', issued: '28 Nov', due: '13 Dec', amount: 412500, gst: 74250, status: 'Overdue' },
  { id: 'INV-1046', client: 'EduSpark Academy', issued: '25 Nov', due: '10 Dec', amount: 96000, gst: 17280, status: 'Paid' },
  { id: 'INV-1045', client: 'Kerala Spices Co.', issued: '20 Nov', due: '05 Dec', amount: 58400, gst: 2920, status: 'Paid' },
  { id: 'INV-1044', client: 'Deshmukh Builders', issued: '18 Nov', due: '18 Dec', amount: 1240000, gst: 223200, status: 'Pending' },
];

export default function FinanceDashboard() {
  const [period, setPeriod] = usePeriod('12m');
  const income = trend(51, 12, 6200000, 0.03);
  const spend = trend(52, 12, 4700000, 0.02);
  return (
    <>
      <DashboardHeader title="Finance" description="Cash flow, receivables, expenses and tax for FY 2026–27." period={period} onPeriod={setPeriod} />

      <Alert tone="info" title="GSTR-3B for November is due on 20 December" className="mb-4">
        Output GST ₹8.42 lakh, input tax credit ₹5.17 lakh, net payable ₹3.25 lakh.
      </Alert>

      <div className={kpiGrid}>
        <StatCard label="Cash in bank" value={inrShort(38400000)} change={6.1} changeLabel="vs last quarter" icon="rupee-bank" />
        <StatCard label="Receivables" value={inrShort(19960000)} change={-8.2} changeLabel="lower is better" icon="rupee-receive" tone="warning" />
        <StatCard label="Payables" value={inrShort(7420000)} change={3.4} icon="rupee-send" tone="info" />
        <StatCard label="Net margin" value="23.8%" change={1.6} icon="rupee-percent" tone="success" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Cash flow" subtitle="Money in and out by month" menu={panelMenu()} className="xl:col-span-2">
          <AreaChart title="Money in and money out by month" labels={FY_MONTHS} series={[{ name: 'Money in', data: income, color: 'var(--color-success)' }, { name: 'Money out', data: spend, color: 'var(--color-danger)' }]} format={inrShort} height={300} />
        </Panel>
        <Panel title="Profit and loss" subtitle="Year to date">
          <div className="grid grid-cols-2 gap-4">
            <Figure label="Revenue" value={inrShort(income.slice(0, 9).reduce((a, b) => a + b, 0))} />
            <Figure label="Expenses" value={inrShort(spend.slice(0, 9).reduce((a, b) => a + b, 0))} />
            <Figure label="EBITDA" value={inrShort(15900000)} sub="27.1% margin" />
            <Figure label="Net profit" value={inrShort(13900000)} sub="after tax" />
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <p className="mb-2 text-xs text-fg-muted">Burn multiple</p>
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className="h-full w-[34%] rounded-full bg-success" /></div>
            <p className="mt-1 text-xs text-fg-muted">0.7x, healthy (under 1.5x)</p>
          </div>
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Expenses by category">
          <PieChart title="Expenses by category" innerRatio={0.6} data={[{ label: 'Salaries', value: 52 }, { label: 'Cloud and software', value: 14 }, { label: 'Rent and utilities', value: 11 }, { label: 'Marketing', value: 13 }, { label: 'Travel', value: 4 }, { label: 'Other', value: 6 }]} format={(v) => `${v}%`} height={260} />
        </Panel>
        <Panel title="Invoices" flush className="xl:col-span-2" footer={<p className="text-xs text-fg-muted">Amounts exclude GST; GST shown separately.</p>}>
          <Table
            rows={INVOICES}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'id', header: 'Invoice', cell: (r) => <><p className="font-medium text-fg">{r.id}</p><p className="text-xs text-fg-muted">{r.client}</p></> },
              { key: 'due', header: 'Due', hideBelow: 'sm' },
              { key: 'amount', header: 'Amount', align: 'end', sortValue: (r) => r.amount, cell: (r) => inr(r.amount) },
              { key: 'gst', header: 'GST', align: 'end', hideBelow: 'md', cell: (r) => inr(r.gst) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Receivables ageing">
          <BarChart title="Receivables by days outstanding" labels={['0–30', '31–60', '61–90', '90+']} series={[{ name: 'Outstanding', data: [11200000, 5100000, 2400000, 1260000] }]} format={inrShort} height={220} showLegend={false} />
        </Panel>
        <Panel title="Budget vs actual" subtitle="Department spend this quarter">
          <RankList
            items={[
              { id: 'e', label: 'Engineering', sub: `${inrShort(8100000)} of ${inrShort(9000000)}`, value: '90%', progress: 90 },
              { id: 'm', label: 'Marketing', sub: `${inrShort(3900000)} of ${inrShort(3500000)}`, value: '111%', progress: 100, tone: 'danger' },
              { id: 's', label: 'Sales', sub: `${inrShort(2600000)} of ${inrShort(3200000)}`, value: '81%', progress: 81, tone: 'success' },
              { id: 'o', label: 'Operations', sub: `${inrShort(1400000)} of ${inrShort(1800000)}`, value: '78%', progress: 78, tone: 'info' },
            ]}
          />
        </Panel>
        <Panel title="Tax calendar">
          <RankList
            items={[
              { id: 't1', icon: 'receipt-tax', tone: 'warning', label: 'GSTR-1 (monthly)', sub: 'Outward supplies', value: '11 Jan' },
              { id: 't2', icon: 'receipt-tax', tone: 'danger', label: 'GSTR-3B', sub: 'Summary return and payment', value: '20 Dec' },
              { id: 't3', icon: 'rupee-calendar', tone: 'info', label: 'TDS payment', sub: 'Deducted in December', value: '07 Jan' },
              { id: 't4', icon: 'rupee-calendar', tone: 'primary', label: 'Advance tax, 3rd instalment', sub: '75% of estimated tax', value: '15 Dec' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
