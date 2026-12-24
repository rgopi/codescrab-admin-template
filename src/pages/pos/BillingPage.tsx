import { useMemo, useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { QrCode } from '@/plugins/codes/Codes';
import { currentUser } from '@/services/session';
import { cn } from '@/utilities/cn';
import { newId, useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { CATEGORIES, shop, useProducts, type Product } from '../ecommerce/data';
import { ProductImage } from '../ecommerce/shared';
import { billTotals, cashSuggestions, lineTotal, type BillDiscount, type BillLine } from './bill';
import { held, nextBill, sales, type PayMethod, type Sale } from './data';
import { Receipt, upiLink } from './Receipt';

const NO_DISCOUNT: BillDiscount = { kind: 'percent', value: 0 };

export default function BillingPage() {
  const products = useProducts();
  const holding = useStore(held);
  const toast = useToast();
  const search = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [lines, setLines] = useState<BillLine[]>([]);
  const [discount, setDiscount] = useState(NO_DISCOUNT);
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState<PayMethod>('Cash');
  const [cash, setCash] = useState('');
  const [customer, setCustomer] = useState({ name: '', phone: '' });
  const [done, setDone] = useState<Sale | null>(null);

  const q = query.trim().toLowerCase();
  const list = useMemo(() => products.filter((p) => p.status === 'Active' && (category === 'all' || p.category === category) && (!q || `${p.name} ${p.sku}`.toLowerCase().includes(q))), [products, category, q]);
  const totals = billTotals(lines, discount);
  const received = method === 'Cash' ? Number(cash || totals.total) : totals.total;
  const inBill = (id: string) => lines.find((l) => l.id === id)?.qty ?? 0;

  const setQty = (id: string, qty: number) => {
    const stock = products.find((p) => p.id === id)?.stock ?? 0;
    if (qty > stock) toast.warning('Not enough stock', `Only ${stock} left.`);
    const next = Math.min(stock, Math.floor(qty));
    setLines((all) => (next < 1 ? all.filter((l) => l.id !== id) : all.map((l) => (l.id === id ? { ...l, qty: next } : l))));
  };
  const add = (p: Product) => {
    if (!p.stock) return void toast.error('Out of stock', p.name);
    if (inBill(p.id)) return setQty(p.id, inBill(p.id) + 1);
    setLines((all) => [...all, { id: p.id, name: p.name, price: p.price, qty: 1, gst: p.gst }]);
  };
  // A barcode scanner types the code and presses Enter.
  const onScan = () => {
    const hit = products.find((p) => p.status === 'Active' && p.sku.toLowerCase() === q) ?? (list.length === 1 ? list[0] : undefined);
    if (!hit) return void (q && toast.warning('No single match', 'Scan a product code, or choose a product below.'));
    add(hit);
    setQuery('');
  };
  const clear = () => {
    setLines([]);
    setDiscount(NO_DISCOUNT);
    setCustomer({ name: '', phone: '' });
    setCash('');
  };
  const hold = () => {
    held.set((h) => [...h, { id: newId('h'), name: customer.name || `Bill ${h.length + 1}`, lines, discount }]);
    clear();
    toast.info('Bill on hold', 'Open it again from "On hold".');
  };
  const pay = () => {
    if (received < totals.total) return;
    const sale: Sale = { id: newId('s'), number: nextBill(), at: new Date().toISOString(), lines, discount, totals, method, received, customer: customer.name.trim(), phone: customer.phone.trim(), cashier: currentUser.name };
    sales.set((all) => [sale, ...all]);
    lines.forEach((l) => shop.adjustStock(l.id, -l.qty));
    setPaying(false);
    setDone(sale);
    clear();
  };

  return (
    <>
      <PageHeader
        title="Billing counter"
        description="Scan or tap products, take the payment and print the bill."
        actions={
          <Dropdown
            placement="bottom-end"
            items={holding.length ? holding.map((h) => ({ id: h.id, label: `${h.name}, ${inr(billTotals(h.lines, h.discount).total)}`, icon: 'receipt', onSelect: () => {
              if (lines.length) return void toast.warning('Finish the current bill first', 'Hold it or clear it, then open the other bill.');
              setLines(h.lines);
              setDiscount(h.discount);
              held.set((all) => all.filter((x) => x.id !== h.id));
            } })) : [{ id: 'none', label: 'No bills on hold', disabled: true }]}
            trigger={(p) => <Button variant="outline" icon="clock" {...p}>On hold ({holding.length})</Button>}
          />
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_25rem]">
        <section aria-label="Products">
          <form onSubmit={(e) => { e.preventDefault(); onScan(); }}>
            <Input ref={search} icon="barcode" aria-label="Scan a code or search products" placeholder="Scan a code or search products" value={query} onChange={(e) => setQuery(e.target.value)} size="lg" autoFocus />
          </form>
          <div className="my-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Category">
            {[{ id: 'all', name: 'All' }, ...CATEGORIES].map((c) => (
              <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setCategory(c.id)} className={cn('shrink-0 rounded-full border px-3 py-1.5 text-sm', category === c.id ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg-muted hover:text-fg')}>
                {c.name}
              </button>
            ))}
          </div>
          {!list.length && <EmptyState icon="search" title="No products found" description="Try another word or category." />}
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-3 2xl:grid-cols-4">
            {list.map((p) => (
              <li key={p.id}>
                <button type="button" disabled={!p.stock} onClick={() => add(p)} className="relative flex size-full flex-col gap-2 rounded-card border border-border bg-surface p-3 text-start transition-colors hover:border-primary disabled:opacity-55">
                  <ProductImage product={p} size="md" />
                  <span className="line-clamp-2 text-sm font-medium text-fg">{p.name}</span>
                  <span className="mt-auto flex w-full items-baseline justify-between gap-2"><span className="font-semibold tabular-nums">{inr(p.price)}</span><span className="text-xs text-fg-muted">{p.stock ? `${p.stock} left` : 'Out of stock'}</span></span>
                  {inBill(p.id) > 0 && <Badge tone="primary" className="absolute end-2 top-2">{inBill(p.id)}</Badge>}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Current bill" className="rounded-card border border-border bg-surface xl:sticky xl:top-20">
          <header className="flex items-center justify-between border-b border-border p-4">
            <h2 className="font-semibold text-fg">Current bill</h2>
            <div className="flex gap-1">
              <Button size="sm" variant="ghost" tone="secondary" disabled={!lines.length} onClick={hold}>Hold</Button>
              <Button size="sm" variant="ghost" tone="danger" disabled={!lines.length} onClick={clear}>Clear</Button>
            </div>
          </header>
          {lines.length ? (
            <ul className="max-h-80 divide-y divide-border overflow-y-auto">
              {lines.map((l) => (
                <li key={l.id} className="p-3">
                  <div className="flex justify-between gap-3 text-sm"><span className="font-medium text-fg">{l.name}</span><span className="font-semibold tabular-nums">{inr(lineTotal(l), l.off ? 2 : 0)}</span></div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex items-center rounded-control border border-border">
                      <button type="button" aria-label={`One less ${l.name}`} onClick={() => setQty(l.id, l.qty - 1)} className="grid size-8 place-items-center text-fg-muted hover:text-fg"><Icon name="minus" size={14} /></button>
                      <span className="w-8 text-center text-sm tabular-nums" aria-label={`Quantity ${l.qty}`}>{l.qty}</span>
                      <button type="button" aria-label={`One more ${l.name}`} onClick={() => setQty(l.id, l.qty + 1)} className="grid size-8 place-items-center text-fg-muted hover:text-fg"><Icon name="plus" size={14} /></button>
                    </div>
                    <span className="text-xs text-fg-muted">{inr(l.price)} each</span>
                    <label className="ms-auto flex items-center gap-1.5 text-xs text-fg-muted">
                      Off
                      <Input type="number" size="sm" min={0} max={100} value={l.off || ''} placeholder="0" aria-label={`Percent off ${l.name}`} onChange={(e) => setLines((all) => all.map((x) => (x.id === l.id ? { ...x, off: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } : x)))} className="w-16" />
                      %
                    </label>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="shopping-cart" title="The bill is empty" description="Scan or tap a product to add it." />
          )}
          <div className="grid gap-3 border-t border-border p-4">
            <div className="flex items-end gap-2">
              <Field label="Bill discount" className="flex-1"><Input type="number" min={0} value={discount.value || ''} placeholder="0" onChange={(e) => setDiscount((d) => ({ ...d, value: Math.max(0, Number(e.target.value) || 0) }))} /></Field>
              <Select aria-label="Discount type" value={discount.kind} onChange={(e) => setDiscount((d) => ({ ...d, kind: e.target.value as BillDiscount['kind'] }))} className="w-28"><option value="percent">Percent</option><option value="amount">Rupees</option></Select>
            </div>
            <dl className="grid gap-1.5 text-sm">
              {([['Items', String(totals.items)], ['Subtotal', inr(totals.subtotal, 2)], ['Discount', inr(totals.lineDiscount + totals.billDiscount, 2)], ['GST (included)', inr(totals.gst, 2)], ['Round off', inr(totals.roundOff, 2)]] as const).map(([k, v]) => <div key={k} className="flex justify-between"><dt className="text-fg-muted">{k}</dt><dd className="tabular-nums">{v}</dd></div>)}
              <div className="flex items-baseline justify-between border-t border-border pt-2 text-lg font-bold"><dt>Total</dt><dd className="tabular-nums" aria-live="polite">{inr(totals.total)}</dd></div>
            </dl>
            <Button size="lg" block icon="wallet" disabled={!lines.length} onClick={() => { setCash(''); setPaying(true); }}>Take payment</Button>
          </div>
        </section>
      </div>

      <Modal open={paying} onClose={() => setPaying(false)} title={`Take ${inr(totals.total)}`} footer={<><Button variant="ghost" tone="secondary" onClick={() => setPaying(false)}>Back</Button><Button icon="check" disabled={received < totals.total} onClick={pay}>Payment received</Button></>}>
        <div className="grid gap-4">
          <SegmentedControl label="Payment method" value={method} onChange={setMethod} options={[{ value: 'Cash', label: 'Cash', icon: 'wallet' }, { value: 'UPI', label: 'UPI', icon: 'qr-code' }, { value: 'Card', label: 'Card', icon: 'credit-card' }]} />
          {method === 'Cash' && (
            <>
              <Field label="Cash received" error={received < totals.total ? `${inr(totals.total - received)} is still missing.` : undefined}><Input type="number" min={0} value={cash} placeholder={String(totals.total)} onChange={(e) => setCash(e.target.value)} size="lg" /></Field>
              <div className="flex flex-wrap gap-2">{cashSuggestions(totals.total).map((n) => <Button key={n} size="sm" variant="outline" onClick={() => setCash(String(n))}>{inr(n)}</Button>)}</div>
              {received > totals.total && <p role="status" className="rounded-control bg-success-soft px-3 py-2 font-medium text-success-soft-fg">Give back {inr(received - totals.total)}</p>}
            </>
          )}
          {method === 'UPI' && <div className="grid justify-items-center gap-2 text-center text-sm text-fg-muted"><QrCode value={upiLink(totals.total, nextBill())} label="UPI payment code" className="size-48 rounded-card border border-border" />Ask the customer to scan, then check that the money has arrived.</div>}
          {method === 'Card' && <p className="text-sm text-fg-muted">Enter {inr(totals.total)} on the card machine, then confirm here when it is approved.</p>}
          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <Field label="Customer" optional><Input value={customer.name} onChange={(e) => setCustomer((c) => ({ ...c, name: e.target.value }))} /></Field>
            <Field label="Phone" optional><Input type="tel" value={customer.phone} onChange={(e) => setCustomer((c) => ({ ...c, phone: e.target.value }))} /></Field>
          </div>
        </div>
      </Modal>

      <Modal open={!!done} onClose={() => { setDone(null); search.current?.focus(); }} title="Payment received" footer={<><Button variant="outline" icon="printer" onClick={() => window.print()}>Print bill</Button><Button onClick={() => setDone(null)}>Next customer</Button></>}>
        {done && <div className="rounded-card border border-border"><Receipt sale={done} /></div>}
      </Modal>
    </>
  );
}
