import { useState } from 'react';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { PageHeader } from '@/components/navigation/PageHeader';
import { AreaChart, DoughnutChart } from '@/plugins/charts/Charts';
import { DataTable } from '@/plugins/datatable/DataTable';
import { cn } from '@/utilities/cn';
import { inr, inrShort, kpiGrid } from '../dashboards/kit';
import { companyBy, HOLDINGS, portfolioSeries } from './data';
import { SimulatedNote, SymbolLink, useLiveQuotes } from './kit';

const signed = (v: number) => `${v >= 0 ? '+' : '−'}${inr(Math.abs(v))}`;
const Gain = ({ value, pct }: { value: number; pct: number }) => <span className={cn('tabular-nums', value >= 0 ? 'text-success-soft-fg' : 'text-danger-soft-fg')}>{signed(value)} ({pct >= 0 ? '+' : '−'}{Math.abs(pct).toFixed(1)}%)</span>;

export default function MarketPortfolioPage() {
  const q = useLiveQuotes();
  const [range, setRange] = useState<'1M' | '3M' | '1Y'>('3M');
  const rows = HOLDINGS.map((h) => { const x = q[h.symbol]!; const value = x.price * h.shares; const paid = h.cost * h.shares; return { ...h, ...companyBy(h.symbol)!, price: x.price, value, paid, gain: value - paid, pct: ((value - paid) / paid) * 100, today: (x.price - x.previous) * h.shares }; });
  const sum = (k: 'value' | 'paid' | 'gain' | 'today') => rows.reduce((n, r) => n + r[k], 0);
  const line = portfolioSeries(range);
  const best = [...rows].sort((a, b) => b.pct - a.pct)[0]!;
  return (
    <>
      <PageHeader title="Portfolio performance" description="Sample holdings, their value and how they changed." />
      <SimulatedNote />
      <div className={kpiGrid}>
        {([['Value', inr(sum('value'))], ['Paid', inr(sum('paid'))], ['Gain or loss', <Gain key="g" value={sum('gain')} pct={(sum('gain') / sum('paid')) * 100} />], ['Today', <Gain key="t" value={sum('today')} pct={(sum('today') / (sum('value') - sum('today'))) * 100} />]] as const).map(([l, v]) => <Card key={l}><p className="text-sm text-fg-muted">{l}</p><p className="mt-1 text-xl font-bold text-fg tabular-nums">{v}</p></Card>)}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Card title="Value over time" actions={<SegmentedControl label="Time range" size="xs" value={range} onChange={setRange} options={[{ value: '1M', label: '1M' }, { value: '3M', label: '3M' }, { value: '1Y', label: '1Y' }]} />}><AreaChart title={`Portfolio value, ${range}`} labels={line.map((x) => x.label)} series={[{ name: 'Value', data: line.map((x) => x.value) }]} zeroBased={false} showDots={false} showLegend={false} format={inrShort} height={300} /></Card>
        <Card title="Shares of the whole"><DoughnutChart title="Value by company" data={rows.map((r) => ({ label: r.symbol, value: Math.round(r.value) }))} format={inrShort} height={300} /></Card>
      </div>
      <Card title="Holdings" subtitle={`${best.symbol} gained the most since it was bought.`} flush className="mt-6">
        <DataTable data={rows} rowKey={(r) => r.symbol} exportFileName="holdings" searchable={false} columns={[
          { key: 'symbol', header: 'Company', sortable: true, cell: (r) => <SymbolLink symbol={r.symbol} name={r.name} /> },
          { key: 'shares', header: 'Shares', sortable: true, align: 'end' },
          { key: 'cost', header: 'Paid for each', sortable: true, align: 'end', cell: (r) => inr(r.cost, 2) },
          { key: 'price', header: 'Price now', sortable: true, align: 'end', cell: (r) => inr(r.price, 2) },
          { key: 'value', header: 'Value', sortable: true, align: 'end', cell: (r) => inr(r.value) },
          { key: 'gain', header: 'Gain or loss', sortable: true, align: 'end', cell: (r) => <Gain value={r.gain} pct={r.pct} /> },
        ]} />
      </Card>
    </>
  );
}
