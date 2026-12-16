import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CopyButton } from '@/components/data/CodeBlock';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { rules, useForm, type Schema } from '@/components/forms/validation';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';

type Form = { name: string; email: string; phone: string; topic: string; order: string; message: string; consent: boolean };
const INITIAL: Form = { name: '', email: '', phone: '', topic: 'Order help', order: '', message: '', consent: false };
const SCHEMA: Schema<Form> = {
  name: [rules.required('Enter your name.')],
  email: [rules.required('Enter your email.'), rules.email()],
  phone: [rules.custom<string>((v) => !v || /^(\+91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/\s/g, '')) || /X/.test(v), 'Enter a valid 10-digit mobile number.')],
  order: [rules.custom<string>((v, all) => all.topic !== 'Order help' || /^CS-\d{5}$/i.test(v), 'Enter your order number, like CS-48260.')],
  message: [rules.required('Tell us how we can help.'), rules.minLength(20, 'Add a little more detail (at least 20 characters).'), rules.maxLength(1000)],
  consent: [rules.required('Please agree so we can reply to you.')],
};
const OFFICES = [
  { city: 'Bengaluru (head office)', address: '4th Floor, Tech Park, Outer Ring Road, Bengaluru, Karnataka 560103', hours: 'Mon to Sat, 9:30 am to 6:30 pm' },
  { city: 'Pune', address: 'Unit 12, Business Bay, Baner, Pune, Maharashtra 411045', hours: 'Mon to Fri, 10 am to 6 pm' },
];

export default function ContactPage() {
  const toast = useToast();
  const f = useForm<Form>(INITIAL, SCHEMA);
  const [ticket, setTicket] = useState('');

  return (
    <>
      <PageHeader title="Contact us" description="Questions about an order, a partnership or the product? We reply within one working day." breadcrumbs={[{ label: 'Pages' }, { label: 'Contact us' }]} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Card title="Send us a message">
          {ticket ? (
            <div className="py-8 text-center" role="status">
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-success-soft-fg">
                <Icon name="check" size={28} />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-fg">Thanks, {f.values.name.split(' ')[0]}!</h2>
              <p className="mt-2 text-fg-muted">
                Your request number is <span className="font-mono font-medium text-fg">{ticket}</span>. We sent a copy to {f.values.email}.
              </p>
              <Button
                variant="outline"
                tone="secondary"
                className="mt-6"
                onClick={() => {
                  f.reset();
                  setTicket('');
                }}
              >
                Send another message
              </Button>
            </div>
          ) : (
            <form
              noValidate
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={f.handleSubmit(async () => {
                await new Promise((r) => setTimeout(r, 700));
                setTicket(`SR-${Math.floor(100000 + Math.random() * 900000)}`);
                toast.success('Message sent');
              })}
            >
              <Field label="Full name" required error={f.error('name')}>
                <Input autoComplete="name" {...f.bind('name')} />
              </Field>
              <Field label="Email" required error={f.error('email')}>
                <Input type="email" autoComplete="email" {...f.bind('email')} />
              </Field>
              <Field label="Mobile" optional error={f.error('phone')}>
                <Input type="tel" autoComplete="tel" placeholder="+91 9876XXXXXX" {...f.bind('phone')} />
              </Field>
              <Field label="Topic">
                <Select {...f.bind('topic')}>
                  <option>Order help</option>
                  <option>Returns and refunds</option>
                  <option>Bulk and corporate orders</option>
                  <option>Partnerships</option>
                  <option>Something else</option>
                </Select>
              </Field>
              {f.values.topic === 'Order help' && (
                <Field label="Order number" required error={f.error('order')} className="sm:col-span-2">
                  <Input placeholder="CS-48260" {...f.bind('order')} />
                </Field>
              )}
              <Field label="Message" required error={f.error('message')} hint={`${f.values.message.length}/1000`} className="sm:col-span-2">
                <Textarea rows={5} {...f.bind('message')} />
              </Field>
              <div className="sm:col-span-2">
                <Checkbox
                  name="consent"
                  checked={f.values.consent}
                  onChange={(e) => f.setValue('consent', e.target.checked)}
                  label="I agree that Your Company/Business Name may contact me about this request."
                  invalid={!!f.error('consent')}
                />
                {f.error('consent') && <p className="mt-1 text-sm text-danger-soft-fg">{f.error('consent')}</p>}
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" icon="send" loading={f.submitting}>
                  Send message
                </Button>
              </div>
            </form>
          )}
        </Card>
        <div className="space-y-6">
          <Card title="Reach us directly">
            <ul className="space-y-4 text-sm">
              {[
                ['mail', 'Email', 'support@yourdomain.com'],
                ['phone', 'Phone', '+91 9876XXXXXX'],
                ['chat-dots', 'WhatsApp', '+91 9876XXXXXX'],
              ].map(([icon, label, value]) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg">
                    <Icon name={icon!} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs text-fg-muted">{label}</span>
                    <span className="block truncate font-medium text-fg">{value}</span>
                  </span>
                  <CopyButton text={value!} label={`Copy ${label!.toLowerCase()}`} />
                </li>
              ))}
            </ul>
          </Card>
          {OFFICES.map((o) => (
            <Card key={o.city} title={o.city}>
              <p className="flex gap-2 text-sm text-fg">
                <Icon name="map-pin" size={16} className="mt-0.5 shrink-0 text-fg-muted" />
                {o.address}
              </p>
              <p className="mt-2 flex gap-2 text-sm text-fg-muted">
                <Icon name="clock" size={16} className="mt-0.5 shrink-0" />
                {o.hours}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
