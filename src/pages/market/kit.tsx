import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Badge } from '@/components/feedback/Feedback';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Modal } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { addAlert, change, changePct, COMPANIES, quotes, startFeed, toggleWatch, watchlist, type Quote } from './data';

/** Simulated prices that move while the page is open. */
export function useLiveQuotes(running = true) {
  useEffect(() => (running ? startFeed() : undefined), [running]);
  return useStore(quotes);
}

export function SimulatedNote({ children }: { children?: ReactNode }) {
  return (
    <p className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
      <Badge tone="warning" icon="info">Simulated data</Badge>
      {children ?? 'Companies and prices are invented and are not linked to any exchange. This is not investment advice.'}
    </p>
  );
}

export function Move({ quote: q, amount, className }: { quote: Quote; amount?: boolean; className?: string }) {
  const p = changePct(q);
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap tabular-nums', p >= 0 ? 'text-success-soft-fg' : 'text-danger-soft-fg', className)}>
      <Icon name={p >= 0 ? 'trending-up' : 'trending-down'} size={15} label={p >= 0 ? 'Up' : 'Down'} />
      {amount && `${change(q) >= 0 ? '+' : '−'}${inr(Math.abs(change(q)), 2)} `}
      {p >= 0 ? '+' : '−'}{Math.abs(p).toFixed(2)}%
    </span>
  );
}

export const SymbolLink = ({ symbol, name }: { symbol: string; name: string }) => (
  <Link to={`/market/asset/${symbol}`} className="group block min-w-0"><b className="block font-semibold text-fg group-hover:text-link group-hover:underline">{symbol}</b><span className="block truncate text-xs text-fg-muted">{name}</span></Link>
);

export function WatchButton({ symbol, label }: { symbol: string; label?: boolean }) {
  const on = useStore(watchlist).includes(symbol);
  return <Button size={label ? 'md' : 'sm'} variant={label ? 'outline' : 'ghost'} tone={on ? 'warning' : 'secondary'} icon="star" iconOnly={!label} aria-pressed={on} aria-label={on ? `Remove ${symbol} from the watchlist` : `Add ${symbol} to the watchlist`} onClick={() => toggleWatch(symbol)} className={cn(on && '[&_svg]:fill-current')}>{on ? 'Watching' : 'Watch'}</Button>;
}

export function AlertDialog({ open, onClose, symbol }: { open: boolean; onClose: () => void; symbol?: string }) {
  return <Modal open={open} onClose={onClose} title="New price alert" description="The alert is checked while a market page is open." size="sm">{open && <AlertForm symbol={symbol} onDone={onClose} />}</Modal>;
}
function AlertForm({ symbol = COMPANIES[0]!.symbol, onDone }: { symbol?: string; onDone: () => void }) {
  const form = useForm({ symbol, when: 'above', price: '' }, { price: [rules.required('Enter a price.'), rules.custom((v) => Number(v) > 0, 'Enter a price above zero.')] });
  const now = quotes.get()[form.values.symbol]!;
  return (
    <form noValidate className="grid gap-4" onSubmit={form.handleSubmit((v) => { addAlert({ symbol: v.symbol, when: v.when as 'above', price: Number(v.price) }); onDone(); })}>
      <Field label="Company" hint={`Now ${inr(now.price, 2)}`}><Select {...form.bind('symbol')}>{COMPANIES.map((c) => <option key={c.symbol} value={c.symbol}>{c.symbol}, {c.name}</option>)}</Select></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Tell me when it is"><Select {...form.bind('when')}><option value="above">above</option><option value="below">below</option></Select></Field>
        <Field label="Price" required error={form.error('price')}><Input {...form.bind('price')} type="number" min="0" step="0.05" /></Field>
      </div>
      <Button type="submit">Create alert</Button>
    </form>
  );
}

export function usePaused(): [boolean, ReactNode] {
  const [paused, setPaused] = useState(false);
  return [paused, <Button key="pause" variant="outline" icon={paused ? 'play' : 'pause'} aria-pressed={paused} onClick={() => setPaused(!paused)}>{paused ? 'Resume prices' : 'Pause prices'}</Button>];
}
