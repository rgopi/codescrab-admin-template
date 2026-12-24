import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Sparkline } from '@/plugins/charts/Charts';
import { DataTable } from '@/plugins/datatable/DataTable';
import { Autocomplete } from '@/plugins/inputs/Combobox';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { change, changePct, COMPANIES, companyBy, series, toggleWatch, watchlist } from './data';
import { AlertDialog, Move, SimulatedNote, SymbolLink, useLiveQuotes, usePaused, WatchButton } from './kit';

export default function WatchlistPage() {
  const [paused, pause] = usePaused();
  const q = useLiveQuotes(!paused);
  const watched = useStore(watchlist);
  const [text, setText] = useState('');
  const [alertFor, setAlertFor] = useState<string | null>(null);
  const rows = watched.map((s) => { const c = companyBy(s)!; const x = q[s]!; return { ...c, quote: x, price: x.price, diff: change(x), pct: changePct(x), traded: x.volume }; });
  return (
    <>
      <PageHeader title="Watchlist" description="Follow the companies you choose. The list is kept in this browser." actions={pause} />
      <SimulatedNote />
      <Card className="mb-6">
        <div className="max-w-md">
          <label htmlFor="add-company" className="mb-1.5 block text-sm font-medium text-fg">Add a company</label>
          <Autocomplete id="add-company" icon="search" placeholder="Name or symbol" value={text} onChange={setText} onSelect={(o) => { toggleWatch(o.value); setText(''); }} options={COMPANIES.filter((c) => !watched.includes(c.symbol)).map((c) => ({ value: c.symbol, label: `${c.symbol}, ${c.name}`, description: c.sector }))} empty="No other company matches." />
        </div>
      </Card>
      <Card flush>
        <DataTable
          data={rows}
          rowKey={(r) => r.symbol}
          exportFileName="watchlist"
          emptyMessage="Your watchlist is empty. Add a company above."
          columns={[
            { key: 'symbol', header: 'Company', sortable: true, accessor: (r) => `${r.symbol} ${r.name}`, cell: (r) => <SymbolLink symbol={r.symbol} name={r.name} /> },
            { key: 'sector', header: 'Sector', sortable: true, filter: 'select' },
            { key: 'price', header: 'Price', sortable: true, align: 'end', cell: (r) => inr(r.price, 2) },
            { key: 'diff', header: 'Change', sortable: true, align: 'end', cell: (r) => `${r.diff >= 0 ? '+' : '−'}${inr(Math.abs(r.diff), 2)}` },
            { key: 'pct', header: 'Change %', sortable: true, align: 'end', cell: (r) => <Move quote={r.quote} /> },
            { key: 'traded', header: 'Volume', sortable: true, align: 'end', cell: (r) => r.traded.toLocaleString('en-IN') },
            { key: 'trend', header: 'Month', exportable: false, accessor: () => '', cell: (r) => <Sparkline data={series(r, '1M')?.map((b) => b.close) ?? []} width={80} height={26} label={`${r.symbol}, last month`} /> },
            { key: 'actions', header: 'Actions', align: 'end', exportable: false, hideable: false, accessor: () => '', cell: (r) => <span className="flex justify-end"><Button size="sm" variant="ghost" icon="bell-plus" iconOnly aria-label={`New alert for ${r.symbol}`} onClick={() => setAlertFor(r.symbol)} /><WatchButton symbol={r.symbol} /></span> },
          ]}
        />
      </Card>
      <AlertDialog open={!!alertFor} onClose={() => setAlertFor(null)} symbol={alertFor ?? undefined} />
    </>
  );
}
