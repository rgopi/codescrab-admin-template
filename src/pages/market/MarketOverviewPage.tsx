import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { PageHeader } from '@/components/navigation/PageHeader';
import { LineChart, Sparkline } from '@/plugins/charts/Charts';
import { Treemap } from '@/plugins/charts/MoreCharts';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { inr, inrShort, kpiGrid } from '../dashboards/kit';
import { changePct, COMPANIES, companyBy, series, watchlist, type Quotes } from './data';
import { Move, SimulatedNote, SymbolLink, useLiveQuotes, usePaused } from './kit';

/** Average change since the first bar, starting at 1,000. */
const level = (q: Quotes, list = COMPANIES) => 1000 * (1 + list.reduce((n, c) => n + changePct(q[c.symbol]!), 0) / list.length / 100);
const SECTORS = [...new Set(COMPANIES.map((c) => c.sector))];

export default function MarketOverviewPage() {
  const [paused, pause] = usePaused();
  const q = useLiveQuotes(!paused);
  const watched = useStore(watchlist);
  const [movers, setMovers] = useState<'up' | 'down' | 'active'>('up');
  const [live, setLive] = useState<{ t: string; v: number }[]>([]);
  const last = useRef<Quotes | null>(null);
  useEffect(() => {
    if (last.current === q) return;
    last.current = q;
    setLive((l) => [...l.slice(-39), { t: new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', second: '2-digit' }), v: Math.round(level(q) * 100) / 100 }]);
  }, [q]);
  const ranked = [...COMPANIES].sort((a, b) => (movers === 'active' ? q[b.symbol]!.volume - q[a.symbol]!.volume : (changePct(q[b.symbol]!) - changePct(q[a.symbol]!)) * (movers === 'up' ? 1 : -1))).slice(0, 5);
  const sectors = SECTORS.map((s) => { const list = COMPANIES.filter((c) => c.sector === s); return { s, list, pct: list.reduce((n, c) => n + changePct(q[c.symbol]!), 0) / list.length }; });
  const widest = Math.max(0.5, ...sectors.map((x) => Math.abs(x.pct)));
  const rising = COMPANIES.filter((c) => changePct(q[c.symbol]!) >= 0).length;
  return (
    <>
      <PageHeader title="Market overview" description="Today at a glance: index, sectors and the largest moves." actions={pause} />
      <SimulatedNote />
      <div className={kpiGrid}>
        {[['Sample 12 index', level(q).toFixed(2)], ['Rising', `${rising} of ${COMPANIES.length}`], ['Falling', `${COMPANIES.length - rising} of ${COMPANIES.length}`], ['Shares traded', inrShort(Object.values(q).reduce((n, x) => n + x.volume, 0)).replace('₹', '')]].map(([l, v]) => <Card key={l}><p className="text-sm text-fg-muted">{l}</p><p className="mt-1 text-2xl font-bold text-fg tabular-nums">{v}</p></Card>)}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card title="Sample 12 index, moving" subtitle={paused ? 'Paused' : 'A new random point every two seconds'}>
          {live.length > 1 ? <LineChart title="Simulated index" labels={live.map((x) => x.t)} series={[{ name: 'Index', data: live.map((x) => x.v) }]} area zeroBased={false} showDots={false} showLegend={false} height={280} format={(v) => v.toFixed(2)} /> : <p role="status" className="grid h-70 place-items-center text-sm text-fg-muted">{paused ? 'Resume the prices to draw the line.' : 'Waiting for the first prices.'}</p>}
        </Card>
        <Card title="Market movers" actions={<SegmentedControl label="Movers" size="xs" value={movers} onChange={setMovers} options={[{ value: 'up', label: 'Up' }, { value: 'down', label: 'Down' }, { value: 'active', label: 'Active' }]} />}>
          <ul className="divide-y divide-border">{ranked.map((c) => <li key={c.symbol} className="flex items-center justify-between gap-3 py-2.5"><SymbolLink {...c} /><span className="text-end text-sm"><span className="block font-medium text-fg tabular-nums">{movers === 'active' ? q[c.symbol]!.volume.toLocaleString('en-IN') : inr(q[c.symbol]!.price, 2)}</span><Move quote={q[c.symbol]!} /></span></li>)}</ul>
        </Card>
        <Card title="Sectors by shares traded"><Treemap title="Sectors" height={300} data={sectors.map(({ s, list }) => ({ label: s, value: list.reduce((n, c) => n + q[c.symbol]!.volume, 0), children: list.map((c) => ({ label: c.symbol, value: q[c.symbol]!.volume })) }))} /></Card>
        <Card title="Sector change today"><ul className="grid gap-4">{[...sectors].sort((a, b) => b.pct - a.pct).map((x) => (
          <li key={x.s} className="grid grid-cols-[6rem_1fr_4rem] items-center gap-3 text-sm">
            <span className="text-fg">{x.s}</span>
            <span aria-hidden="true" className="relative h-5 rounded-control bg-surface-muted"><span className={cn('absolute inset-y-0', x.pct >= 0 ? 'start-1/2 rounded-e-control bg-success' : 'end-1/2 rounded-s-control bg-danger')} style={{ width: `${(Math.abs(x.pct) / widest) * 50}%` }} /><span className="absolute inset-y-0 start-1/2 border-s border-border-strong" /></span>
            <span className={cn('text-end tabular-nums', x.pct >= 0 ? 'text-success-soft-fg' : 'text-danger-soft-fg')}>{x.pct >= 0 ? '+' : '−'}{Math.abs(x.pct).toFixed(2)}%</span>
          </li>
        ))}</ul></Card>
      </div>
      <Card title="Your watchlist" className="mt-6" actions={<Link to="/market/watchlist" className="text-sm font-medium text-link hover:underline">Open watchlist</Link>}>
        {watched.length ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{watched.slice(0, 8).map((s) => <li key={s} className="flex items-center justify-between gap-3 rounded-control border border-border p-3"><SymbolLink symbol={s} name={companyBy(s)!.name} /><span className="shrink-0 text-end text-sm"><Sparkline data={series(companyBy(s)!, '1M')?.map((b) => b.close) ?? []} width={72} height={26} label={`${s}, last month`} /><Move quote={q[s]!} /></span></li>)}</ul> : <p className="text-sm text-fg-muted">Nothing here yet. Add companies on the watchlist page.</p>}
      </Card>
    </>
  );
}
