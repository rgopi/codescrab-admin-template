import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Radio } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Table } from '@/components/tables/Table';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { num } from '../../dashboards/kit';
import { shop, stockLevel, useProducts } from '../data';
import { InfoList, ProductImage } from '../shared';

type Kind = 'receive' | 'remove' | 'transfer' | 'count';
interface Movement {
  id: string;
  when: string;
  product: string;
  kind: string;
  qty: number;
  reason: string;
  by: string;
}

const KINDS: { id: Kind; label: string; description: string; icon: string }[] = [
  { id: 'receive', label: 'Receive stock', description: 'A purchase order or a return arrived.', icon: 'package-plus' },
  { id: 'remove', label: 'Remove stock', description: 'Damaged, expired or lost units.', icon: 'package-x' },
  { id: 'transfer', label: 'Transfer', description: 'Move units to another warehouse.', icon: 'truck' },
  { id: 'count', label: 'Stock count', description: 'Set the number you counted.', icon: 'clipboard-check' },
];
const REASONS: Record<Kind, string[]> = {
  receive: ['Purchase order received', 'Customer return restocked', 'Found during audit'],
  remove: ['Damaged', 'Expired', 'Lost or stolen', 'Used as sample'],
  transfer: ['Rebalance stock', 'Festive demand', 'Warehouse closing'],
  count: ['Monthly cycle count', 'Year-end audit'],
};

const SEED: Movement[] = [
  { id: 'm1', when: '16 Dec 2026, 9:40 am', product: 'Wireless earbuds Pro X', kind: 'Removed', qty: -2, reason: 'Damaged', by: 'Gopi Ram' },
  { id: 'm2', when: '15 Dec 2026, 6:15 pm', product: 'Assam tea, 500 g', kind: 'Received', qty: 240, reason: 'Purchase order PO-1182 received', by: 'Neha Verma' },
  { id: 'm3', when: '15 Dec 2026, 11:02 am', product: 'Running shoes Glide', kind: 'Transferred', qty: 30, reason: 'Bhiwandi to Gurugram', by: 'Rakesh Yadav' },
  { id: 'm4', when: '14 Dec 2026, 4:30 pm', product: 'Pressure cooker 5 L', kind: 'Counted', qty: -3, reason: 'Monthly cycle count', by: 'Neha Verma' },
  { id: 'm5', when: '13 Dec 2026, 10:00 am', product: 'Vitamin C face serum', kind: 'Received', qty: 120, reason: 'Customer return restocked', by: 'Gopi Ram' },
];

export default function StockManagementPage() {
  const [params] = useSearchParams();
  const toast = useToast();
  const products = useProducts();
  const [productId, setProductId] = useState(params.get('id') ?? products[0]!.id);
  const [kind, setKind] = useState<Kind>('receive');
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState(REASONS.receive[0]!);
  const [to, setTo] = useState('Gurugram');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [moves, setMoves] = useState<Movement[]>(SEED);
  const product = products.find((p) => p.id === productId) ?? products[0]!;

  const n = Number(qty);
  const delta = kind === 'receive' ? n : kind === 'remove' || kind === 'transfer' ? -n : n - product.stock;
  const after = Math.max(0, product.stock + (Number.isFinite(delta) ? delta : 0));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (qty === '' || !Number.isInteger(n) || n < 0 || (kind !== 'count' && n === 0)) return setError('Enter a whole number of units.');
    if ((kind === 'remove' || kind === 'transfer') && n > product.stock) return setError(`Only ${product.stock} units are in stock.`);
    if (kind === 'transfer' && to === product.warehouse) return setError('Choose a different warehouse.');
    shop.adjustStock(product.id, kind === 'transfer' ? 0 : delta);
    setMoves((m) => [
      {
        id: `m${Date.now()}`,
        when: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }),
        product: product.name,
        kind: { receive: 'Received', remove: 'Removed', transfer: 'Transferred', count: 'Counted' }[kind],
        qty: kind === 'transfer' ? n : delta,
        reason: kind === 'transfer' ? `${product.warehouse} to ${to}` : note ? `${reason}: ${note}` : reason,
        by: 'Gopi Ram',
      },
      ...m,
    ]);
    toast.success('Stock updated', kind === 'transfer' ? `${n} units moving to ${to}.` : `${product.name} now has ${after} units.`);
    setQty('');
    setNote('');
  };

  return (
    <>
      <PageHeader title="Stock management" description="Receive, remove, transfer and count stock. Every change is logged." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products', to: '/ecommerce/products/list' }, { label: 'Stock' }]} />
      <div className="grid gap-6 xl:grid-cols-[1fr_22rem]">
        <Card title="New stock adjustment">
          <form noValidate onSubmit={submit} className="grid gap-5">
            <Field label="Product">
              <Select value={productId} onChange={(e) => setProductId(e.target.value)}>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </option>
                ))}
              </Select>
            </Field>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-fg">Type</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {KINDS.map((k) => (
                  <label
                    key={k.id}
                    className={cn('flex cursor-pointer gap-3 rounded-card border p-3', kind === k.id ? 'border-primary bg-primary-soft/40' : 'border-border hover:bg-surface-muted')}
                  >
                    <Radio
                      name="kind"
                      checked={kind === k.id}
                      onChange={() => {
                        setKind(k.id);
                        setReason(REASONS[k.id][0]!);
                        setError('');
                      }}
                      aria-label={k.label}
                    />
                    <Icon name={k.icon} size={20} className="mt-0.5 text-primary" />
                    <span>
                      <span className="block text-sm font-medium text-fg">{k.label}</span>
                      <span className="block text-xs text-fg-muted">{k.description}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={kind === 'count' ? 'Units counted' : 'Units'} required error={error}>
                <Input
                  type="number"
                  min={0}
                  value={qty}
                  invalid={!!error}
                  onChange={(e) => {
                    setQty(e.target.value);
                    setError('');
                  }}
                />
              </Field>
              {kind === 'transfer' ? (
                <Field label="To warehouse">
                  <Select value={to} onChange={(e) => setTo(e.target.value)}>
                    {['Bhiwandi', 'Gurugram', 'Hosur'].map((w) => (
                      <option key={w}>{w}</option>
                    ))}
                  </Select>
                </Field>
              ) : (
                <Field label="Reason">
                  <Select value={reason} onChange={(e) => setReason(e.target.value)}>
                    {REASONS[kind].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </Select>
                </Field>
              )}
            </div>
            <Field label="Note" optional>
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Purchase order number, supplier or details" />
            </Field>
            <div className="flex justify-end">
              <Button type="submit" icon="check">
                Save adjustment
              </Button>
            </div>
          </form>
        </Card>
        <Card title="Selected product">
          <div className="mb-4 flex items-center gap-3">
            <ProductImage product={product} size="md" />
            <div>
              <p className="font-medium text-fg">{product.name}</p>
              <Badge tone={stockLevel(product).tone} size="sm">
                {stockLevel(product).label}
              </Badge>
            </div>
          </div>
          <InfoList
            items={[
              ['Warehouse', product.warehouse],
              ['On hand now', num(product.stock)],
              ['Reorder level', num(product.reorder)],
              ['After this change', <span key="a" className={cn('tabular-nums', after <= product.reorder && 'text-warning-soft-fg')}>{kind === 'transfer' ? `${num(Math.max(0, product.stock - (n || 0)))} here` : num(after)}</span>],
            ]}
          />
        </Card>
      </div>
      <Card title="Stock movements" subtitle="Latest first" flush className="mt-6">
        <Table
          rowKey={(m) => m.id}
          rows={moves}
          stackOnMobile
          columns={[
            { key: 'when', header: 'When', cell: (m) => m.when },
            { key: 'product', header: 'Product', cell: (m) => <span className="font-medium text-fg">{m.product}</span> },
            { key: 'kind', header: 'Type', cell: (m) => <Badge tone={m.kind === 'Received' ? 'success' : m.kind === 'Removed' ? 'danger' : m.kind === 'Transferred' ? 'info' : 'secondary'}>{m.kind}</Badge> },
            { key: 'qty', header: 'Units', align: 'end', cell: (m) => <span className={cn('font-medium tabular-nums', m.qty > 0 ? 'text-success-soft-fg' : m.qty < 0 && 'text-danger-soft-fg')}>{m.qty > 0 && m.kind !== 'Transferred' ? '+' : ''}{m.qty}</span> },
            { key: 'reason', header: 'Reason', cell: (m) => m.reason, hideBelow: 'md' },
            { key: 'by', header: 'By', cell: (m) => m.by, hideBelow: 'lg' },
          ]}
        />
      </Card>
    </>
  );
}
