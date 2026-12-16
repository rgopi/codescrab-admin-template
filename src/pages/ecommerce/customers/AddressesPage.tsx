import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { INDIAN_STATES, shop, useCustomers, type Address } from '../data';

const EMPTY: Address = { id: '', label: 'Home', line1: '', city: '', state: 'Karnataka', pin: '' };

/** Address book for one customer: /ecommerce/customers/addresses?id=c001. */
export default function AddressesPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const dialogs = useDialogs();
  const customers = useCustomers();
  const c = customers.find((x) => x.id === params.get('id')) ?? customers[0]!;
  const [editing, setEditing] = useState<Address | null>(null);
  const [makeDefault, setMakeDefault] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isNew = editing ? !c.addresses.some((a) => a.id === editing.id) : false;

  const save = () => {
    const e: Record<string, string> = {};
    if (!editing!.line1.trim()) e.line1 = 'Enter the street address.';
    if (!editing!.city.trim()) e.city = 'Enter the city.';
    if (!/^[1-9]\d{5}$/.test(editing!.pin)) e.pin = 'PIN codes have 6 digits.';
    setErrors(e);
    if (Object.keys(e).length) return;
    let list = isNew ? [...c.addresses, editing!] : c.addresses.map((a) => (a.id === editing!.id ? editing! : a));
    if (makeDefault || list.length === 1) list = list.map((a) => ({ ...a, isDefault: a.id === editing!.id }));
    shop.saveCustomer({ ...c, addresses: list });
    setEditing(null);
    toast.success(isNew ? 'Address added' : 'Address saved');
  };
  const setDefault = (id: string) => {
    shop.saveCustomer({ ...c, addresses: c.addresses.map((a) => ({ ...a, isDefault: a.id === id })) });
    toast.success('Default address changed');
  };
  const remove = async (a: Address) => {
    if (!(await dialogs.confirm({ title: `Delete the ${a.label.toLowerCase()} address?`, message: `${a.line1}, ${a.city}`, confirmLabel: 'Delete' }))) return;
    const rest = c.addresses.filter((x) => x.id !== a.id);
    if (a.isDefault && rest[0]) rest[0] = { ...rest[0], isDefault: true };
    shop.saveCustomer({ ...c, addresses: rest });
    toast.success('Address deleted');
  };
  const field = (k: keyof Address, v: string) => {
    setEditing((e) => (e ? { ...e, [k]: v } : e));
    setErrors((x) => ({ ...x, [k]: '' }));
  };

  return (
    <>
      <PageHeader
        title="Addresses"
        description="Delivery and billing addresses saved by a customer."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Customers', to: '/ecommerce/customers/list' }, { label: 'Addresses' }]}
        actions={
          <Button
            icon="plus"
            onClick={() => {
              setErrors({});
              setMakeDefault(false);
              setEditing({ ...EMPTY, id: `a${Date.now()}` });
            }}
          >
            Add address
          </Button>
        }
      />
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={c.name} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-fg">{c.name}</p>
            <p className="text-sm text-fg-muted">{c.addresses.length} saved addresses</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            Customer
            <Select value={c.id} onChange={(e) => setParams({ id: e.target.value })} className="w-56">
              {customers.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </Select>
          </label>
        </div>
      </Card>
      {c.addresses.length === 0 ? (
        <EmptyState icon="map-pin" title="No addresses yet" description="Add one to use it on orders." />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {c.addresses.map((a) => (
            <li key={a.id} className="flex flex-col rounded-card border border-border bg-surface p-5">
              <p className="flex items-center gap-2 font-medium text-fg">
                <Icon name={a.label === 'Office' ? 'building' : 'home-alt'} size={18} className="text-primary" />
                {a.label}
                {a.isDefault && (
                  <Badge size="sm" tone="primary">
                    Default
                  </Badge>
                )}
              </p>
              <address className="mt-2 flex-1 text-sm not-italic text-fg-muted">
                {c.name}
                <br />
                {a.line1}
                <br />
                {a.city}, {a.state} {a.pin}
                <br />
                {c.phone}
              </address>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  tone="secondary"
                  icon="edit"
                  onClick={() => {
                    setErrors({});
                    setMakeDefault(!!a.isDefault);
                    setEditing({ ...a });
                  }}
                >
                  Edit
                </Button>
                {!a.isDefault && (
                  <Button size="sm" variant="ghost" onClick={() => setDefault(a.id)}>
                    Set as default
                  </Button>
                )}
                <Button size="sm" variant="ghost" tone="danger" iconOnly icon="trash" aria-label={`Delete ${a.label} address`} onClick={() => void remove(a)} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add address' : 'Edit address'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>{isNew ? 'Add address' : 'Save'}</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Label">
              <Select value={editing.label} onChange={(e) => field('label', e.target.value)}>
                {['Home', 'Office', 'Parents', 'Other'].map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </Select>
            </Field>
            <Field label="PIN code" required error={errors.pin}>
              <Input value={editing.pin} inputMode="numeric" maxLength={6} invalid={!!errors.pin} onChange={(e) => field('pin', e.target.value)} />
            </Field>
            <Field label="Street address" required error={errors.line1} className="sm:col-span-2">
              <Input value={editing.line1} invalid={!!errors.line1} onChange={(e) => field('line1', e.target.value)} />
            </Field>
            <Field label="City" required error={errors.city}>
              <Input value={editing.city} invalid={!!errors.city} onChange={(e) => field('city', e.target.value)} />
            </Field>
            <Field label="State">
              <Select value={editing.state} onChange={(e) => field('state', e.target.value)}>
                {INDIAN_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </Select>
            </Field>
            <div className="sm:col-span-2">
              <Checkbox checked={makeDefault} onChange={(e) => setMakeDefault(e.target.checked)} label="Use as the default address" />
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
