import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, InputGroup, PasswordInput, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { inrShort, num } from '../../dashboards/kit';
import { statGrid } from '../shared';

interface Method {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  fee: string;
  share: number;
  volume: number;
  settlement: string;
  extra?: { minOrder?: number; maxOrder?: number };
}

const INITIAL: Method[] = [
  { id: 'upi', name: 'UPI', description: 'Pay by any UPI app or QR code.', icon: 'upi-payment', enabled: true, fee: '0%', share: 46, volume: 18420, settlement: 'Next working day' },
  { id: 'card', name: 'Credit and debit cards', description: 'Visa, Mastercard, RuPay and American Express.', icon: 'credit-card', enabled: true, fee: '1.9% + GST', share: 22, volume: 8810, settlement: '2 working days' },
  { id: 'netbanking', name: 'Net banking', description: 'All major Indian banks.', icon: 'bank', enabled: true, fee: '1.5% + GST', share: 7, volume: 2804, settlement: '2 working days' },
  { id: 'cod', name: 'Cash on delivery', description: 'The courier collects cash or UPI at the door.', icon: 'rupee', enabled: true, fee: '₹30 per order', share: 18, volume: 7206, settlement: '7 days after delivery', extra: { minOrder: 199, maxOrder: 10000 } },
  { id: 'wallet', name: 'Wallets', description: 'Popular mobile wallets and store credit.', icon: 'wallet', enabled: true, fee: '1.8% + GST', share: 4, volume: 1602, settlement: 'Next working day' },
  { id: 'emi', name: 'EMI and pay later', description: 'Card EMI, cardless EMI and pay later plans.', icon: 'calendar', enabled: false, fee: '2.5% + GST', share: 3, volume: 1204, settlement: '3 working days' },
];

export default function PaymentMethodsPage() {
  const toast = useToast();
  const [methods, setMethods] = useState(INITIAL);
  const [gatewayOpen, setGatewayOpen] = useState(false);
  const [mode, setMode] = useState<'test' | 'live'>('test');
  const [keyId, setKeyId] = useState('');
  const [keyError, setKeyError] = useState('');
  const [codOpen, setCodOpen] = useState(false);
  const cod = methods.find((m) => m.id === 'cod')!;
  const [codMin, setCodMin] = useState(String(cod.extra!.minOrder));
  const [codMax, setCodMax] = useState(String(cod.extra!.maxOrder));

  const toggle = (id: string, on: boolean) => {
    if (!on && methods.filter((m) => m.enabled).length === 1) return toast.error('Keep one method on', 'Shoppers need at least one way to pay.');
    setMethods((ms) => ms.map((m) => (m.id === id ? { ...m, enabled: on } : m)));
    toast.success(`${methods.find((m) => m.id === id)!.name} ${on ? 'turned on' : 'turned off'}`);
  };

  return (
    <>
      <PageHeader
        title="Payment methods"
        description="Choose how shoppers pay, and connect your payment gateway."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Sales and finance' }, { label: 'Payment methods' }]}
        actions={
          <Button icon="plug" onClick={() => { setKeyError(''); setGatewayOpen(true); }}>
            Gateway settings
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Methods on" value={`${methods.filter((m) => m.enabled).length} of ${methods.length}`} icon="credit-card" />
        <StatCard label="Payments, 30 days" value={num(methods.reduce((a, m) => a + m.volume, 0))} icon="receipt" tone="info" />
        <StatCard label="Success rate" value="96.8%" change={0.4} icon="check-circle" tone="success" />
        <StatCard label="Fees, 30 days" value={inrShort(184200)} icon="percent" tone="warning" />
      </div>
      <Card flush>
        <ul className="divide-y divide-border">
          {methods.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center gap-4 px-4 py-4 sm:px-5">
              <span className="grid size-11 place-items-center rounded-lg bg-primary-soft text-primary-soft-fg">
                <Icon name={m.icon} size={22} />
              </span>
              <div className="min-w-0 flex-1 basis-56">
                <p className="flex flex-wrap items-center gap-2 font-medium text-fg">
                  {m.name}
                  {!m.enabled && <Badge tone="secondary" size="sm">Off</Badge>}
                </p>
                <p className="text-sm text-fg-muted">{m.description}</p>
              </div>
              <dl className="grid grid-cols-3 gap-4 text-sm sm:w-96">
                <div>
                  <dt className="text-xs text-fg-muted">Share</dt>
                  <dd className="font-medium text-fg">{m.share}%</dd>
                </div>
                <div>
                  <dt className="text-xs text-fg-muted">Fee</dt>
                  <dd className="font-medium text-fg">{m.fee}</dd>
                </div>
                <div>
                  <dt className="text-xs text-fg-muted">Settles</dt>
                  <dd className="font-medium text-fg">{m.settlement}</dd>
                </div>
              </dl>
              <span className="flex items-center gap-2">
                {m.id === 'cod' && (
                  <Button size="sm" variant="ghost" iconOnly icon="settings" aria-label="Cash on delivery settings" onClick={() => setCodOpen(true)} />
                )}
                <Switch checked={m.enabled} onChange={(v) => toggle(m.id, v)} aria-label={`Accept ${m.name}`} />
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <Modal
        open={gatewayOpen}
        onClose={() => setGatewayOpen(false)}
        title="Payment gateway"
        description="Keys come from your gateway dashboard. Never share the secret key."
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setGatewayOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!/^(rzp|pk|key)_(test|live)_\w{6,}$/.test(keyId)) return setKeyError('Key IDs look like key_test_ followed by letters and numbers.');
                setGatewayOpen(false);
                toast.success('Gateway saved', mode === 'test' ? 'Test mode: no real money moves.' : 'Live mode is on.');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Gateway">
            <Select defaultValue="Your payment gateway">
              <option>Your payment gateway</option>
              <option>Another gateway</option>
            </Select>
          </Field>
          <Field label="Mode">
            <Select value={mode} onChange={(e) => setMode(e.target.value as 'test' | 'live')}>
              <option value="test">Test</option>
              <option value="live">Live</option>
            </Select>
          </Field>
          <Field label="Key ID" error={keyError}>
            <Input value={keyId} invalid={!!keyError} onChange={(e) => { setKeyId(e.target.value); setKeyError(''); }} placeholder={`key_${mode}_XXXXXXXX`} autoComplete="off" />
          </Field>
          <Field label="Key secret" hint="Stored encrypted on your server, not in the browser.">
            <PasswordInput autoComplete="off" placeholder="••••••••" />
          </Field>
          <Field label="Webhook URL" hint="Add this in your gateway dashboard.">
            <Input readOnly value="https://yourdomain.com/api/payments/webhook" />
          </Field>
        </div>
      </Modal>
      <Modal
        open={codOpen}
        onClose={() => setCodOpen(false)}
        size="sm"
        title="Cash on delivery"
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setCodOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (Number(codMin) >= Number(codMax)) return toast.error('Check the limits', 'The minimum must be below the maximum.');
                setMethods((ms) => ms.map((m) => (m.id === 'cod' ? { ...m, extra: { minOrder: Number(codMin), maxOrder: Number(codMax) } } : m)));
                setCodOpen(false);
                toast.success('Cash on delivery limits saved');
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <div className="grid gap-4">
          <Field label="Minimum order">
            <InputGroup before="₹">
              <Input inputMode="numeric" value={codMin} onChange={(e) => setCodMin(e.target.value)} />
            </InputGroup>
          </Field>
          <Field label="Maximum order" hint="Large cash orders have more returns.">
            <InputGroup before="₹">
              <Input inputMode="numeric" value={codMax} onChange={(e) => setCodMax(e.target.value)} />
            </InputGroup>
          </Field>
        </div>
      </Modal>
    </>
  );
}
