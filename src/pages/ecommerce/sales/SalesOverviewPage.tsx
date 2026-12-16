import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card, StatCard } from '@/components/cards/Card';
import { Table } from '@/components/tables/Table';
import { AreaChart, BarChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, inr, inrShort, num, periodScale, RankList, usePeriod } from '../../dashboards/kit';
import { CATEGORIES, getCustomer, orderTotals, PAYMENT_METHODS, useOrders, useProducts } from '../data';
import { OrderStatusBadge, ProductImage, statGrid } from '../shared';

export default function SalesOverviewPage() {
  const [period, setPeriod] = usePeriod();
  const orders = useOrders();
  const products = useProducts();
  const s = periodScale[period];
  const valid = orders.filter((o) => o.status !== 'Cancelled');

  const days = useMemo(() => {
    const out = Array.from({ length: 30 }, () => ({ revenue: 0, orders: 0 }));
    valid.forEach((o) => {
      if (o.daysAgo < 30) {
        out[29 - o.daysAgo]!.revenue += orderTotals(o).total;
        out[29 - o.daysAgo]!.orders += 1;
      }
    });
    return out;
  }, [valid]);
  // The sample has a few orders a day; scale up so the store looks busy.
  const revenue = valid.filter((o) => o.daysAgo < 30).reduce((a, o) => a + orderTotals(o).total, 0) * 38 * s;
  const count = Math.round(valid.filter((o) => o.daysAgo < 30).length * 38 * s);
  const byCategory = CATEGORIES.map((c) => ({ label: c.name, value: products.filter((p) => p.category === c.id).reduce((a, p) => a + p.sold * p.price, 0) }));
  const byPayment = PAYMENT_METHODS.map((m) => ({ label: m, value: valid.filter((o) => o.payment === m).length }));
  const top = [...products].sort((a, b) => b.sold * b.price - a.sold * a.price).slice(0, 5);

  return (
    <>
      <DashboardHeader title="Sales overview" description="Revenue, orders and what is selling." period={period} onPeriod={setPeriod} />
      <div className={statGrid}>
        <StatCard label="Gross sales" value={inrShort(revenue)} change={12.4} icon="rupee" />
        <StatCard label="Orders" value={num(count)} change={8.1} icon="shopping-bag" tone="info" />
        <StatCard label="Average order value" value={inr(Math.round(revenue / Math.max(1, count)))} change={3.9} icon="receipt" tone="success" />
        <StatCard label="Cancellation rate" value="4.1%" change={-0.6} icon="ban" tone="danger" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_22rem]">
        <AreaChart
          title="Daily revenue, last 30 days"
          labels={days.map((_, i) => `${((i + 16) % 30) + 1}`)}
          series={[{ name: 'Revenue', data: days.map((d) => d.revenue * 38) }]}
          format={inrShort}
          showLegend={false}
        />
        <PieChart title="Payment methods" innerRatio={0.6} data={byPayment} centerLabel="Orders" />
      </div>
      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <BarChart title="Revenue by category" labels={byCategory.map((c) => c.label)} series={[{ name: 'Revenue', data: byCategory.map((c) => c.value) }]} format={inrShort} horizontal showLegend={false} height={320} />
        <Card title="Top products" actions={<Link to="/ecommerce/products/list" className="text-sm text-link hover:underline">All products</Link>}>
          <RankList
            items={top.map((p) => ({
              id: p.id,
              label: (
                <span className="flex items-center gap-2">
                  <ProductImage product={p} size="xs" />
                  {p.name}
                </span>
              ),
              sub: `${num(p.sold)} sold`,
              value: inrShort(p.sold * p.price),
              progress: (p.sold * p.price) / (top[0]!.sold * top[0]!.price) * 100,
            }))}
          />
        </Card>
      </div>
      <Card title="Latest orders" flush actions={<Link to="/ecommerce/orders/list" className="text-sm text-link hover:underline">All orders</Link>}>
        <Table
          rowKey={(o) => o.id}
          rows={orders.slice(0, 6)}
          hover
          stackOnMobile
          columns={[
            { key: 'n', header: 'Order', cell: (o) => <Link to={`/ecommerce/orders/details?id=${o.id}`} className="font-medium text-link hover:underline">{o.number}</Link> },
            { key: 'c', header: 'Customer', cell: (o) => getCustomer(o.customerId)?.name },
            { key: 'p', header: 'Payment', cell: (o) => o.payment, hideBelow: 'md' },
            { key: 't', header: 'Total', align: 'end', cell: (o) => inr(orderTotals(o).total) },
            { key: 's', header: 'Status', cell: (o) => <OrderStatusBadge status={o.status} /> },
          ]}
        />
      </Card>
    </>
  );
}
