import { StatCard } from '@/components/cards/Card';
import { Progress } from '@/components/feedback/Feedback';
import { Table } from '@/components/tables/Table';
import { BarChart, GaugeChart, LineChart } from '@/plugins/charts/Charts';
import { IndiaMap } from '@/plugins/maps/Maps';
import { projectIndia } from '@/plugins/maps/projections';
import { DashboardHeader, Figure, inrShort, kpiGrid, num, Panel, RankList, row, StatusBadge, WEEK_DAYS } from './kit';

const HUBS = [
  { id: 'bhw', label: 'Bhiwandi hub', at: [73.06, 19.3] },
  { id: 'ggn', label: 'Gurugram hub', at: [77.03, 28.46] },
  { id: 'hsk', label: 'Hosur hub', at: [77.83, 12.74] },
  { id: 'kol', label: 'Kolkata hub', at: [88.36, 22.57] },
  { id: 'hyd', label: 'Hyderabad hub', at: [78.49, 17.39] },
  { id: 'ahd', label: 'Ahmedabad hub', at: [72.57, 23.02] },
  { id: 'gau', label: 'Guwahati hub', at: [91.74, 26.14] },
].map((h) => {
  const [x, y] = projectIndia(h.at[0]!, h.at[1]!);
  return { id: h.id, label: h.label, x, y, tone: 'primary' as const, size: 4 };
});

const SHIPMENTS = [
  { id: 'AWB 7812 4410', from: 'Bhiwandi', to: 'Indore', vehicle: 'MH 04 KL 2210', eta: 'Today 6 PM', progress: 82, status: 'In transit' },
  { id: 'AWB 7812 4407', from: 'Gurugram', to: 'Jaipur', vehicle: 'HR 26 DK 9014', eta: 'Today 2 PM', progress: 100, status: 'Delivered' },
  { id: 'AWB 7812 4402', from: 'Hosur', to: 'Kochi', vehicle: 'TN 70 AB 4421', eta: 'Tomorrow 11 AM', progress: 46, status: 'Delayed' },
  { id: 'AWB 7812 4398', from: 'Kolkata', to: 'Bhubaneswar', vehicle: 'WB 23 F 7788', eta: 'Today 9 PM', progress: 64, status: 'In transit' },
  { id: 'AWB 7812 4391', from: 'Hyderabad', to: 'Vijayawada', vehicle: 'TS 09 UB 3120', eta: 'Today 4 PM', progress: 95, status: 'Out for delivery' },
];

const DELIVERIES: Record<string, number> = { 'IN-MH': 48200, 'IN-DL': 31800, 'IN-KA': 29400, 'IN-TN': 24100, 'IN-UP': 22800, 'IN-GJ': 19700, 'IN-TG': 17200, 'IN-WB': 15900, 'IN-RJ': 12100, 'IN-HR': 10800, 'IN-KL': 9900, 'IN-MP': 8800, 'IN-AP': 8100, 'IN-PB': 6200, 'IN-BR': 5900, 'IN-OD': 4800, 'IN-AS': 3100, 'IN-JH': 2900, 'IN-CG': 2400, 'IN-UK': 2100 };

export default function LogisticsDashboard() {
  return (
    <>
      <DashboardHeader title="Logistics" description="Shipments, fleet, hubs and delivery performance." />

      <div className={kpiGrid}>
        <StatCard label="Shipments today" value="8,412" change={6.4} icon="package" />
        <StatCard label="On-time delivery" value="94.1%" change={1.8} icon="clock-check" tone="success" />
        <StatCard label="Trucks on the road" value="326" change={-2.1} changeLabel="of 360" icon="truck" tone="info" />
        <StatCard label="Cost per shipment" value="₹86" change={-4.2} changeLabel="lower is better" icon="rupee" tone="warning" />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Deliveries by state" subtitle="This month, with hubs">
          <IndiaMap label="Deliveries by state" values={DELIVERIES} formatValue={(v) => `${num(v)} deliveries`} markers={HUBS} zoomable={false} />
        </Panel>
        <Panel title="Live shipments" flush className="xl:col-span-2">
          <Table
            rows={SHIPMENTS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'id', header: 'Shipment', cell: (r) => <><p className="font-mono text-xs font-medium text-fg">{r.id}</p><p className="text-xs text-fg-muted">{r.vehicle}</p></> },
              { key: 'route', header: 'Route', cell: (r) => <span className="text-fg">{r.from} → {r.to}</span> },
              { key: 'progress', header: 'Progress', hideBelow: 'md', cell: (r) => <div className="w-28"><Progress value={r.progress} size="sm" tone={r.status === 'Delayed' ? 'danger' : 'primary'} label={`${r.id} progress`} /></div> },
              { key: 'eta', header: 'ETA', hideBelow: 'sm' },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Volume" subtitle="Parcels this week" className="xl:col-span-2">
          <BarChart title="Parcels per day by service" stacked labels={WEEK_DAYS} series={[{ name: 'Surface', data: [5200, 5480, 5310, 5620, 5890, 4210, 1980] }, { name: 'Express', data: [1840, 1920, 2010, 2110, 2340, 1620, 640] }, { name: 'Same day', data: [410, 460, 480, 520, 610, 380, 120] }]} height={280} format={num} />
        </Panel>
        <Panel title="Fleet utilisation">
          <GaugeChart title="Fleet utilisation" value={90.5} format={(v) => `${v.toFixed(0)}%`} label="326 of 360 trucks" height={190} />
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-border pt-4">
            <Figure label="In service" value="18" />
            <Figure label="Idle" value="16" />
            <Figure label="Fuel today" value={inrShort(412000)} />
          </div>
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Hub performance" subtitle="Parcels sorted per hour">
          <RankList
            items={[
              { id: 'h1', label: 'Bhiwandi', value: '4,820/h', progress: 96, tone: 'success' },
              { id: 'h2', label: 'Gurugram', value: '4,110/h', progress: 82 },
              { id: 'h3', label: 'Hosur', value: '3,640/h', progress: 73 },
              { id: 'h4', label: 'Kolkata', value: '2,210/h', progress: 44, tone: 'warning' },
            ]}
          />
        </Panel>
        <Panel title="Delivery time" subtitle="Average hours, metro to metro">
          <LineChart title="Average delivery time in hours" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Express', data: [30, 29, 28, 31, 27, 26] }, { name: 'Surface', data: [74, 72, 70, 78, 69, 66] }]} height={220} zeroBased={false} />
        </Panel>
        <Panel title="Exceptions">
          <RankList
            items={[
              { id: 'x1', icon: 'map-pin', tone: 'danger', label: 'Address not found', value: '64' },
              { id: 'x2', icon: 'phone', tone: 'warning', label: 'Customer not reachable', value: '112' },
              { id: 'x3', icon: 'rain', tone: 'info', label: 'Weather delay, Kerala', value: '38' },
              { id: 'x4', icon: 'refund', tone: 'secondary', label: 'Return to origin', value: '91' },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
