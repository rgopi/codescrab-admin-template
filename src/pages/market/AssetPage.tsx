import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { BarChart, LineChart } from '@/plugins/charts/Charts';
import { CandlestickChart } from '@/plugins/charts/MoreCharts';
import { inr, kpiGrid, num } from '../dashboards/kit';
import { COMPANIES, companyBy, history, RANGES, series, type Company, type Range } from './data';
import { AlertDialog, Move, SimulatedNote, SymbolLink, useLiveQuotes, WatchButton } from './kit';

export default function AssetPage() {
  const { symbol } = useParams();
  const company = companyBy(symbol ?? COMPANIES[0]!.symbol);
  if (!company) return <EmptyState heading="h1" icon="chart-candlestick" title={`"${symbol}" was not found`} description="Check the symbol, or choose a company from the watchlist." actions={<Link to="/market/watchlist" className={buttonClass()}>Open watchlist</Link>} />;
  return <Asset key={company.symbol} company={company} />;
}

function Asset({ company: c }: { company: Company }) {
  const navigate = useNavigate();
  const q = useLiveQuotes();
  const [range, setRange] = useState<Range>('1M');
  const [type, setType] = useState<'line' | 'area' | 'candles'>('candles');
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState(false);
  useEffect(() => {
    // Stands in for the request for this range.
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, [range]);
  const now = q[c.symbol]!;
  const bars = series(c, range);
  const days = history(c);
  const year = days.slice(-250);
  const today = days.at(-1)!;
  return (
    <>
      <PageHeader title={c.name} description={`${c.symbol}, ${c.sector}`} breadcrumbs={[{ label: 'Market overview', to: '/market/overview' }, { label: c.symbol }]} actions={<><Select aria-label="Company" value={c.symbol} onChange={(e) => navigate(`/market/asset/${e.target.value}`)} className="w-44">{COMPANIES.map((x) => <option key={x.symbol} value={x.symbol}>{x.symbol}, {x.name}</option>)}</Select><WatchButton symbol={c.symbol} label /><Button icon="bell-plus" onClick={() => setAlert(true)}>Alert</Button></>} />
      <SimulatedNote />
      <Card>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-3xl font-bold text-fg tabular-nums">{inr(now.price, 2)}</p><Move quote={now} amount className="mt-1" /></div>
          <div className="flex flex-wrap gap-3">
            <SegmentedControl label="Chart type" value={type} onChange={setType} options={[{ value: 'candles', label: 'Candles' }, { value: 'line', label: 'Line' }, { value: 'area', label: 'Area' }]} />
            <SegmentedControl label="Time range" value={range} onChange={setRange} options={RANGES.map((r) => ({ value: r, label: r }))} />
          </div>
        </div>
        {loading ? (
          <div role="status" aria-label="Loading prices"><Skeleton className="h-105" /></div>
        ) : !bars ? (
          <EmptyState icon="chart-line" title="Not enough history" description={`${c.name} has traded for ${c.days} days only. Choose a shorter range or All.`} actions={<Button variant="outline" onClick={() => setRange('All')}>Show all</Button>} />
        ) : (
          <>
            {type === 'candles' ? <CandlestickChart title={`${c.symbol}, ${range}`} data={bars.map(({ volume: _v, ...b }) => b)} height={300} format={(v) => inr(v, 2)} /> : <LineChart title={`${c.symbol}, ${range}`} labels={bars.map((b) => b.label)} series={[{ name: 'Price', data: bars.map((b) => b.close) }]} area={type === 'area'} zeroBased={false} showDots={false} showLegend={false} height={300} format={(v) => inr(v, 2)} />}
            <h2 className="mt-5 mb-1 text-sm font-medium text-fg-muted">Volume</h2>
            <BarChart title={`Shares traded, ${range}`} labels={bars.map((b) => b.label)} series={[{ name: 'Volume', data: bars.map((b) => b.volume), color: 'var(--color-chart-2)' }]} height={120} radius={1} showLegend={false} />
          </>
        )}
      </Card>
      <div className={`mt-6 ${kpiGrid}`}>
        {([['Open today', inr(today.open, 2)], ['Low and high today', `${inr(Math.min(today.low, now.price), 2)} to ${inr(Math.max(today.high, now.price), 2)}`], ['Low and high in a year', `${inr(Math.min(...year.map((d) => d.low)), 2)} to ${inr(Math.max(...year.map((d) => d.high)), 2)}`], ['Shares traded today', num(now.volume)]] as const).map(([l, v]) => <Card key={l}><p className="text-sm text-fg-muted">{l}</p><p className="mt-1 font-semibold text-fg tabular-nums">{v}</p></Card>)}
      </div>
      <Card title={`Others in ${c.sector.toLowerCase()}`} className="mt-6"><ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{COMPANIES.filter((x) => x.sector === c.sector && x !== c).map((x) => <li key={x.symbol} className="flex justify-between gap-3 rounded-control border border-border p-3"><SymbolLink {...x} /><span className="text-end text-sm"><span className="block tabular-nums">{inr(q[x.symbol]!.price, 2)}</span><Move quote={q[x.symbol]!} /></span></li>)}</ul></Card>
      <AlertDialog open={alert} onClose={() => setAlert(false)} symbol={c.symbol} />
    </>
  );
}
