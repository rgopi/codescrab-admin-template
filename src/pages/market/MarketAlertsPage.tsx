import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { alerts, companyBy } from './data';
import { AlertDialog, Move, SimulatedNote, SymbolLink, useLiveQuotes } from './kit';

export default function MarketAlertsPage() {
  const q = useLiveQuotes();
  const list = useStore(alerts);
  const [adding, setAdding] = useState(false);
  return (
    <>
      <PageHeader title="Price alerts" description="An alert fires once when the price is reached. Switch it on to use it again." actions={<Button icon="plus" onClick={() => setAdding(true)}>New alert</Button>} />
      <SimulatedNote>Alerts compare invented prices, and only while a market page is open. A real product checks them on the server.</SimulatedNote>
      {list.length ? (
        <ul className="grid gap-3">
          {list.map((a) => (
            <li key={a.id}>
              <Card>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <span className="w-44"><SymbolLink symbol={a.symbol} name={companyBy(a.symbol)!.name} /></span>
                  <p className="min-w-48 flex-1 text-sm text-fg">When the price is {a.when} <b>{inr(a.price, 2)}</b><span className="block text-fg-muted">Now {inr(q[a.symbol]!.price, 2)} <Move quote={q[a.symbol]!} /></span></p>
                  {a.hitAt && !a.on && <Badge tone="success" icon="check">Reached {new Date(a.hitAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</Badge>}
                  <Switch checked={a.on} aria-label={`Alert for ${a.symbol}`} onChange={(on) => alerts.set((l) => l.map((x) => (x.id === a.id ? { ...x, on, hitAt: on ? undefined : x.hitAt } : x)))} />
                  <Button size="sm" variant="ghost" tone="danger" icon="trash" iconOnly aria-label={`Delete the alert for ${a.symbol}`} onClick={() => alerts.set((l) => l.filter((x) => x.id !== a.id))} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="bell" title="No alerts yet" description="Create one to see when a price is reached." actions={<Button onClick={() => setAdding(true)}>New alert</Button>} />
      )}
      <AlertDialog open={adding} onClose={() => setAdding(false)} />
    </>
  );
}
