import { useState } from 'react';
import { Badge } from '@/components/feedback/Feedback';
import { Card } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { inr, num } from '../../dashboards/kit';
import { EntityManager } from '../shared';

type Zone = { id: string; name: string; states: string; standard: number; express: number; freeAbove: number; days: string; cod: boolean };
type Carrier = { id: string; name: string; services: string; zones: string; rate: number; onTime: number; shipments: number; active: boolean };

const ZONES: Zone[] = [
  { id: 'z1', name: 'Within city', states: 'Bengaluru urban', standard: 29, express: 79, freeAbove: 299, days: 'Same or next day', cod: true },
  { id: 'z2', name: 'South India', states: 'Karnataka, Tamil Nadu, Kerala, Telangana, Andhra Pradesh', standard: 49, express: 99, freeAbove: 499, days: '2 to 3 days', cod: true },
  { id: 'z3', name: 'Metro cities', states: 'Delhi, Mumbai, Kolkata, Pune, Ahmedabad', standard: 49, express: 129, freeAbove: 499, days: '2 to 4 days', cod: true },
  { id: 'z4', name: 'Rest of India', states: 'All other states', standard: 69, express: 149, freeAbove: 799, days: '4 to 7 days', cod: true },
  { id: 'z5', name: 'North East and islands', states: 'Assam, Meghalaya, Andaman and Nicobar, Ladakh and more', standard: 99, express: 199, freeAbove: 999, days: '6 to 10 days', cod: false },
];
const CARRIERS: Carrier[] = [
  { id: 'k1', name: 'Delhivery', services: 'Surface, Express, COD', zones: 'All India', rate: 42, onTime: 94.2, shipments: 18420, active: true },
  { id: 'k2', name: 'Blue Dart', services: 'Express, Priority', zones: 'Metro, South India', rate: 78, onTime: 97.1, shipments: 6210, active: true },
  { id: 'k3', name: 'Ekart', services: 'Surface, COD', zones: 'All India', rate: 38, onTime: 92.8, shipments: 9840, active: true },
  { id: 'k4', name: 'India Post', services: 'Speed Post', zones: 'All India, remote PIN codes', rate: 35, onTime: 86.5, shipments: 2140, active: true },
  { id: 'k5', name: 'Shadowfax', services: 'Same day, Next day', zones: 'Within city', rate: 45, onTime: 95.6, shipments: 4120, active: true },
  { id: 'k6', name: 'DTDC', services: 'Surface, Express', zones: 'Rest of India', rate: 40, onTime: 90.4, shipments: 1180, active: false },
];

function Rules() {
  const toast = useToast();
  const [r, setR] = useState({ weight: true, fragile: true, gift: false, label: true });
  const set = (k: keyof typeof r, v: boolean) => {
    setR((x) => ({ ...x, [k]: v }));
    toast.success('Shipping rule saved');
  };
  return (
    <Card title="Shipping rules">
      <div className="grid gap-5 md:grid-cols-2">
        <Switch checked={r.weight} onChange={(v) => set('weight', v)} label="Charge extra over 5 kg" description="₹20 for every kilogram above 5 kg." />
        <Switch checked={r.fragile} onChange={(v) => set('fragile', v)} label="Fragile handling" description="Glass and appliances ship with extra padding." />
        <Switch checked={r.gift} onChange={(v) => set('gift', v)} label="Gift wrapping" description="Offer gift wrap for ₹49 at checkout." />
        <Switch checked={r.label} onChange={(v) => set('label', v)} label="Print labels automatically" description="Create the label when an order is packed." />
      </div>
    </Card>
  );
}

export default function ShippingPage() {
  return (
    <>
      <PageHeader title="Shipping" description="Where you deliver, what it costs and which couriers carry it." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Sales and finance' }, { label: 'Shipping' }]} />
      <Rules />
      <Tabs
      className="mt-6"
      tabs={[
        {
          id: 'zones',
          label: 'Zones and rates',
          icon: 'map-pin',
          content: (
            <EntityManager<Zone>
              embedded
              title="Zones and rates"
              description="Rates by region, with free shipping thresholds."
              noun="zone"
              icon="map-pin"
              initial={ZONES}
              blank={{ name: '', states: '', standard: 49, express: 99, freeAbove: 499, days: '3 to 5 days', cod: true }}
              validate={(z) => (z.express < z.standard ? 'Express should cost at least as much as standard.' : undefined)}
              stats={(rows) => [
                { label: 'Zones', value: num(rows.length), icon: 'map-pin' },
                { label: 'Lowest rate', value: inr(Math.min(...rows.map((r) => r.standard))), icon: 'rupee', tone: 'success' },
                { label: 'Free shipping from', value: inr(Math.min(...rows.map((r) => r.freeAbove))), icon: 'truck', tone: 'info' },
                { label: 'Zones with COD', value: num(rows.filter((r) => r.cod).length), icon: 'wallet', tone: 'warning' },
              ]}
              columns={[
                { key: 'name', header: 'Zone', sortable: true, cell: (z) => <span className="font-medium text-fg">{z.name}</span> },
                { key: 'states', header: 'Covers', width: '18rem' },
                { key: 'standard', header: 'Standard', align: 'end', sortable: true, cell: (z) => inr(z.standard) },
                { key: 'express', header: 'Express', align: 'end', sortable: true, cell: (z) => inr(z.express) },
                { key: 'freeAbove', header: 'Free above', align: 'end', sortable: true, cell: (z) => inr(z.freeAbove) },
                { key: 'days', header: 'Delivery time' },
                { key: 'cod', header: 'COD', accessor: (z) => (z.cod ? 'Yes' : 'No'), cell: (z) => (z.cod ? <Badge tone="success" size="sm">Yes</Badge> : <Badge tone="secondary" size="sm">No</Badge>) },
              ]}
              fields={[
                { key: 'name', label: 'Zone name', required: true },
                { key: 'days', label: 'Delivery time', placeholder: '3 to 5 days' },
                { key: 'states', label: 'States or cities', type: 'textarea', wide: true, required: true },
                { key: 'standard', label: 'Standard rate (₹)', type: 'number' },
                { key: 'express', label: 'Express rate (₹)', type: 'number' },
                { key: 'freeAbove', label: 'Free shipping above (₹)', type: 'number' },
                { key: 'cod', label: 'Allow cash on delivery', type: 'switch' },
              ]}
            />
          ),
        },
        {
          id: 'carriers',
          label: 'Couriers',
          icon: 'truck',
          content: (
            <EntityManager<Carrier>
              embedded
              title="Couriers"
              description="Delivery partners, their rates and on-time performance."
              noun="courier"
              icon="truck"
              initial={CARRIERS}
              blank={{ name: '', services: '', zones: 'All India', rate: 40, onTime: 0, shipments: 0, active: true }}
              stats={(rows) => [
                { label: 'Active couriers', value: num(rows.filter((r) => r.active).length), icon: 'truck' },
                { label: 'Shipments, 30 days', value: num(rows.reduce((a, r) => a + r.shipments, 0)), icon: 'package', tone: 'info' },
                { label: 'Best on time', value: `${Math.max(...rows.map((r) => r.onTime))}%`, icon: 'clock', tone: 'success' },
                { label: 'Lowest rate', value: inr(Math.min(...rows.map((r) => r.rate))), icon: 'rupee', tone: 'warning' },
              ]}
              columns={[
                { key: 'name', header: 'Courier', sortable: true, cell: (c) => (<span className="flex items-center gap-2 font-medium text-fg"><Icon name="truck" size={17} className="text-primary" />{c.name}</span>) },
                { key: 'services', header: 'Services' },
                { key: 'zones', header: 'Zones' },
                { key: 'rate', header: 'Rate per 500 g', align: 'end', sortable: true, cell: (c) => inr(c.rate) },
                { key: 'onTime', header: 'On time', align: 'end', sortable: true, cell: (c) => <span className={c.onTime < 90 ? 'text-danger-soft-fg' : ''}>{c.onTime ? `${c.onTime}%` : '—'}</span> },
                { key: 'shipments', header: 'Shipments', align: 'end', sortable: true, cell: (c) => num(c.shipments) },
                { key: 'active', header: 'Status', accessor: (c) => (c.active ? 'Active' : 'Paused'), filter: 'select', cell: (c) => <Badge tone={c.active ? 'success' : 'secondary'} dot>{c.active ? 'Active' : 'Paused'}</Badge> },
              ]}
              fields={[
                { key: 'name', label: 'Courier name', required: true },
                { key: 'zones', label: 'Zones', type: 'select', options: ['All India', 'Within city', 'Metro, South India', 'Rest of India', 'All India, remote PIN codes'] },
                { key: 'services', label: 'Services', wide: true, placeholder: 'Surface, Express, COD' },
                { key: 'rate', label: 'Rate per 500 g (₹)', type: 'number' },
                { key: 'active', label: 'Active', type: 'switch' },
              ]}
            />
          ),
        },
      ]}
      />
    </>
  );
}
