import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Rating } from '@/components/data/Display';
import { Alert } from '@/components/feedback/Feedback';
import { Table } from '@/components/tables/Table';
import { BarChart, LineChart, PieChart, Sparkline } from '@/plugins/charts/Charts';
import { IndiaMap } from '@/plugins/maps/Maps';
import { DashboardHeader, FY_MONTHS, inr, inrShort, kpiGrid, num, Panel, panelMenu, periodScale, RankList, row, StatusBadge, trend, usePeriod } from './kit';

const PRODUCTS = [
  { sku: 'EL-1042', name: 'Boat Rockerz 450 headphones', category: 'Electronics', price: 1499, sold: 1842, stock: 312, rating: 4.4 },
  { sku: 'FA-2210', name: 'Cotton kurta set, indigo', category: 'Fashion', price: 1299, sold: 1530, stock: 88, rating: 4.6 },
  { sku: 'HK-0871', name: 'Prestige pressure cooker 5 L', category: 'Home and kitchen', price: 2349, sold: 1204, stock: 46, rating: 4.7 },
  { sku: 'BT-3302', name: 'Ayurvedic hair oil 200 ml', category: 'Beauty', price: 349, sold: 2980, stock: 1240, rating: 4.2 },
  { sku: 'EL-1188', name: 'Wireless mouse M220', category: 'Electronics', price: 799, sold: 990, stock: 4, rating: 4.3 },
];

const ORDERS = [
  { id: '#40218', customer: 'Aditi Joshi', items: 3, total: 4297, pay: 'UPI', status: 'Paid' },
  { id: '#40217', customer: 'Mohammed Saleem', items: 1, total: 1499, pay: 'Card', status: 'Shipped' },
  { id: '#40216', customer: 'Priya Menon', items: 2, total: 2698, pay: 'COD', status: 'Pending' },
  { id: '#40215', customer: 'Harpreet Singh', items: 5, total: 8940, pay: 'UPI', status: 'Out for delivery' },
  { id: '#40214', customer: 'Lakshmi Narayan', items: 1, total: 349, pay: 'Net banking', status: 'Delivered' },
  { id: '#40213', customer: 'Rohit Bansal', items: 2, total: 3148, pay: 'Card', status: 'Refunded' },
];

const STATE_SALES: Record<string, number> = { 'IN-MH': 4820000, 'IN-KA': 3910000, 'IN-DL': 3640000, 'IN-TN': 2980000, 'IN-TG': 2410000, 'IN-GJ': 2120000, 'IN-UP': 1980000, 'IN-WB': 1620000, 'IN-KL': 1410000, 'IN-RJ': 1090000, 'IN-HR': 1010000, 'IN-PB': 760000, 'IN-MP': 740000, 'IN-AP': 720000, 'IN-OD': 480000, 'IN-BR': 410000, 'IN-AS': 290000, 'IN-JH': 240000, 'IN-CG': 210000, 'IN-UK': 190000, 'IN-GA': 180000, 'IN-HP': 120000, 'IN-JK': 110000, 'IN-CH': 100000 };

export default function EcommerceDashboard() {
  const [period, setPeriod] = usePeriod();
  const k = periodScale[period];
  return (
    <>
      <DashboardHeader title="E-commerce" description="Store sales, orders, products and customers." period={period} onPeriod={setPeriod} action={<Button icon="plus">Add product</Button>} />

      <Alert tone="warning" title="2 products are almost out of stock" className="mb-4" dismissible>
        Wireless mouse M220 has 4 units left and Prestige pressure cooker has 46. Reorder before the weekend sale.
      </Alert>

      <div className={kpiGrid}>
        <StatCard label="Gross sales" value={inrShort(3874000 * k)} change={14.2} icon="rupee" chart={<Sparkline data={trend(31, 14, 60, 0.03)} width={220} height={36} label="Sales trend" />} />
        <StatCard label="Orders" value={num(Math.round(2412 * k))} change={9.8} icon="shopping-bag" tone="info" chart={<Sparkline data={trend(32, 14, 50, 0.025)} width={220} height={36} color="var(--color-info)" label="Orders trend" />} />
        <StatCard label="Average order value" value={inr(1606)} change={3.9} icon="receipt" tone="success" chart={<Sparkline data={trend(33, 14, 40, 0.01)} width={220} height={36} color="var(--color-success)" label="AOV trend" />} />
        <StatCard label="Cart abandonment" value="68.2%" change={-1.7} changeLabel="lower is better" icon="cart-x" tone="danger" chart={<Sparkline data={trend(34, 14, 70, -0.005)} width={220} height={36} color="var(--color-danger)" label="Abandonment trend" />} />
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Sales and orders" subtitle="This financial year vs last" menu={panelMenu()} className="xl:col-span-2">
          <LineChart title="Monthly sales this year and last year" labels={FY_MONTHS} series={[{ name: 'FY 2026–27', data: trend(35, 12, 2600000, 0.045) }, { name: 'FY 2025–26', data: trend(36, 12, 2100000, 0.035) }]} format={inrShort} height={300} />
        </Panel>
        <Panel title="Payment methods">
          <PieChart title="Orders by payment method" innerRatio={0.6} data={[{ label: 'UPI', value: 54 }, { label: 'Cards', value: 21 }, { label: 'Cash on delivery', value: 14 }, { label: 'Net banking', value: 7 }, { label: 'EMI and wallets', value: 4 }]} format={(v) => `${v}%`} center="54%" centerLabel="UPI" height={240} />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Sales by state" className="xl:col-span-1">
          <IndiaMap label="Sales by state" values={STATE_SALES} formatValue={inrShort} zoomable={false} />
        </Panel>
        <Panel title="Top products" flush className="xl:col-span-2">
          <Table
            rows={PRODUCTS}
            rowKey={(r) => r.sku}
            hover
            stackOnMobile
            columns={[
              { key: 'name', header: 'Product', cell: (r) => <><p className="font-medium text-fg">{r.name}</p><p className="text-xs text-fg-muted">{r.sku} · {r.category}</p></> },
              { key: 'price', header: 'Price', align: 'end', sortValue: (r) => r.price, cell: (r) => inr(r.price), hideBelow: 'md' },
              { key: 'sold', header: 'Sold', align: 'end', sortValue: (r) => r.sold, cell: (r) => num(r.sold) },
              { key: 'stock', header: 'Stock', align: 'end', sortValue: (r) => r.stock, cell: (r) => <span className={r.stock < 50 ? 'font-semibold text-danger' : ''}>{num(r.stock)}</span> },
              { key: 'rating', header: 'Rating', hideBelow: 'lg', cell: (r) => <Rating value={r.rating} readOnly size={14} allowHalf label={`${r.rating} out of 5`} /> },
            ]}
          />
        </Panel>
      </div>

      <div className={`${row} xl:grid-cols-3`}>
        <Panel title="Latest orders" flush className="xl:col-span-2">
          <Table
            rows={ORDERS}
            rowKey={(r) => r.id}
            hover
            stackOnMobile
            columns={[
              { key: 'id', header: 'Order', cell: (r) => <span className="font-medium text-fg">{r.id}</span> },
              { key: 'customer', header: 'Customer' },
              { key: 'items', header: 'Items', align: 'end', hideBelow: 'md' },
              { key: 'pay', header: 'Payment', hideBelow: 'sm' },
              { key: 'total', header: 'Total', align: 'end', sortValue: (r) => r.total, cell: (r) => inr(r.total) },
              { key: 'status', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
            ]}
          />
        </Panel>
        <Panel title="Category revenue">
          <BarChart title="Revenue by category" horizontal labels={['Electronics', 'Fashion', 'Home and kitchen', 'Beauty', 'Grocery', 'Books']} series={[{ name: 'Revenue', data: [1420000, 980000, 760000, 410000, 220000, 84000].map((v) => Math.round(v * k)) }]} format={inrShort} height={260} showLegend={false} />
        </Panel>
      </div>

      <div className={`${row} lg:grid-cols-2`}>
        <Panel title="Fulfilment">
          <RankList
            items={[
              { id: 'p', icon: 'package', label: 'Waiting to pack', value: '84', tone: 'warning' },
              { id: 's', icon: 'truck', label: 'Shipped today', value: '312', tone: 'info' },
              { id: 'd', icon: 'check-circle', label: 'Delivered on time', value: '96.4%', tone: 'success', progress: 96 },
              { id: 'r', icon: 'refund', label: 'Return requests', value: '17', tone: 'danger' },
            ]}
          />
        </Panel>
        <Panel title="Top customers">
          <RankList
            items={[
              { id: 'c1', avatar: 'Ishita Banerjee', label: 'Ishita Banerjee', sub: 'Kolkata · 28 orders', value: inr(64200) },
              { id: 'c2', avatar: 'Vikram Rathore', label: 'Vikram Rathore', sub: 'Jaipur · 21 orders', value: inr(51870) },
              { id: 'c3', avatar: 'Ananya Pillai', label: 'Ananya Pillai', sub: 'Kochi · 19 orders', value: inr(47300) },
              { id: 'c4', avatar: 'Siddharth Rao', label: 'Siddharth Rao', sub: 'Bengaluru · 17 orders', value: inr(42150) },
            ]}
          />
        </Panel>
      </div>
    </>
  );
}
