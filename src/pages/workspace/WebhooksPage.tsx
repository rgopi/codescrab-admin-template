import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CodeBlock, copyText } from '@/components/data/CodeBlock';
import { Alert, Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Drawer, Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { audit } from '@/services/audit';

import { createStore, newId, useStore } from '@/utilities/store';
import { InfoList } from '../ecommerce/shared';
import { randomSecret, sign } from './secret';

const EVENTS: Record<string, object> = {
  'order.created': { id: 'CS-48261', total: 2499, currency: 'INR', customer: 'Gopi Ram' },
  'order.shipped': { id: 'CS-48258', carrier: 'Delhivery' },
  'payment.received': { id: 'PAY-9921', order: 'CS-48261', amount: 2499, method: 'UPI' },
  'payment.failed': { id: 'PAY-9922', order: 'CS-48262', reason: 'declined' },
  'refund.created': { id: 'RF-310', order: 'CS-48190', amount: 799 },
  'customer.created': { id: 'c128', email: 'gopi@yourdomain.com' },
  'stock.low': { sku: 'EL-1040', left: 4 },
};
interface Hook {
  id: string;
  url: string;
  events: string[];
  secret: string;
  active: boolean;
}
interface Delivery {
  id: string;
  hookId: string;
  event: string;
  at: Date;
  /** 0 means no answer. */
  status: number;
  ms: number;
  tries: number;
  body: string;
  signature?: string;
}
const bodyOf = (event: string, at: Date) => JSON.stringify({ event, created: at.toISOString(), data: EVENTS[event] }, null, 2);
const past = (m: number) => new Date(Date.now() - m * 60_000);
const hooks = createStore<Hook[]>([
  { id: 'h1', url: 'https://yourdomain.com/hooks/orders', events: ['order.created', 'order.shipped', 'payment.received'], secret: `whsec_${randomSecret(24)}`, active: true },
  { id: 'h2', url: 'https://stock.yourdomain.com/webhook', events: ['stock.low'], secret: `whsec_${randomSecret(24)}`, active: true },
]);
const deliveries = createStore<Delivery[]>(
  ([['h1', 'order.created', 6, 200, 184, 1], ['h1', 'payment.received', 7, 200, 141, 1], ['h2', 'stock.low', 42, 500, 903, 3], ['h1', 'order.shipped', 95, 200, 210, 1], ['h1', 'order.created', 160, 0, 10000, 2], ['h2', 'stock.low', 300, 200, 122, 1]] as const).map(([hookId, event, m, status, ms, tries], i) => ({ id: `dl${i}`, hookId, event, at: past(m), status, ms, tries, body: bodyOf(event, past(m)) })),
);
const good = (d: Delivery) => d.status >= 200 && d.status < 300;

const VERIFY = `import { createHmac, timingSafeEqual } from 'node:crypto';

// body: the raw text of the request, before JSON.parse
export function isGenuine(body, signature, secret) {
  const expected = createHmac('sha256', secret).update(body).digest();
  const given = Buffer.from(signature, 'hex');
  return given.length === expected.length && timingSafeEqual(given, expected);
}`;

export default function WebhooksPage() {
  const all = useStore(hooks);
  const log = useStore(deliveries);
  const toast = useToast();
  const dialogs = useDialogs();
  const [edit, setEdit] = useState<Hook | null>(null);
  const [tried, setTried] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState('');
  const isNew = !!edit && !all.some((h) => h.id === edit.id);
  const urlError = !edit ? undefined : !/^https:\/\/[^\s/.]+\.[^\s]+$/.test(edit.url.trim()) ? 'Enter an address that starts with https://.' : all.some((h) => h.id !== edit.id && h.url === edit.url.trim()) ? 'You already send to this address.' : undefined;
  const current = log.find((d) => d.id === openId);
  const rows = log.filter((d) => !filter || (filter === 'ok' ? good(d) : !good(d)));
  const save = () => {
    setTried(true);
    if (!edit || urlError || !edit.events.length) return;
    const next = { ...edit, url: edit.url.trim() };
    hooks.set((x) => (isNew ? [...x, next] : x.map((h) => (h.id === next.id ? next : h))));
    audit('Webhooks', isNew ? 'Added a webhook' : 'Changed a webhook', next.url);
    toast.success(isNew ? 'Webhook added' : 'Webhook saved');
    setEdit(null);
  };
  /** Makes a signed message and a pretend answer. Nothing leaves the browser. */
  const deliver = async (h: Hook, event: string, tries = 1) => {
    setBusy(h.id);
    const at = new Date();
    const body = bodyOf(event, at);
    const signature = await sign(h.secret, body);
    await new Promise((r) => setTimeout(r, 500));
    const d: Delivery = { id: newId('dl'), hookId: h.id, event, at, status: 200, ms: 100 + Math.round(Math.random() * 160), tries, body, signature };
    deliveries.set((x) => [d, ...x].slice(0, 100));
    setBusy('');
    toast.success('Test message made', 'This demo pretends that the address answered with 200.');
    setOpenId(d.id);
  };
  return (
    <>
      <PageHeader title="Webhooks" description="Tell other systems at once when something happens here." actions={<Button icon="plus" onClick={() => { setTried(false); setEdit({ id: newId('h'), url: '', events: ['order.created'], secret: `whsec_${randomSecret(24)}`, active: true }); }}>Add webhook</Button>} />
      <Alert tone="info" className="mb-6">This page is a front-end demo and sends nothing. Your server sends the messages and keeps the log.</Alert>
      <div className="grid gap-4">
        {!all.length && <Card><EmptyState icon="webhook" title="No webhooks yet" description="Add an address to receive messages." /></Card>}
        {all.map((h) => {
          const mine = log.filter((d) => d.hookId === h.id);
          const bad = mine[0] && !good(mine[0]);
          return (
            <Card key={h.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1 basis-64">
                  <p className="font-mono text-sm font-medium break-all text-fg">{h.url}</p>
                  <p className="mt-2 flex flex-wrap gap-1.5">{h.events.map((e) => <code key={e} className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">{e}</code>)}</p>
                  <p className="mt-2 text-sm text-fg-muted">{mine.length ? `${mine.filter(good).length} of ${mine.length} messages arrived` : 'No messages yet'} {bad && <Badge tone="danger" size="sm">Last one failed</Badge>}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Switch checked={h.active} onChange={(active) => { hooks.set((x) => x.map((y) => (y.id === h.id ? { ...y, active } : y))); audit('Webhooks', active ? 'Turned on a webhook' : 'Turned off a webhook', h.url); }} label={h.active ? 'On' : 'Off'} aria-label={`Send to ${h.url}`} />
                  <Button size="sm" variant="outline" icon="send" disabled={!h.active} loading={busy === h.id} onClick={() => void deliver(h, h.events[0]!)}>Test</Button>
                  <Button size="sm" variant="outline" onClick={() => { setTried(false); setEdit({ ...h }); }}>Edit</Button>
                  <Button size="sm" variant="ghost" tone="danger" icon="trash" iconOnly aria-label={`Delete ${h.url}`} onClick={async () => { if (!(await dialogs.confirm({ title: 'Delete this webhook?', message: h.url, confirmLabel: 'Delete' }))) return; hooks.set((x) => x.filter((y) => y.id !== h.id)); audit('Webhooks', 'Deleted a webhook', h.url, { level: 'danger' }); }} />
                </div>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card title="Messages" flush actions={<Select aria-label="Show messages" size="sm" value={filter} onChange={(e) => setFilter(e.target.value)} className="w-32"><option value="">All</option><option value="ok">Arrived</option><option value="bad">Failed</option></Select>}>
          <ul className="max-h-96 divide-y divide-border overflow-y-auto">
            {rows.map((d) => (
              <li key={d.id}>
                <button type="button" onClick={() => setOpenId(d.id)} className="flex w-full items-center gap-3 px-5 py-3 text-start text-sm hover:bg-surface-muted">
                  <Badge tone={good(d) ? 'success' : 'danger'}>{d.status || 'No answer'}</Badge>
                  <span className="min-w-0 flex-1"><code className="block truncate text-fg">{d.event}</code><span className="block truncate text-xs text-fg-muted">{all.find((h) => h.id === d.hookId)?.url ?? 'Deleted webhook'}</span></span>
                  <span className="text-xs text-fg-muted">{d.at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>
                </button>
              </li>
            ))}
          </ul>
          {!rows.length && <p className="p-5 text-sm text-fg-muted">No messages here.</p>}
        </Card>
        <Card title="Check the signature"><p className="mb-3 text-sm text-fg-muted">Every message has a signature. Check it, so nobody else can send you fake orders.</p><CodeBlock code={VERIFY} language="ts" /></Card>
      </div>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={isNew ? 'Add webhook' : 'Edit webhook'} footer={<><Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        {edit && (
          <div className="grid gap-4">
            <Field label="Address" required error={tried ? urlError : undefined}><Input type="url" value={edit.url} placeholder="https://yourdomain.com/hooks" onChange={(e) => setEdit({ ...edit, url: e.target.value })} /></Field>
            <fieldset><legend className="mb-2 text-sm font-medium text-fg">Send a message when</legend><div className="grid gap-2 sm:grid-cols-2">{Object.keys(EVENTS).map((ev) => <Checkbox key={ev} label={ev} checked={edit.events.includes(ev)} onChange={(e) => setEdit({ ...edit, events: Object.keys(EVENTS).filter((x) => (x === ev ? e.target.checked : edit.events.includes(x))) })} />)}</div>{tried && !edit.events.length && <p role="alert" className="mt-2 text-sm text-danger-soft-fg">Choose at least one event.</p>}</fieldset>
            <div className="flex items-end gap-2"><Field label="Signing secret" className="flex-1"><Input readOnly value={edit.secret} className="font-mono" /></Field><Button variant="outline" icon="copy" iconOnly aria-label="Copy the secret" onClick={async () => { if (await copyText(edit.secret)) toast.success('Copied'); }} /><Button variant="outline" icon="refresh" iconOnly aria-label="Make a new secret" onClick={() => setEdit({ ...edit, secret: `whsec_${randomSecret(24)}` })} /></div>
          </div>
        )}
      </Modal>
      <Drawer open={!!current} onClose={() => setOpenId(null)} title={current?.event ?? ''}>
        {current && (
          <div className="grid gap-5">
            <InfoList items={[['Answer', current.status ? `${current.status} ${good(current) ? 'OK' : 'Error'}` : 'No answer in 10 seconds'], ['Time taken', `${current.ms} ms`], ['Tries', current.tries], ['Sent', current.at.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'medium' })]]} />
            {current.signature && <div><p className="mb-1 text-sm font-medium text-fg">Signature</p><code className="block rounded-control bg-surface-muted p-3 text-xs break-all">{current.signature}</code></div>}
            <CodeBlock title="Message" language="json" code={current.body} />
            {!good(current) && all.some((h) => h.id === current.hookId && h.active) && <Button icon="refresh" loading={!!busy} onClick={() => void deliver(all.find((h) => h.id === current.hookId)!, current.event, current.tries + 1)}>Send again</Button>}
          </div>
        )}
      </Drawer>
    </>
  );
}
