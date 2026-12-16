import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import type { Tone } from '@/utilities/tones';
import { num } from '../../dashboards/kit';
import { useOrders } from '../data';

interface Status {
  id: string;
  name: string;
  tone: Tone;
  description: string;
  notify: boolean;
  message: string;
  final: boolean;
  system: boolean;
}

const INITIAL: Status[] = [
  { id: 'Pending', name: 'Pending', tone: 'warning', description: 'Placed, waiting for payment or confirmation.', notify: true, message: 'We have received your order {order}.', final: false, system: true },
  { id: 'Processing', name: 'Processing', tone: 'info', description: 'Paid and being packed.', notify: false, message: 'Your order {order} is being packed.', final: false, system: true },
  { id: 'Shipped', name: 'Shipped', tone: 'primary', description: 'Handed to the courier.', notify: true, message: 'Your order {order} has shipped with {carrier}. AWB {awb}.', final: false, system: true },
  { id: 'Out for delivery', name: 'Out for delivery', tone: 'primary', description: 'With the delivery agent today.', notify: true, message: 'Your order {order} arrives today.', final: false, system: true },
  { id: 'Delivered', name: 'Delivered', tone: 'success', description: 'Received by the customer.', notify: true, message: 'Your order {order} was delivered. Enjoy!', final: true, system: true },
  { id: 'Cancelled', name: 'Cancelled', tone: 'danger', description: 'Cancelled by the customer or the store.', notify: true, message: 'Your order {order} was cancelled.', final: true, system: true },
  { id: 'Returned', name: 'Returned', tone: 'secondary', description: 'Items came back and were refunded.', notify: true, message: 'We received the items from order {order}.', final: true, system: true },
  { id: 'on-hold', name: 'On hold', tone: 'warning', description: 'Waiting on address or stock confirmation.', notify: false, message: 'Your order {order} is on hold. We will call you shortly.', final: false, system: false },
];
const TONES: Tone[] = ['primary', 'success', 'warning', 'danger', 'info', 'secondary'];

export default function OrderStatusesPage() {
  const orders = useOrders();
  const toast = useToast();
  const dialogs = useDialogs();
  const [list, setList] = useState(INITIAL);
  const [editing, setEditing] = useState<Status | null>(null);
  const [error, setError] = useState('');
  const isNew = editing ? !list.some((s) => s.id === editing.id) : false;

  const move = (i: number, d: -1 | 1) =>
    setList((l) => {
      const n = [...l];
      [n[i], n[i + d]] = [n[i + d]!, n[i]!];
      return n;
    });
  const save = () => {
    if (!editing!.name.trim()) return setError('Enter a name.');
    if (list.some((s) => s.name.toLowerCase() === editing!.name.trim().toLowerCase() && s.id !== editing!.id)) return setError('A status with this name exists.');
    setList((l) => (isNew ? [...l, editing!] : l.map((s) => (s.id === editing!.id ? editing! : s))));
    setEditing(null);
    toast.success(isNew ? 'Status added' : 'Status saved');
  };

  return (
    <>
      <PageHeader
        title="Order statuses"
        description="The steps an order goes through, their colours and the message customers get."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Orders', to: '/ecommerce/orders/list' }, { label: 'Statuses' }]}
        actions={
          <Button
            icon="plus"
            onClick={() => {
              setError('');
              setEditing({ id: `s${Date.now()}`, name: '', tone: 'info', description: '', notify: false, message: 'Your order {order} is now {status}.', final: false, system: false });
            }}
          >
            Add status
          </Button>
        }
      />
      <Card flush>
        <ol className="divide-y divide-border">
          {list.map((s, i) => (
            <li key={s.id} className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-5">
              <span className="flex flex-col">
                <button type="button" aria-label={`Move ${s.name} up`} disabled={i === 0} onClick={() => move(i, -1)} className="text-fg-muted hover:text-fg disabled:opacity-30">
                  <Icon name="chevron-up" size={16} />
                </button>
                <button type="button" aria-label={`Move ${s.name} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)} className="text-fg-muted hover:text-fg disabled:opacity-30">
                  <Icon name="chevron-down" size={16} />
                </button>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone={s.tone} dot>
                    {s.name}
                  </Badge>
                  {s.final && <span className="text-xs text-fg-muted">Final</span>}
                  {s.system && <span className="text-xs text-fg-subtle">Built in</span>}
                </span>
                <span className="mt-1 block text-sm text-fg-muted">{s.description}</span>
              </span>
              <span className="text-sm text-fg-muted tabular-nums">{num(orders.filter((o) => o.status === s.id).length)} orders</span>
              <span className="inline-flex items-center gap-1 text-xs text-fg-muted" title={s.notify ? 'Customer is notified' : 'No notification'}>
                <Icon name={s.notify ? 'bell' : 'bell-off'} size={15} />
                <span className="sr-only">{s.notify ? 'Customer is notified' : 'No notification'}</span>
              </span>
              <Button size="sm" variant="ghost" iconOnly icon="edit" aria-label={`Edit ${s.name}`} onClick={() => { setError(''); setEditing({ ...s }); }} />
              <Button
                size="sm"
                variant="ghost"
                tone="danger"
                iconOnly
                icon="trash"
                aria-label={`Delete ${s.name}`}
                disabled={s.system}
                onClick={async () => {
                  if (await dialogs.confirm({ title: `Delete "${s.name}"?`, message: 'Orders in this status move to Processing.', confirmLabel: 'Delete' })) {
                    setList((l) => l.filter((x) => x.id !== s.id));
                    toast.success('Status deleted');
                  }
                }}
              />
            </li>
          ))}
        </ol>
      </Card>
      <p className="mt-3 text-xs text-fg-muted">Built-in statuses can be renamed but not deleted. Use {'{order}'}, {'{carrier}'}, {'{awb}'} and {'{status}'} in messages.</p>
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add status' : `Edit ${editing?.name}`}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>{isNew ? 'Add status' : 'Save'}</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={error}>
              <Input value={editing.name} invalid={!!error} onChange={(e) => { setEditing({ ...editing, name: e.target.value }); setError(''); }} />
            </Field>
            <Field label="Colour">
              <Select value={editing.tone} onChange={(e) => setEditing({ ...editing, tone: e.target.value as Tone })}>
                {TONES.map((t) => (
                  <option key={t} value={t}>
                    {t[0]!.toUpperCase() + t.slice(1)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Description" className="sm:col-span-2">
              <Input value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </Field>
            <div className="sm:col-span-2">
              <Switch checked={editing.notify} onChange={(v) => setEditing({ ...editing, notify: v })} label="Notify the customer" description="By SMS, WhatsApp and email" />
            </div>
            {editing.notify && (
              <Field label="Message" className="sm:col-span-2">
                <Textarea rows={2} value={editing.message} onChange={(e) => setEditing({ ...editing, message: e.target.value })} />
              </Field>
            )}
            <div className="sm:col-span-2">
              <Switch checked={editing.final} onChange={(v) => setEditing({ ...editing, final: v })} label="Final status" description="The order cannot be edited after this." />
            </div>
            <p className="sm:col-span-2 text-sm text-fg-muted">
              Preview: <Badge tone={editing.tone} dot>{editing.name || 'Status'}</Badge>
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
