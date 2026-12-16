import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Checkbox, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { CUSTOMER_GROUPS, INDIAN_STATES, shop, type Customer } from '../data';

type Values = {
  name: string;
  email: string;
  phone: string;
  group: string;
  line1: string;
  city: string;
  state: string;
  pin: string;
  gstin: string;
  notes: string;
  marketing: boolean;
  blocked: boolean;
  welcome: boolean;
};

/** Shared by Add customer and Edit customer. */
export function CustomerForm({ customer }: { customer?: Customer }) {
  const navigate = useNavigate();
  const toast = useToast();
  const a = customer?.addresses[0];
  const form = useForm<Values>(
    {
      name: customer?.name ?? '',
      email: customer?.email ?? '',
      phone: customer?.phone ?? '',
      group: customer?.group ?? 'new',
      line1: a?.line1 ?? '',
      city: a?.city ?? '',
      state: a?.state ?? 'Karnataka',
      pin: a?.pin ?? '',
      gstin: '',
      notes: customer?.notes ?? '',
      marketing: customer?.marketing ?? true,
      blocked: customer?.status === 'Blocked',
      welcome: !customer,
    },
    {
      name: [rules.required('Enter the customer name.'), rules.minLength(2)],
      email: [rules.required('Enter an email address.'), rules.email()],
      // Demo numbers are masked placeholders, so accept them as they are.
      phone: [rules.custom<string>((v) => !v || /X/i.test(v) || !rules.phoneIN()(v, {}), 'Enter a valid 10-digit mobile number.')],
      line1: [rules.required('Enter the street address.')],
      city: [rules.required('Enter the city.')],
      pin: [rules.required('Enter the PIN code.'), rules.pattern(/^[1-9]\d{5}$/, 'PIN codes have 6 digits.')],
      gstin: [rules.pattern(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Enter a valid 15-character GSTIN.')],
    },
  );

  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 500));
    const saved: Customer = {
      ...(customer ?? { orders: 0, spent: 0, joined: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), addresses: [] }),
      id: customer?.id ?? shop.newCustomerId(),
      name: v.name.trim(),
      email: v.email.trim(),
      phone: v.phone.trim(),
      city: v.city,
      state: v.state,
      group: v.group,
      marketing: v.marketing,
      status: v.blocked ? 'Blocked' : 'Active',
      notes: v.notes,
      addresses: [{ id: a?.id ?? `a${Date.now()}`, label: a?.label ?? 'Home', line1: v.line1, city: v.city, state: v.state, pin: v.pin, isDefault: true }, ...(customer?.addresses.slice(1) ?? [])],
    } as Customer;
    shop.saveCustomer(saved);
    toast.success(customer ? 'Customer updated' : 'Customer added', v.welcome && !customer ? 'A welcome email is on its way.' : saved.name);
    navigate(`/ecommerce/customers/details?id=${saved.id}`);
  });

  return (
    <form noValidate onSubmit={submit}>
      <PageHeader
        title={customer ? `Edit ${customer.name}` : 'Add customer'}
        description={customer ? 'Update contact details, address and group.' : 'For phone and in-store customers. Online shoppers sign up themselves.'}
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Customers', to: '/ecommerce/customers/list' }, { label: customer ? 'Edit' : 'Add' }]}
        actions={
          <>
            <Button type="button" variant="ghost" tone="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button type="submit" icon="check" loading={form.submitting} loadingText="Saving">
              {customer ? 'Save changes' : 'Add customer'}
            </Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <div className="space-y-6">
          <Card title="Contact">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" required error={form.error('name')} className="sm:col-span-2">
                <Input {...form.bind('name')} autoComplete="name" />
              </Field>
              <Field label="Email" required error={form.error('email')}>
                <Input {...form.bind('email')} type="email" autoComplete="email" placeholder="user@yourdomain.com" />
              </Field>
              <Field label="Mobile" optional error={form.error('phone')}>
                <Input {...form.bind('phone')} type="tel" autoComplete="tel" placeholder="+91 9876XXXXXX" />
              </Field>
            </div>
          </Card>
          <Card title="Default address">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Street address" required error={form.error('line1')} className="sm:col-span-2">
                <Input {...form.bind('line1')} autoComplete="street-address" placeholder="House number, street, area" />
              </Field>
              <Field label="City" required error={form.error('city')}>
                <Input {...form.bind('city')} autoComplete="address-level2" />
              </Field>
              <Field label="State">
                <Select {...form.bind('state')}>
                  {INDIAN_STATES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </Select>
              </Field>
              <Field label="PIN code" required error={form.error('pin')}>
                <Input {...form.bind('pin')} inputMode="numeric" maxLength={6} autoComplete="postal-code" />
              </Field>
              <Field label="GSTIN" optional hint="For business invoices" error={form.error('gstin')}>
                <Input {...form.bind('gstin')} onChange={(e) => form.setValue('gstin', e.target.value.toUpperCase())} placeholder="29ABCDE1234F1Z5" />
              </Field>
            </div>
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Group and status">
            <Field label="Customer group">
              <Select {...form.bind('group')}>
                {CUSTOMER_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} {g.discount ? `(${g.discount}% off)` : ''}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="mt-4 space-y-4">
              <Switch checked={form.values.marketing} onChange={(v) => form.setValue('marketing', v)} label="Send offers and newsletters" />
              <Switch checked={form.values.blocked} onChange={(v) => form.setValue('blocked', v)} label="Block this customer" description="They cannot place orders." />
              {!customer && <Checkbox checked={form.values.welcome} onChange={(e) => form.setValue('welcome', e.target.checked)} label="Send a welcome email" />}
            </div>
          </Card>
          <Card title="Private note">
            <Textarea {...form.bind('notes')} rows={4} aria-label="Private note" placeholder="Only staff can see this." />
          </Card>
        </div>
      </div>
    </form>
  );
}
