import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { Logo } from '@/components/navigation/Logo';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { inr, inrShort, num } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { SELLER } from '../ecommerce/sales/InvoicesPage';
import { biz, CLIENTS, day, DOC_STATUS, DOC_TONE, docTotals, fmt, SUPPLIERS, useDocs, type BillingDoc, type DocKind, type DocLine } from './data';

const META: Record<DocKind, { title: string; noun: string; heading: string; description: string; party: string; parties: string[]; due: string }> = {
  invoice: { title: 'Invoices', noun: 'invoice', heading: 'Tax invoice', description: 'Bills for clients, with GST, payment status and reminders.', party: 'Client', parties: CLIENTS, due: 'Due' },
  quotation: { title: 'Quotations', noun: 'quotation', heading: 'Quotation', description: 'Price quotes for clients. Accepted quotes turn into invoices in one click.', party: 'Client', parties: CLIENTS, due: 'Valid until' },
  po: { title: 'Purchase orders', noun: 'purchase order', heading: 'Purchase order', description: 'Orders you place with suppliers, from draft to goods received.', party: 'Supplier', parties: SUPPLIERS, due: 'Deliver by' },
};
const GST_RATES = [0, 5, 12, 18, 28];

/** Printable layout shared by invoices, quotations and purchase orders. */
export function BillingDocument({ doc }: { doc: BillingDoc }) {
  const m = META[doc.kind];
  const t = docTotals(doc);
  return (
    <article className="print-area text-sm text-fg" aria-label={`${m.heading} ${doc.number}`}>
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div>
          <Logo />
          <p className="mt-3 font-semibold">{SELLER.name}</p>
          <p className="max-w-xs text-fg-muted">{SELLER.address}</p>
          <p className="text-fg-muted">GSTIN {SELLER.gstin}</p>
        </div>
        <div className="text-end">
          <p className="text-xl font-bold uppercase tracking-wide">{m.heading}</p>
          <p className="mt-1 text-fg-muted">{doc.number}</p>
          <p className="text-fg-muted">Date {doc.date}</p>
          <p className="text-fg-muted">
            {m.due} {fmt(day(doc.dueIn))}
          </p>
        </div>
      </header>
      <div className="grid gap-4 border-b border-border py-5 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-fg-muted">{doc.kind === 'po' ? 'Supplier' : 'Bill to'}</p>
          <p className="mt-1 font-medium">{doc.party}</p>
          <p className="text-fg-muted">{doc.interState ? 'Outside Karnataka (IGST)' : 'Karnataka (CGST + SGST)'}</p>
        </div>
        <div className="sm:text-end">
          <p className="text-xs font-semibold uppercase text-fg-muted">Status</p>
          <p className="mt-1 font-medium">{doc.status}</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-start">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-fg-muted">
              <th className="py-2 text-start font-semibold">Item</th>
              <th className="py-2 text-end font-semibold">Qty</th>
              <th className="py-2 text-end font-semibold">Rate</th>
              <th className="py-2 text-end font-semibold">GST</th>
              <th className="py-2 text-end font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {doc.lines.map((l) => (
              <tr key={l.id} className="border-b border-border">
                <td className="py-2">{l.item}</td>
                <td className="py-2 text-end tabular-nums">{l.qty}</td>
                <td className="py-2 text-end tabular-nums">{inr(l.rate)}</td>
                <td className="py-2 text-end tabular-nums">{l.gst}%</td>
                <td className="py-2 text-end tabular-nums">{inr(l.qty * l.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="ms-auto mt-4 max-w-xs space-y-1">
        <div className="flex justify-between"><dt className="text-fg-muted">Subtotal</dt><dd className="tabular-nums">{inr(t.sub, 2)}</dd></div>
        {doc.interState ? (
          <div className="flex justify-between"><dt className="text-fg-muted">IGST</dt><dd className="tabular-nums">{inr(t.igst, 2)}</dd></div>
        ) : (
          <>
            <div className="flex justify-between"><dt className="text-fg-muted">CGST</dt><dd className="tabular-nums">{inr(t.cgst, 2)}</dd></div>
            <div className="flex justify-between"><dt className="text-fg-muted">SGST</dt><dd className="tabular-nums">{inr(t.sgst, 2)}</dd></div>
          </>
        )}
        <div className="flex justify-between border-t border-border pt-2 text-base font-semibold"><dt>Total</dt><dd className="tabular-nums">{inr(t.total)}</dd></div>
      </dl>
      {doc.notes && <p className="mt-6 border-t border-border pt-4 text-fg-muted">{doc.notes}</p>}
      <p className="mt-4 text-xs text-fg-subtle">
        {SELLER.email} · {SELLER.phone} · {SELLER.website}
      </p>
    </article>
  );
}

export function BillingDocsPage({ kind }: { kind: DocKind }) {
  const m = META[kind];
  const docs = useDocs();
  const toast = useToast();
  const dialogs = useDialogs();
  const mine = useMemo(() => docs.filter((d) => d.kind === kind), [docs, kind]);
  const [view, setView] = useState('all');
  const [edit, setEdit] = useState<BillingDoc | null>(null);
  const [show, setShow] = useState<BillingDoc | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const rows = view === 'all' ? mine : mine.filter((d) => d.status === view);
  const sum = (l: BillingDoc[]) => l.reduce((a, d) => a + docTotals(d).total, 0);

  const setStatus = (d: BillingDoc, status: string) => {
    biz.saveDoc({ ...d, status });
    toast.success(`${d.number} marked ${status.toLowerCase()}`);
  };
  const convert = (q: BillingDoc) => {
    const inv: BillingDoc = { ...q, id: biz.newId('invoice'), kind: 'invoice', number: biz.nextNumber('invoice'), date: fmt(day(0)), dueIn: 30, status: 'Draft', notes: 'Payment by bank transfer or UPI within 30 days. Thank you for your business.' };
    biz.saveDoc(inv);
    biz.saveDoc({ ...q, status: 'Accepted' });
    toast.success('Invoice created', `${inv.number} is in Invoices as a draft.`);
  };
  const open = (d?: BillingDoc) => {
    setErrors({});
    setEdit(d ? structuredClone(d) : { id: '', kind, number: biz.nextNumber(kind), party: m.parties[0]!, date: fmt(day(0)), dueIn: kind === 'quotation' ? 15 : 30, status: 'Draft', lines: [{ id: 'l0', item: '', qty: 1, rate: 0, gst: 18 }], notes: '', interState: false });
  };
  const setLine = (i: number, p: Partial<DocLine>) => edit && setEdit({ ...edit, lines: edit.lines.map((l, k) => (k === i ? { ...l, ...p } : l)) });
  const save = (status?: string) => {
    if (!edit) return;
    const e: Record<string, string> = {};
    edit.lines.forEach((l, i) => {
      if (!l.item.trim()) e[`item${i}`] = 'Describe the item.';
      if (!(l.qty > 0)) e[`qty${i}`] = 'Above 0';
      if (!(l.rate > 0)) e[`rate${i}`] = 'Above 0';
    });
    if (!(edit.dueIn >= 0)) e.due = 'Cannot be in the past.';
    setErrors(e);
    if (Object.keys(e).length) return toast.error('Check the highlighted fields');
    const d = { ...edit, id: edit.id || biz.newId(kind), status: status ?? edit.status };
    biz.saveDoc(d);
    setEdit(null);
    toast.success(status === 'Sent' ? `${m.noun[0]!.toUpperCase() + m.noun.slice(1)} sent` : 'Saved', `${d.number} · ${inr(docTotals(d).total)}`);
  };

  const actions = (d: BillingDoc): MenuEntry[] => [
    { id: 'view', label: 'View and print', icon: 'eye', onSelect: () => setShow(d) },
    { id: 'edit', label: 'Edit', icon: 'edit', disabled: !['Draft', 'Sent'].includes(d.status), onSelect: () => open(d) },
    ...(kind === 'invoice' && ['Sent', 'Overdue', 'Partly paid'].includes(d.status) ? [{ id: 'paid', label: 'Record full payment', icon: 'check', onSelect: () => setStatus(d, 'Paid') }, { id: 'remind', label: 'Send reminder', icon: 'bell', onSelect: () => toast.success('Reminder sent', d.party) }] : []),
    ...(kind === 'quotation' && ['Sent', 'Accepted'].includes(d.status) ? [{ id: 'conv', label: 'Convert to invoice', icon: 'file-text', onSelect: () => convert(d) }] : []),
    ...(kind === 'po' && d.status === 'Sent' ? [{ id: 'conf', label: 'Mark confirmed', icon: 'check', onSelect: () => setStatus(d, 'Confirmed') }] : []),
    ...(kind === 'po' && d.status === 'Confirmed' ? [{ id: 'recv', label: 'Mark goods received', icon: 'package', onSelect: () => setStatus(d, 'Received') }] : []),
    { id: 'dup', label: 'Duplicate', icon: 'copy', onSelect: () => { biz.saveDoc({ ...structuredClone(d), id: biz.newId(kind), number: biz.nextNumber(kind), date: fmt(day(0)), status: 'Draft' }); toast.success('Duplicated as a draft'); } },
    { type: 'divider', id: 'dv' },
    {
      id: 'del',
      label: 'Delete',
      icon: 'trash',
      danger: true,
      disabled: d.status !== 'Draft',
      onSelect: async () => {
        if (await dialogs.confirm({ title: `Delete ${d.number}?`, message: 'Only drafts can be deleted. Cancel a sent document instead.', confirmLabel: 'Delete' })) biz.removeDocs([d.id]);
      },
    },
  ];

  const columns: DataColumn<BillingDoc>[] = [
    { key: 'number', header: 'Number', sortable: true, cell: (d) => <button type="button" onClick={(e) => { e.stopPropagation(); setShow(d); }} className="whitespace-nowrap font-medium text-link hover:underline">{d.number}</button> },
    { key: 'party', header: m.party, sortable: true, filter: 'select' },
    { key: 'date', header: 'Date', sortable: true, accessor: (d) => -d.dueIn },
    { key: 'due', header: m.due, accessor: (d) => d.dueIn, sortable: true, cell: (d) => <span className={cn('whitespace-nowrap', d.dueIn < 0 && !['Paid', 'Received', 'Cancelled', 'Accepted', 'Declined', 'Expired'].includes(d.status) && 'text-danger-soft-fg')}>{fmt(day(d.dueIn))}</span> },
    { key: 'items', header: 'Items', align: 'end', accessor: (d) => d.lines.length, defaultHidden: true },
    { key: 'total', header: 'Total', align: 'end', sortable: true, accessor: (d) => docTotals(d).total, cell: (d) => <span className="tabular-nums">{inr(docTotals(d).total)}</span> },
    { key: 'status', header: 'Status', filter: 'select', cell: (d) => <Badge tone={DOC_TONE[d.status] ?? 'secondary'}>{d.status}</Badge> },
    {
      key: 'act',
      header: 'Actions',
      align: 'end',
      hideable: false,
      exportable: false,
      cell: (d) => (
        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex">
          <Dropdown placement="bottom-end" items={actions(d)} trigger={(t) => <button type="button" {...t} aria-label={`Actions for ${d.number}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg"><Icon name="dots-vertical" size={16} /></button>} />
        </span>
      ),
    },
  ];

  const stats =
    kind === 'invoice'
      ? [
          { label: 'Outstanding', value: inrShort(sum(mine.filter((d) => ['Sent', 'Overdue', 'Partly paid'].includes(d.status)))), icon: 'clock', tone: 'warning' as const },
          { label: 'Overdue', value: inrShort(sum(mine.filter((d) => d.status === 'Overdue'))), icon: 'alert-triangle', tone: 'danger' as const },
          { label: 'Paid', value: inrShort(sum(mine.filter((d) => d.status === 'Paid'))), icon: 'check-circle', tone: 'success' as const },
          { label: 'Drafts', value: num(mine.filter((d) => d.status === 'Draft').length), icon: 'edit', tone: 'info' as const },
        ]
      : kind === 'quotation'
        ? [
            { label: 'Open quotes', value: inrShort(sum(mine.filter((d) => d.status === 'Sent'))), icon: 'send', tone: 'info' as const },
            { label: 'Accepted', value: num(mine.filter((d) => d.status === 'Accepted').length), icon: 'check-circle', tone: 'success' as const },
            { label: 'Win rate', value: `${Math.round((mine.filter((d) => d.status === 'Accepted').length / Math.max(1, mine.filter((d) => ['Accepted', 'Declined', 'Expired'].includes(d.status)).length)) * 100)}%`, icon: 'trending-up', tone: 'primary' as const },
            { label: 'Expired', value: num(mine.filter((d) => d.status === 'Expired').length), icon: 'clock', tone: 'warning' as const },
          ]
        : [
            { label: 'Open orders', value: inrShort(sum(mine.filter((d) => ['Sent', 'Confirmed'].includes(d.status)))), icon: 'shopping-cart', tone: 'info' as const },
            { label: 'Awaiting confirmation', value: num(mine.filter((d) => d.status === 'Sent').length), icon: 'clock', tone: 'warning' as const },
            { label: 'Received', value: num(mine.filter((d) => d.status === 'Received').length), icon: 'package', tone: 'success' as const },
            { label: 'Drafts', value: num(mine.filter((d) => d.status === 'Draft').length), icon: 'edit', tone: 'secondary' as const },
          ];

  const t = edit ? docTotals(edit) : null;
  return (
    <>
      <PageHeader title={m.title} description={m.description} breadcrumbs={[{ label: 'Business' }, { label: m.title }]} actions={<Button icon="plus" onClick={() => open()}>New {m.noun}</Button>} />
      <div className={statGrid}>
        {stats.map((s) => (
          <StatCard key={s.label} label={s.label} value={s.value} icon={s.icon} tone={s.tone === 'secondary' ? undefined : s.tone} />
        ))}
      </div>
      <div className="mb-4 overflow-x-auto">
        <SegmentedControl label="Status" value={view} onChange={setView} options={[{ value: 'all', label: `All (${mine.length})` }, ...DOC_STATUS[kind].map((s) => ({ value: s, label: `${s} (${mine.filter((d) => d.status === s).length})` }))]} />
      </div>
      <DataTable data={rows} columns={columns} rowKey={(d) => d.id} searchable defaultPageSize={10} exportFileName={m.title.toLowerCase().replace(/ /g, '-')} onRowClick={(d) => setShow(d)} />

      <Modal
        open={!!show}
        onClose={() => setShow(null)}
        size="xl"
        title={show?.number}
        footer={
          <>
            {show?.status === 'Draft' && (
              <Button variant="outline" tone="secondary" icon="send" onClick={() => { setStatus(show, 'Sent'); setShow(null); }}>
                Mark as sent
              </Button>
            )}
            <Button variant="outline" tone="secondary" icon="mail" onClick={() => toast.success(`${m.noun[0]!.toUpperCase() + m.noun.slice(1)} emailed`, show?.party)}>
              Email
            </Button>
            <Button icon="printer" onClick={() => window.print()}>
              Print or save as PDF
            </Button>
          </>
        }
      >
        {show && <BillingDocument doc={docs.find((d) => d.id === show.id) ?? show} />}
      </Modal>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        size="xl"
        title={edit?.id ? `Edit ${edit.number}` : `New ${m.noun}`}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button variant="outline" tone="secondary" onClick={() => save()}>Save draft</Button>
            <Button icon="send" onClick={() => save('Sent')}>Save and send</Button>
          </>
        }
      >
        {edit && t && (
          <div className="grid gap-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={m.party}>
                <Select value={edit.party} onChange={(e) => setEdit({ ...edit, party: e.target.value })}>
                  {m.parties.map((p) => <option key={p}>{p}</option>)}
                </Select>
              </Field>
              <Field label="Number">
                <Input value={edit.number} readOnly />
              </Field>
              <Field label={`${m.due} in (days)`} error={errors.due} hint={fmt(day(edit.dueIn))}>
                <Input type="number" min={0} value={edit.dueIn} invalid={!!errors.due} onChange={(e) => setEdit({ ...edit, dueIn: Number(e.target.value) })} />
              </Field>
            </div>
            <Switch checked={edit.interState} onChange={(interState) => setEdit({ ...edit, interState })} label="Inter-state supply" description="Charges IGST instead of CGST and SGST." />
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-fg">Items</legend>
              <div className="space-y-3">
                {edit.lines.map((l, i) => (
                  <div key={l.id} className="grid grid-cols-2 items-start gap-2 rounded-control border border-border p-3 sm:grid-cols-[minmax(0,1fr)_5rem_8rem_6rem_7rem_auto] sm:border-0 sm:p-0">
                    <Field label="Item" error={errors[`item${i}`]} className="col-span-2 sm:col-span-1">
                      <Input value={l.item} invalid={!!errors[`item${i}`]} onChange={(e) => setLine(i, { item: e.target.value })} placeholder="Item or service" />
                    </Field>
                    <Field label="Qty" error={errors[`qty${i}`]}>
                      <Input type="number" min={1} value={l.qty} invalid={!!errors[`qty${i}`]} onChange={(e) => setLine(i, { qty: Number(e.target.value) })} />
                    </Field>
                    <Field label="Rate (₹)" error={errors[`rate${i}`]}>
                      <Input type="number" min={0} value={l.rate || ''} invalid={!!errors[`rate${i}`]} onChange={(e) => setLine(i, { rate: Number(e.target.value) })} />
                    </Field>
                    <Field label="GST">
                      <Select value={l.gst} onChange={(e) => setLine(i, { gst: Number(e.target.value) })}>
                        {GST_RATES.map((g) => <option key={g} value={g}>{g}%</option>)}
                      </Select>
                    </Field>
                    <p className={cn('self-center text-end text-sm font-medium tabular-nums text-fg', 'sm:mt-6')}>{inr(l.qty * l.rate)}</p>
                    <Button size="sm" variant="ghost" tone="danger" icon="trash" aria-label={`Remove item ${i + 1}`} disabled={edit.lines.length === 1} className={cn('justify-self-end', 'sm:mt-6')} onClick={() => setEdit({ ...edit, lines: edit.lines.filter((_, k) => k !== i) })} />
                  </div>
                ))}
              </div>
              <Button size="sm" variant="outline" tone="secondary" icon="plus" className="mt-3" onClick={() => setEdit({ ...edit, lines: [...edit.lines, { id: `l${Date.now()}`, item: '', qty: 1, rate: 0, gst: 18 }] })}>
                Add item
              </Button>
            </fieldset>
            <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_16rem]">
              <Field label="Notes" optional>
                <Textarea rows={3} value={edit.notes} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} />
              </Field>
              <dl className="space-y-1 self-end rounded-control bg-surface-muted p-3 text-sm">
                <div className="flex justify-between"><dt className="text-fg-muted">Subtotal</dt><dd className="tabular-nums">{inr(t.sub, 2)}</dd></div>
                <div className="flex justify-between"><dt className="text-fg-muted">{edit.interState ? 'IGST' : 'CGST + SGST'}</dt><dd className="tabular-nums">{inr(t.tax, 2)}</dd></div>
                <div className="flex justify-between border-t border-border pt-1 font-semibold"><dt>Total</dt><dd className="tabular-nums">{inr(t.total)}</dd></div>
              </dl>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
