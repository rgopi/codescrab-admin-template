import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Table } from '@/components/tables/Table';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { ProviderMark } from '../authentication/kit';
import { AccountShell, Section } from './AccountShell';

interface App {
  id: string;
  name: string;
  mark: string;
  bg: string;
  description: string;
  connected?: string;
}

const INITIAL: App[] = [
  { id: 'google', name: 'Google', mark: 'G', bg: '#ea4335', description: 'Sign in with Google and sync calendar events.', connected: 'gopi@yourdomain.com' },
  { id: 'microsoft', name: 'Microsoft 365', mark: 'M', bg: '#2f6fd6', description: 'Sign in with your work account and attach OneDrive files.' },
  { id: 'github', name: 'GitHub', mark: 'GH', bg: '#24292f', description: 'Link commits and pull requests to project tasks.', connected: '@gopi-ops' },
  { id: 'slack', name: 'Slack', mark: 'S', bg: '#611f69', description: 'Get order and ticket alerts in a channel.' },
  { id: 'whatsapp', name: 'WhatsApp Business', mark: 'W', bg: '#1f9d55', description: 'Reply to customers and send order updates.', connected: '+91 9876XXXXXX' },
  { id: 'razorpay', name: 'Razorpay', mark: 'R', bg: '#0c2451', description: 'Accept UPI, cards and net banking, and sync settlements.' },
  { id: 'tally', name: 'Tally', mark: 'T', bg: '#1c6fb5', description: 'Export invoices and GST ledgers to your books.' },
  { id: 'shiprocket', name: 'Shiprocket', mark: 'SR', bg: '#7b3fe4', description: 'Book couriers and track shipments.', connected: 'Your Company/Business Name' },
];

const TOKENS = [
  { id: 't1', name: 'Warehouse scanner', scopes: 'orders:read, inventory:write', created: '3 Sep 2026', used: '2 minutes ago' },
  { id: 't2', name: 'Power BI report', scopes: 'reports:read', created: '18 Jun 2026', used: 'Yesterday' },
];

export default function ConnectionsPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const [apps, setApps] = useState(INITIAL);
  const [tokens, setTokens] = useState(TOKENS);
  const [busy, setBusy] = useState('');

  const connect = async (a: App) => {
    setBusy(a.id);
    await new Promise((r) => setTimeout(r, 900));
    setBusy('');
    setApps((list) => list.map((x) => (x.id === a.id ? { ...x, connected: 'Connected just now' } : x)));
    toast.success(`${a.name} connected`);
  };
  const disconnect = async (a: App) => {
    if (!(await dialogs.confirm({ title: `Disconnect ${a.name}?`, message: 'Syncing stops at once. You can connect it again later.', confirmLabel: 'Disconnect', tone: 'warning' }))) return;
    setApps((list) => list.map((x) => (x.id === a.id ? { ...x, connected: undefined } : x)));
    toast.info(`${a.name} disconnected`);
  };

  const n = apps.filter((a) => a.connected).length;
  return (
    <AccountShell title="Connected accounts" description={`${n} of ${apps.length} apps connected. Letter marks stand in for brand logos; add official logos under each brand's guidelines.`}>
      <ul className="grid gap-4 md:grid-cols-2">
        {apps.map((a) => (
          <li key={a.id} className="flex gap-4 rounded-card border border-border bg-surface p-5 shadow-card">
            <ProviderMark mark={a.mark} bg={a.bg} size={44} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 font-semibold text-fg">
                {a.name}
                {a.connected && (
                  <Badge tone="success" size="sm" dot>
                    Connected
                  </Badge>
                )}
              </p>
              <p className="mt-1 text-sm text-fg-muted">{a.description}</p>
              {a.connected && <p className="mt-2 truncate text-xs text-fg-subtle">{a.connected}</p>}
              <div className="mt-3">
                {a.connected ? (
                  <Button size="sm" variant="outline" tone="secondary" onClick={() => void disconnect(a)}>
                    Disconnect
                  </Button>
                ) : (
                  <Button size="sm" icon="plug" loading={busy === a.id} loadingText="Connecting" onClick={() => void connect(a)}>
                    Connect
                  </Button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <Section
        title="Personal API tokens"
        description="For scripts and reports that read your data. Treat tokens like passwords."
        footer={
          <Button
            icon="plus"
            variant="outline"
            tone="secondary"
            onClick={async () => {
              const name = await dialogs.prompt({ title: 'Create an API token', label: 'Token name', placeholder: 'e.g. Inventory sync', confirmLabel: 'Create token', validate: (v) => (v.trim().length < 3 ? 'Use at least 3 characters.' : undefined) });
              if (!name) return;
              setTokens((t) => [...t, { id: `t${Date.now()}`, name, scopes: 'reports:read', created: 'Today', used: 'Never' }]);
              toast.success('Token created', 'Copy it now: in a real app it is shown only once.');
            }}
          >
            New token
          </Button>
        }
      >
        <Table
          rows={tokens}
          rowKey={(t) => t.id}
          stackOnMobile
          columns={[
            { key: 'name', header: 'Name', cell: (t) => <span className="font-medium text-fg">{t.name}</span> },
            { key: 'scopes', header: 'Access', hideBelow: 'md', cell: (t) => <code className="text-xs text-fg-muted">{t.scopes}</code> },
            { key: 'used', header: 'Last used', hideBelow: 'sm' },
            {
              key: 'revoke',
              header: '',
              align: 'end',
              cell: (t) => (
                <Button
                  size="sm"
                  variant="ghost"
                  tone="danger"
                  onClick={async () => {
                    if (await dialogs.confirm({ title: `Revoke “${t.name}”?`, message: 'Anything using this token stops working right away.', confirmLabel: 'Revoke' })) {
                      setTokens((l) => l.filter((x) => x.id !== t.id));
                      toast.info('Token revoked', t.name);
                    }
                  }}
                >
                  Revoke
                </Button>
              ),
            },
          ]}
        />
      </Section>
    </AccountShell>
  );
}
