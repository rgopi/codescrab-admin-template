import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Stepper } from '@/components/navigation/Stepper';
import { Timeline } from '@/components/data/Display';
import { CopyButton } from '@/components/data/CodeBlock';
import { IndiaMap } from '@/plugins/maps/Maps';
import { projectIndia } from '@/plugins/maps/projections';
import { getCustomer, getProduct, useOrders, type Order } from '../data';
import { InfoList, OrderStatusBadge, ProductImage } from '../shared';

const STEPS = ['Order placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
const STEP_OF: Record<Order['status'], number> = { Pending: 0, Processing: 1, Shipped: 2, 'Out for delivery': 3, Delivered: 4, Cancelled: 0, Returned: 4 };
const STATE_CODE: Record<string, string> = {
  Maharashtra: 'IN-MH', Delhi: 'IN-DL', Punjab: 'IN-PB', 'Uttar Pradesh': 'IN-UP', Telangana: 'IN-TG', 'West Bengal': 'IN-WB', Kerala: 'IN-KL', 'Tamil Nadu': 'IN-TN', Gujarat: 'IN-GJ',
  Odisha: 'IN-OD', 'Madhya Pradesh': 'IN-MP', Karnataka: 'IN-KA', Rajasthan: 'IN-RJ', 'Jammu and Kashmir': 'IN-JK', Bihar: 'IN-BR', 'Himachal Pradesh': 'IN-HP', Haryana: 'IN-HR', Assam: 'IN-AS',
};
const xy = ([lng, lat]: [number, number]) => {
  const [x, y] = projectIndia(lng, lat);
  return { x, y };
};
const HUBS = ['Bhiwandi hub', 'Nagpur sort centre', 'Local delivery centre'];
const CITY_AT: Record<string, [number, number]> = {
  Mumbai: [72.88, 19.08], 'New Delhi': [77.21, 28.61], Chandigarh: [76.78, 30.73], Lucknow: [80.95, 26.85], Hyderabad: [78.49, 17.39], Kolkata: [88.36, 22.57], Kochi: [76.27, 9.93],
  Chennai: [80.27, 13.08], Ahmedabad: [72.57, 23.02], Pune: [73.86, 18.52], Bhubaneswar: [85.82, 20.3], Bhopal: [77.41, 23.26], Amritsar: [74.87, 31.63], Nagpur: [79.09, 21.15],
  Bengaluru: [77.59, 12.97], Jaipur: [75.79, 26.91], Srinagar: [74.8, 34.08], Mysuru: [76.64, 12.3], Thiruvananthapuram: [76.94, 8.52], Patna: [85.14, 25.59], Shimla: [77.17, 31.1],
  Gurugram: [77.03, 28.46], Guwahati: [91.74, 26.14], Surat: [72.83, 21.17],
};

export default function OrderTrackingPage() {
  const [params, setParams] = useSearchParams();
  const orders = useOrders();
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const order = orders.find((o) => o.id === params.get('id')) ?? orders.find((o) => o.status === 'Shipped' || o.status === 'Out for delivery') ?? orders[0]!;
  const customer = getCustomer(order.customerId);
  const step = STEP_OF[order.status];

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    const t = q.trim().toUpperCase();
    const hit = orders.find((o) => o.number === t || o.number === `CS-${t}` || o.awb === t);
    if (!hit) return setError('No order or AWB matches. Try an order number such as CS-48254.');
    setError('');
    setParams({ id: hit.id });
  };

  const scans = [
    ...order.history.map((h) => ({ title: h.status, time: h.at, where: h.status === 'Order placed' ? 'Online' : h.status === 'Delivered' ? customer?.city : 'Bhiwandi hub' })),
    ...(order.status === 'Shipped' ? [{ title: 'In transit', time: 'Expected today', where: HUBS[1] }] : []),
  ].reverse();

  return (
    <>
      <PageHeader title="Order tracking" description="Follow a shipment from the warehouse to the door." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Orders', to: '/ecommerce/orders/list' }, { label: 'Tracking' }]} />
      <form noValidate onSubmit={find} className="mb-6 flex max-w-xl items-start gap-2">
        <Field label="Order number or AWB" error={error} className="flex-1">
          <Input
            icon="search"
            value={q}
            invalid={!!error}
            onChange={(e) => {
              setQ(e.target.value);
              setError('');
            }}
            placeholder="CS-48254"
          />
        </Field>
        <Button type="submit" className="mt-7">
          Track
        </Button>
      </form>
      {order.status === 'Cancelled' && (
        <Alert tone="danger" className="mb-6" title="This order was cancelled before it shipped.">
          Nothing to track.
        </Alert>
      )}
      <Card
        title={
          <span className="flex flex-wrap items-center gap-2">
            <Link to={`/ecommerce/orders/details?id=${order.id}`} className="hover:text-link">
              {order.number}
            </Link>
            <OrderStatusBadge status={order.status} />
          </span>
        }
        subtitle={`${order.carrier} · AWB ${order.awb}`}
        actions={<CopyButton text={order.awb} label="Copy AWB" />}
      >
        <div className="overflow-x-auto pb-2">
          <Stepper className="min-w-[36rem]" current={order.status === 'Delivered' || order.status === 'Returned' ? STEPS.length : step} steps={STEPS.map((s, i) => ({ id: String(i), title: s }))} />
        </div>
        {order.status !== 'Delivered' && order.status !== 'Cancelled' && order.status !== 'Returned' && (
          <p className="mt-4 text-sm text-fg-muted">
            Expected delivery <span className="font-medium text-fg">{order.status === 'Out for delivery' ? 'today by 8 pm' : 'in 2 to 3 days'}</span>
          </p>
        )}
      </Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_24rem]">
        <Card title="Route">
          <IndiaMap
            label="Shipment route"
            zoomable={false}
            legend={false}
            selected={['IN-MH', STATE_CODE[customer?.state ?? ''] ?? 'IN-KA']}
            markers={[
              { id: 'from', label: 'Bhiwandi hub (dispatched)', ...xy([73.06, 19.3]), tone: 'primary' },
              ...(CITY_AT[customer?.city ?? ''] ? [{ id: 'to', label: `${customer?.city} (delivery)`, ...xy(CITY_AT[customer!.city]!), tone: 'success' as const }] : []),
            ]}
          />
        </Card>
        <div className="space-y-6">
          <Card title="Scan history">
            <Timeline events={scans.map((s, i) => ({ id: String(i), title: s.title, time: s.time, description: s.where, icon: i === 0 ? 'truck' : 'check', tone: i === 0 ? 'primary' : 'success' }))} />
          </Card>
          <Card title="Delivering to">
            <InfoList
              items={[
                ['Name', customer?.name],
                ['City', `${customer?.city}, ${customer?.state}`],
                ['Phone', customer?.phone],
              ]}
            />
            <ul className="mt-4 space-y-2">
              {order.lines.map((l, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <ProductImage product={getProduct(l.productId) ?? { category: 'electronics', name: l.name }} size="xs" />
                  <span className="flex-1 truncate">{l.name}</span>
                  <span className="text-fg-muted">× {l.qty}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
