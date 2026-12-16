import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, FY_MONTHS, inr, inrShort, kpiGrid, Panel, RankList, row, StatusBadge, trend } from './kit';

const LISTINGS = [
  { id: 'r1', title: '3 BHK, Powai Lake View', city: 'Mumbai', area: 1450, price: 38500000, type: 'Sale', status: 'Under offer', tone: 'from-primary/25' },
  { id: 'r2', title: '2 BHK, Koramangala 5th Block', city: 'Bengaluru', area: 1120, price: 45000, type: 'Rent', status: 'Available', tone: 'from-success/25' },
  { id: 'r3', title: 'Villa plot, ECR', city: 'Chennai', area: 2400, price: 14400000, type: 'Sale', status: 'Available', tone: 'from-warning/25' },
  { id: 'r4', title: 'Office floor, Cyber City', city: 'Gurugram', area: 8200, price: 820000, type: 'Lease', status: 'Sold', tone: 'from-info/25' },
];

const ENQUIRIES = [
  { id: 'e1', name: 'Rajesh Khanna', property: '3 BHK, Powai Lake View', budget: 40000000, source: '99acres', status: 'Negotiation' },
  { id: 'e2', name: 'Shalini Gupta', property: '2 BHK, Koramangala', budget: 50000, source: 'Walk-in', status: 'Scheduled' },
  { id: 'e3', name: 'Thomas Varghese', property: 'Villa plot, ECR', budget: 15000000, source: 'Website', status: 'New' },
  { id: 'e4', name: 'Nikhil Jain', property: 'Office floor, Cyber City', budget: 900000, source: 'Broker', status: 'Won' },
];

export default function RealEstateDashboard() {
  return (
    <>
      <DashboardHeader title="Real estate" description="Listings, enquiries, site visits, bookings and rent collection." action={<Button icon="home-alt">Add listing</Button>} />

      <div className={kpiGrid}>
        <StatCard label="Active listings" value="248" change={6.8} icon="home" />
        <StatCard label="Site visits this month" value="412" change={14.2} icon="map-pin" tone="info" />
        <StatCard label="Bookings value" value={inrShort(186000000)} change={9.4} icon="rupee" tone="success" />
        <StatCard label="Rent collected" value="91.4%" change={-1.2} changeLabel="of ₹1.2 Cr due" icon="key" tone="warning" />
      </div>

      <div className={`${row} grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`}>
        {LISTINGS.map((l) => (
          <article key={l.id} className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
            <div className={`relative grid h-28 place-items-center bg-gradient-to-br ${l.tone} to-transparent`}>
              <Icon name={l.type === 'Lease' ? 'building' : l.title.includes('plot') ? 'map' : 'home'} size={40} className="text-fg-muted" />
              <span className="absolute start-3 top-3"><Badge tone={l.type === 'Sale' ? 'primary' : l.type === 'Rent' ? 'success' : 'info'}>{l.type}</Badge></span>
            </div>
            <div className="p-4">
              <h3 className="truncate font-semibold text-fg">{l.title}</h3>
              <p className="text-xs text-fg-muted">{l.city} · {l.area.toLocaleString('en-IN')} sq ft</p>
              <div className="mt-3 flex items-center justify-between">
                <p className="font-semibold text-fg">{l.type === 'Sale' ? inrShort(l.price) : `${inr(l.price)}/mo`}</p>
                <StatusBadge status={l.status} />
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Bookings" subtitle="Units booked per month" className="xl:col-span-2">
          <BarChart title="Units booked per month by type" stacked labels={FY_MONTHS.slice(0, 9)} series={[{ name: '1–2 BHK', data: trend(71, 9, 22, 0.04) }, { name: '3 BHK+', data: trend(72, 9, 11, 0.05) }, { name: 'Plots', data: trend(73, 9, 6, 0.02) }, { name: 'Commercial', data: trend(74, 9, 3, 0.03) }]} height={280} />
        </Panel>
        <Panel title="Listings by city">
          <PieChart title="Active listings by city" innerRatio={0.6} data={[{ label: 'Mumbai', value: 72 }, { label: 'Bengaluru', value: 64 }, { label: 'Pune', value: 41 }, { label: 'Chennai', value: 38 }, { label: 'Gurugram', value: 33 }]} height={250} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Recent enquiries" flush className="xl:col-span-2">
          <Table
            rows={ENQUIRIES}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Buyer', cell: (r) => <><p className="font-medium text-fg">{r.name}</p><p className="text-xs text-fg-muted">{r.source}</p></> },
              { key: 'property', header: 'Property', hideBelow: 'md' },
              { key: 'budget', header: 'Budget', align: 'end', sortValue: (r) => r.budget, cell: (r) => inrShort(r.budget) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
        <Panel title="Price per sq ft" subtitle="Average asking price, ₹">
          <LineChart title="Average asking price per square foot" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Mumbai', data: [26400, 26700, 26900, 27300, 27500, 27900] }, { name: 'Bengaluru', data: [11200, 11400, 11500, 11800, 12100, 12300] }, { name: 'Pune', data: [9100, 9200, 9300, 9500, 9600, 9700] }]} format={(v) => `₹${(v / 1000).toFixed(0)}K`} zeroBased={false} height={240} />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Top agents">
          <RankList
            items={[
              { id: 'a1', avatar: 'Rakesh Shetty', label: 'Rakesh Shetty', sub: 'Mumbai · 9 closings', value: inrShort(62000000) },
              { id: 'a2', avatar: 'Priyanka Das', label: 'Priyanka Das', sub: 'Bengaluru · 12 closings', value: inrShort(48000000) },
              { id: 'a3', avatar: 'Sameer Khan', label: 'Sameer Khan', sub: 'Pune · 7 closings', value: inrShort(29000000) },
            ]}
          />
        </Panel>
        <Panel title="Compliance">
          <RankList
            items={[
              { id: 'c1', icon: 'file-check', tone: 'success', label: 'RERA registrations up to date', value: '14 of 14' },
              { id: 'c2', icon: 'file-alert', tone: 'warning', label: 'Rent agreements expiring in 30 days', value: '9' },
              { id: 'c3', icon: 'rupee-receive', tone: 'danger', label: 'Rent overdue more than 15 days', value: inrShort(1040000) },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
