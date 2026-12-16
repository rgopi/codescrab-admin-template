import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox, Radio, Switch } from '@/components/forms/Choice';
import { TimeRangePicker, type TimeRange } from '@/plugins/datepicker/Pickers';
import { AccountShell, Section } from './AccountShell';

const CHANNELS = [
  ['email', 'Email'],
  ['push', 'Push'],
  ['sms', 'SMS'],
  ['whatsapp', 'WhatsApp'],
] as const;
type Channel = (typeof CHANNELS)[number][0];

const EVENTS: { group: string; items: { id: string; label: string; hint?: string; defaults: Channel[] }[] }[] = [
  {
    group: 'Orders',
    items: [
      { id: 'order-new', label: 'New order placed', defaults: ['push'] },
      { id: 'order-high', label: 'Order above ₹50,000', hint: 'Useful for fraud checks', defaults: ['email', 'push', 'whatsapp'] },
      { id: 'order-return', label: 'Return or refund requested', defaults: ['email', 'push'] },
    ],
  },
  {
    group: 'Inventory',
    items: [
      { id: 'stock-low', label: 'Stock below reorder level', defaults: ['email', 'push'] },
      { id: 'stock-out', label: 'Product out of stock', defaults: ['email', 'push', 'sms'] },
    ],
  },
  {
    group: 'Team and work',
    items: [
      { id: 'mention', label: 'Someone mentions you', defaults: ['email', 'push'] },
      { id: 'assigned', label: 'A task or ticket is assigned to you', defaults: ['push'] },
      { id: 'digest', label: 'Weekly summary', hint: 'Every Monday at 9 AM', defaults: ['email'] },
    ],
  },
  {
    group: 'Billing',
    items: [
      { id: 'invoice', label: 'Invoice paid or failed', defaults: ['email'] },
      { id: 'gst', label: 'GST filing due in 3 days', defaults: ['email', 'sms'] },
    ],
  },
];

const initial = Object.fromEntries(EVENTS.flatMap((g) => g.items.map((i) => [i.id, i.defaults]))) as Record<string, Channel[]>;

export default function NotificationSettingsPage() {
  const toast = useToast();
  const [prefs, setPrefs] = useState(initial);
  const [master, setMaster] = useState<Record<Channel, boolean>>({ email: true, push: true, sms: true, whatsapp: true });
  const [quiet, setQuiet] = useState(true);
  const [quietRange, setQuietRange] = useState<TimeRange>(() => {
    const at = (h: number) => new Date().setHours(h, 0, 0, 0);
    return { start: new Date(at(22)), end: new Date(at(7)) };
  });
  const [sound, setSound] = useState('chime');

  const toggle = (id: string, c: Channel, on: boolean) => setPrefs((p) => ({ ...p, [id]: on ? [...p[id]!, c] : p[id]!.filter((x) => x !== c) }));

  return (
    <AccountShell
      title="Notification settings"
      description="Choose what you hear about and where."
      actions={
        <Button icon="check" onClick={() => toast.success('Notification settings saved')}>
          Save
        </Button>
      }
    >
      <Section title="Channels" description="Turning a channel off silences it everywhere, without losing your choices below.">
        <div className="grid gap-4 sm:grid-cols-2">
          {CHANNELS.map(([c, label]) => (
            <Switch key={c} checked={master[c]} onChange={(v) => setMaster((m) => ({ ...m, [c]: v }))} label={label} description={c === 'sms' || c === 'whatsapp' ? 'To +91 9876XXXXXX' : c === 'email' ? 'To gopi@yourdomain.com' : 'Browser and mobile app'} />
          ))}
        </div>
      </Section>

      <section className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-sm">
            <caption className="sr-only">Notifications by event and channel</caption>
            <thead>
              <tr className="border-b border-border bg-surface-muted/60 text-xs text-fg-muted">
                <th scope="col" className="px-5 py-3 text-start font-medium">
                  Event
                </th>
                {CHANNELS.map(([c, label]) => (
                  <th key={c} scope="col" className="w-24 px-2 py-3 text-center font-medium">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            {EVENTS.map((g) => (
              <tbody key={g.group}>
                <tr>
                  <th colSpan={5} scope="colgroup" className="px-5 pt-4 pb-1 text-start text-xs font-semibold tracking-wide text-fg-subtle uppercase">
                    {g.group}
                  </th>
                </tr>
                {g.items.map((i) => (
                  <tr key={i.id} className="border-b border-border last:border-0">
                    <th scope="row" className="px-5 py-3 text-start font-normal">
                      <span className="block text-fg">{i.label}</span>
                      {i.hint && <span className="block text-xs text-fg-muted">{i.hint}</span>}
                    </th>
                    {CHANNELS.map(([c, label]) => (
                      <td key={c} className="px-2 py-3 text-center">
                        <span className="inline-flex">
                          <Checkbox checked={prefs[i.id]!.includes(c)} disabled={!master[c]} onChange={(e) => toggle(i.id, c, e.target.checked)} aria-label={`${i.label} by ${label}`} />
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
      </section>

      <Section title="Quiet hours" description="Push, SMS and WhatsApp wait until the morning. Urgent security alerts still come through.">
        <div className="grid gap-4">
          <Switch checked={quiet} onChange={setQuiet} label="Pause notifications at night" />
          {quiet && <TimeRangePicker value={quietRange} onChange={setQuietRange} step={30} />}
        </div>
      </Section>

      <Section title="Sound">
        <fieldset className="flex flex-wrap gap-6">
          <legend className="sr-only">Notification sound</legend>
          {['chime', 'pop', 'none'].map((s) => (
            <Radio key={s} name="sound" label={s === 'none' ? 'No sound' : s[0]!.toUpperCase() + s.slice(1)} checked={sound === s} onChange={() => setSound(s)} />
          ))}
        </fieldset>
      </Section>
    </AccountShell>
  );
}
