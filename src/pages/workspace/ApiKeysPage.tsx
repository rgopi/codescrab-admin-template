import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { CodeBlock, copyText } from '@/components/data/CodeBlock';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { AreaChart } from '@/plugins/charts/Charts';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { audit } from '@/services/audit';
import { createStore, newId, readArray, useStore } from '@/utilities/store';
import { day, dayOffset, fmt, isoDate } from '../business/data';
import { num, trend } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { randomSecret } from './secret';

const SCOPES = ['orders:read', 'orders:write', 'products:read', 'products:write', 'customers:read', 'invoices:read'];
interface ApiKey {
  id: string;
  name: string;
  mode: 'Test' | 'Live';
  /** Start and end of the key. The whole key is shown once and never stored. */
  hint: string;
  scopes: string[];
  created: string;
  expires: string;
  lastUsed: string;
  revoked?: boolean;
}
const keys = createStore<ApiKey[]>(
  [
    { id: 'k1', name: 'Website', mode: 'Live', hint: 'live_…9f2c', scopes: ['orders:read', 'orders:write', 'products:read'], created: isoDate(day(-120)), expires: '', lastUsed: isoDate(day(0)) },
    { id: 'k2', name: 'Stock sync', mode: 'Live', hint: 'live_…41ab', scopes: ['products:read', 'products:write'], created: isoDate(day(-80)), expires: isoDate(day(10)), lastUsed: isoDate(day(-1)) },
    { id: 'k3', name: 'Local tests', mode: 'Test', hint: 'test_…c07d', scopes: SCOPES, created: isoDate(day(-30)), expires: '', lastUsed: '' },
    { id: 'k4', name: 'Old mobile app', mode: 'Live', hint: 'live_…77e0', scopes: ['orders:read'], created: isoDate(day(-400)), expires: '', lastUsed: isoDate(day(-90)), revoked: true },
  ],
  { key: 'codescrab:api-keys', read: readArray<ApiKey>((k) => typeof k.id === 'string' && typeof k.name === 'string' && typeof k.hint === 'string' && Array.isArray(k.scopes)) },
);
const stateOf = (k: ApiKey) => (k.revoked ? 'Revoked' : k.expires && dayOffset(k.expires) < 0 ? 'Expired' : k.expires && dayOffset(k.expires) <= 14 ? 'Expires soon' : 'Active');
const TONE = { Active: 'success', 'Expires soon': 'warning', Expired: 'danger', Revoked: 'secondary' } as const;
const EXPIRY = [['30', '30 days'], ['90', '90 days'], ['365', '1 year'], ['', 'Never']] as const;

export default function ApiKeysPage() {
  const all = useStore(keys);
  const toast = useToast();
  const dialogs = useDialogs();
  const [form, setForm] = useState<{ name: string; mode: ApiKey['mode']; days: string; scopes: string[] } | null>(null);
  const [tried, setTried] = useState(false);
  const [secret, setSecret] = useState<{ name: string; value: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const usage = useMemo(() => trend(12, 14, 8200, 0.02, 0.2).map(Math.round), []);

  const reveal = (name: string, value: string) => { setCopied(false); setSecret({ name, value }); };
  const hintOf = (v: string) => `${v.slice(0, 5)}…${v.slice(-4)}`;
  const create = () => {
    setTried(true);
    if (!form?.name.trim() || !form.scopes.length) return;
    const value = `${form.mode.toLowerCase()}_${randomSecret()}`;
    keys.set((x) => [{ id: newId('k'), name: form.name.trim(), mode: form.mode, hint: hintOf(value), scopes: form.scopes, created: isoDate(day(0)), expires: form.days ? isoDate(day(Number(form.days))) : '', lastUsed: '' }, ...x]);
    audit('API keys', 'Created an API key', form.name.trim(), { level: 'warning' });
    setForm(null);
    reveal(form.name.trim(), value);
  };
  const replace = async (k: ApiKey) => {
    if (!(await dialogs.confirm({ title: `Replace the key "${k.name}"?`, message: 'The old key stops working at once. Apps that use it need the new one.', confirmLabel: 'Replace key', tone: 'warning' }))) return;
    const value = `${k.mode.toLowerCase()}_${randomSecret()}`;
    keys.set((x) => x.map((y) => (y.id === k.id ? { ...y, hint: hintOf(value), created: isoDate(day(0)), lastUsed: '' } : y)));
    audit('API keys', 'Replaced an API key', k.name, { level: 'warning' });
    reveal(k.name, value);
  };
  const revoke = async (k: ApiKey) => {
    if (!(await dialogs.confirm({ title: `Revoke the key "${k.name}"?`, message: 'Apps that use it stop working at once. This cannot be undone.', confirmLabel: 'Revoke key' }))) return;
    keys.set((x) => x.map((y) => (y.id === k.id ? { ...y, revoked: true } : y)));
    audit('API keys', 'Revoked an API key', k.name, { level: 'danger' });
    toast.success('Key revoked', k.name);
  };
  const columns: DataColumn<ApiKey>[] = [
    { key: 'name', header: 'Name', sortable: true, cell: (k) => <span><span className="block font-medium text-fg">{k.name}</span><code className="text-xs text-fg-muted">{k.hint}</code></span> },
    { key: 'mode', header: 'Mode', filter: 'select', cell: (k) => <Badge tone={k.mode === 'Live' ? 'primary' : 'secondary'}>{k.mode}</Badge> },
    { key: 'scopes', header: 'Permissions', accessor: (k) => k.scopes.join(', '), cell: (k) => (k.scopes.length === SCOPES.length ? 'Everything' : <span className="flex flex-wrap gap-1">{k.scopes.map((s) => <code key={s} className="rounded bg-surface-muted px-1.5 py-0.5 text-xs">{s}</code>)}</span>) },
    { key: 'lastUsed', header: 'Last used', sortable: true, cell: (k) => (k.lastUsed ? fmt(day(dayOffset(k.lastUsed))) : 'Never') },
    { key: 'expires', header: 'Expires', sortable: true, cell: (k) => (k.expires ? fmt(day(dayOffset(k.expires))) : 'Never') },
    { key: 'state', header: 'Status', filter: 'select', accessor: stateOf, cell: (k) => <Badge tone={TONE[stateOf(k)]} dot>{stateOf(k)}</Badge> },
    {
      key: 'actions', header: 'Actions', align: 'end', exportable: false,
      cell: (k) => k.revoked ? <Button size="sm" variant="ghost" tone="secondary" onClick={() => keys.set((x) => x.filter((y) => y.id !== k.id))} aria-label={`Remove ${k.name} from the list`}>Remove</Button> : (
        <Dropdown placement="bottom-end" items={[{ id: 'replace', label: 'Replace key', icon: 'refresh', onSelect: () => void replace(k) }, { id: 'revoke', label: 'Revoke', icon: 'trash', danger: true, onSelect: () => void revoke(k) }]} trigger={(p) => <button type="button" {...p} aria-label={`Actions for ${k.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg"><Icon name="dots-vertical" size={16} /></button>} />
      ),
    },
  ];
  const works = all.filter((k) => ['Active', 'Expires soon'].includes(stateOf(k)));
  return (
    <>
      <PageHeader title="API keys" description="Keys that let other apps read or change your data." actions={<Button icon="key" onClick={() => { setTried(false); setForm({ name: '', mode: 'Test', days: '90', scopes: ['orders:read'] }); }}>Create key</Button>} />
      <Alert tone="info" className="mb-6">This page is a front-end demo. Your server must create the keys, store only a hash and check every request.</Alert>
      <div className={statGrid}>
        <StatCard label="Working keys" value={num(works.length)} icon="key" />
        <StatCard label="Expire soon" value={num(all.filter((k) => stateOf(k) === 'Expires soon').length)} icon="clock" tone="warning" />
        <StatCard label="Requests today" value={num(usage.at(-1)!)} icon="activity" tone="success" />
        <StatCard label="Failed requests" value="0.4%" icon="alert-triangle" tone="danger" />
      </div>
      <DataTable data={all} columns={columns} rowKey={(k) => k.id} searchable />
      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
        <Card title="Requests in the last 14 days"><AreaChart title="Requests in the last 14 days" labels={usage.map((_, i) => day(i - 13).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))} series={[{ name: 'Requests', data: usage }]} height={220} /></Card>
        <Card title="Use a key"><CodeBlock language="bash" code={`curl https://api.yourdomain.com/v1/orders \\\n  -H "Authorization: Bearer YOUR_API_KEY"`} /><ul className="mt-4 list-disc space-y-1 ps-5 text-sm text-fg-muted"><li>Keep live keys on your server, never in a web page or an app.</li><li>Give each app its own key with only the permissions it needs.</li><li>Replace a key at once when someone may have seen it.</li></ul></Card>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title="Create a key" footer={<><Button variant="ghost" tone="secondary" onClick={() => setForm(null)}>Cancel</Button><Button onClick={create}>Create key</Button></>}>
        {form && (
          <form noValidate onSubmit={(e) => { e.preventDefault(); create(); }} className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required hint="The app that will use it." error={tried && !form.name.trim() ? 'Enter a name.' : undefined} className="sm:col-span-2"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Mode"><Select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value as ApiKey['mode'] })}><option>Test</option><option>Live</option></Select></Field>
            <Field label="Expires after"><Select value={form.days} onChange={(e) => setForm({ ...form, days: e.target.value })}>{EXPIRY.map(([v, l]) => <option key={l} value={v}>{l}</option>)}</Select></Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium text-fg">Permissions</legend>
              <div className="grid gap-2 sm:grid-cols-2">{SCOPES.map((s) => <Checkbox key={s} label={s} checked={form.scopes.includes(s)} onChange={(e) => setForm({ ...form, scopes: SCOPES.filter((x) => (x === s ? e.target.checked : form.scopes.includes(x))) })} />)}</div>
              {tried && !form.scopes.length && <p role="alert" className="mt-2 text-sm text-danger-soft-fg">Choose at least one permission.</p>}
            </fieldset>
            <button type="submit" hidden />
          </form>
        )}
      </Modal>
      <Modal open={!!secret} onClose={() => setSecret(null)} title={`Key for ${secret?.name ?? ''}`} dismissible={false} footer={<Button onClick={() => setSecret(null)}>{copied ? 'Done' : 'I have saved it'}</Button>}>
        {secret && (
          <div className="grid gap-4">
            <Alert tone="warning" title="Copy the key now">It is shown only this once.</Alert>
            <div className="flex gap-2"><Input readOnly value={secret.value} aria-label="New API key" onFocus={(e) => e.target.select()} className="font-mono" /><Button variant="outline" icon={copied ? 'check' : 'copy'} onClick={async () => { if (await copyText(secret.value)) setCopied(true); else toast.error('Copying is blocked', 'Select the key and copy it by hand.'); }}>{copied ? 'Copied' : 'Copy'}</Button></div>
          </div>
        )}
      </Modal>
    </>
  );
}
