import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { DataTable } from '@/plugins/datatable/DataTable';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { formatDate } from '@/utilities/format';
import { useStore } from '@/utilities/store';
import { inr } from '../dashboards/kit';
import { AD_STATUSES, AD_TONE, adEnquiries, adImage, ads, CATEGORIES, CONDITIONS, createAd, patchAd, PLACES, publishAd, removeAd, statusOf, type Ad, type AdInput, type AdStatus } from './data';
import { AdView } from './kit';

export default function ManageAdsPage() {
  const all = useStore(ads);
  const enquiries = useStore(adEnquiries);
  const dialogs = useDialogs();
  const toast = useToast();
  const [status, setStatus] = useState<AdStatus | 'All'>('All');
  const [edit, setEdit] = useState<Ad | 'new' | null>(null);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const preview = all.find((a) => a.id === previewId);
  const count = (s: AdStatus) => all.filter((a) => statusOf(a) === s).length;

  const approve = (a: Ad) => { publishAd(a.id); toast.success('Ad published', a.title); };
  const reject = async (a: Ad) => {
    const reason = await dialogs.prompt({ title: `Reject "${a.title}"?`, label: 'Reason for the seller', confirmLabel: 'Reject', validate: (v) => (v.trim() ? undefined : 'Give a reason.') });
    if (reason) { patchAd(a.id, { state: 'Rejected', reason: reason.trim() }); toast.info('Ad rejected', a.title); }
  };
  const actions = (a: Ad): MenuEntry[] => {
    const s = statusOf(a);
    return [
      { id: 'preview', label: 'Preview', icon: 'eye', onSelect: () => setPreviewId(a.id) },
      { id: 'edit', label: 'Edit', icon: 'pencil', onSelect: () => setEdit(a) },
      ...(s === 'Pending' || s === 'Rejected' ? [{ id: 'approve', label: 'Approve and publish', icon: 'check', onSelect: () => approve(a) }] : []),
      ...(s === 'Pending' ? [{ id: 'reject', label: 'Reject', icon: 'close', onSelect: () => void reject(a) }] : []),
      ...(s === 'Active' ? [{ id: 'off', label: 'Unpublish', icon: 'eye-off', onSelect: () => { patchAd(a.id, { state: 'Unpublished' }); toast.info('Ad is no longer public', a.title); } }] : []),
      ...(s === 'Unpublished' ? [{ id: 'on', label: 'Publish', icon: 'eye', onSelect: () => approve(a) }] : []),
      ...(s === 'Active' || s === 'Expired' ? [{ id: 'renew', label: 'Renew for 30 days', icon: 'refresh', onSelect: () => { publishAd(a.id); toast.success('Ad renewed', a.title); } }] : []),
      { type: 'divider', id: 'line' },
      { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: async () => { if (await dialogs.confirm({ title: `Delete "${a.title}"?`, message: 'The ad and its enquiries are removed. This cannot be undone.', confirmLabel: 'Delete' })) removeAd(a.id); } },
    ];
  };
  return (
    <>
      <PageHeader title="Classified ads" description="Check new ads, publish them and keep the list tidy. Sample ads, kept in this browser." actions={<><Link to="/classifieds" className={buttonClass({ variant: 'outline' })}>Open public site</Link><Button icon="plus" onClick={() => setEdit('new')}>New ad</Button></>} />
      <FilterPills label="Status" className="mb-5" value={status} onChange={setStatus} options={[{ value: 'All', label: 'Total', count: all.length }, ...AD_STATUSES.map((s) => ({ value: s, label: s, count: count(s) }))]} />
      <Card flush>
        <DataTable
          data={all.filter((a) => status === 'All' || statusOf(a) === status)}
          rowKey={(a) => a.id}
          exportFileName="ads"
          emptyMessage="No ads with this status."
          columns={[
            { key: 'title', header: 'Ad', sortable: true, cell: (a) => <button type="button" onClick={() => setPreviewId(a.id)} className="flex min-w-52 items-center gap-3 text-start"><img src={adImage(a).src} alt="" className="h-11 w-14 rounded-control object-cover" /><span className="font-medium text-fg hover:underline">{a.title}</span></button> },
            { key: 'category', header: 'Category', sortable: true, filter: 'select' },
            { key: 'price', header: 'Price', sortable: true, align: 'end', filter: 'range', cell: (a) => inr(a.price) },
            { key: 'status', header: 'Status', sortable: true, accessor: (a) => statusOf(a), cell: (a) => <Badge tone={AD_TONE[statusOf(a)]} dot>{statusOf(a)}</Badge> },
            { key: 'place', header: 'Place', sortable: true, filter: 'select' },
            { key: 'views', header: 'Views', sortable: true, align: 'end' },
            { key: 'enquiries', header: 'Enquiries', sortable: true, align: 'end', accessor: (a) => enquiries.filter((e) => e.adId === a.id).length },
            { key: 'expires', header: 'Last day', sortable: true, cell: (a) => formatDate(new Date(a.expires)) },
            { key: 'actions', header: 'Actions', align: 'end', exportable: false, hideable: false, accessor: () => '', cell: (a) => <Dropdown placement="bottom-end" trigger={(p) => <Button {...p} size="sm" variant="ghost" tone="secondary" icon="dots-horizontal" iconOnly aria-label={`Actions for ${a.title}`} />} items={actions(a)} /> },
          ]}
        />
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit === 'new' ? 'New ad' : 'Edit ad'} size="lg">{edit && <AdForm key={edit === 'new' ? 'new' : edit.id} ad={edit === 'new' ? undefined : edit} onDone={(id) => { setEdit(null); setPreviewId(id); }} />}</Modal>
      <Modal open={!!preview} onClose={() => setPreviewId(null)} title="Preview" size="lg" footer={preview && statusOf(preview) === 'Pending' ? <><Button variant="outline" tone="danger" onClick={() => void reject(preview)}>Reject</Button><Button onClick={() => approve(preview)}>Approve and publish</Button></> : undefined}>
        {preview && (
          <div className="grid gap-5">
            {preview.reason && <Alert tone="danger" title="Rejected">{preview.reason}</Alert>}
            {statusOf(preview) === 'Pending' && <Alert tone="warning">This ad waits for approval and is not public yet.</Alert>}
            <AdView ad={preview} />
            {enquiries.some((e) => e.adId === preview.id) && <section><h3 className="mb-2 font-semibold text-fg">Enquiries</h3><ul className="grid gap-2">{enquiries.filter((e) => e.adId === preview.id).map((e) => <li key={e.id} className="rounded-control bg-surface-muted p-3 text-sm"><b>{e.name}</b>, {e.email}<p className="text-fg-muted">{e.message}</p></li>)}</ul></section>}
          </div>
        )}
      </Modal>
    </>
  );
}

function AdForm({ ad, onDone }: { ad?: Ad; onDone: (id: string) => void }) {
  const form = useForm(
    { title: ad?.title ?? '', category: ad?.category ?? 'Vehicles', price: ad ? String(ad.price) : '', condition: ad?.condition ?? 'Used', place: ad?.place ?? PLACES[0], description: ad?.description ?? '', image: ad?.image ?? SAMPLE_IMAGES[0]!.id },
    { title: [rules.required('Enter a title.'), rules.custom((v) => String(v).trim().length >= 8, 'Use at least 8 characters.')], price: [rules.required('Enter a price.'), rules.custom((v) => Number(v) > 0, 'Enter a price above zero.')], description: [rules.required('Describe what you sell.'), rules.custom((v) => String(v).trim().length >= 20, 'Use at least 20 characters.')] },
  );
  return (
    <form noValidate className="grid gap-4" onSubmit={form.handleSubmit((v) => {
      const value: AdInput = { ...v, title: v.title.trim(), description: v.description.trim(), price: Number(v.price), category: v.category as AdInput['category'], condition: v.condition as AdInput['condition'] };
      if (ad) patchAd(ad.id, value);
      onDone(ad ? ad.id : createAd(value));
    })}>
      <Field label="Title" required error={form.error('title')}><Input {...form.bind('title')} maxLength={80} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Category"><Select {...form.bind('category')}>{CATEGORIES.map((c) => <option key={c.id}>{c.id}</option>)}</Select></Field>
        <Field label="Price in rupees" required error={form.error('price')}><Input {...form.bind('price')} type="number" min="0" inputMode="numeric" /></Field>
        <Field label="Condition"><Select {...form.bind('condition')}>{CONDITIONS.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Place"><Select {...form.bind('place')}>{PLACES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
      </div>
      <Field label="Description" required error={form.error('description')}><Textarea {...form.bind('description')} rows={4} maxLength={800} /></Field>
      <div role="group" aria-label="Picture"><p className="mb-1.5 text-sm font-medium text-fg">Picture</p><div className="flex flex-wrap gap-2">{SAMPLE_IMAGES.map((i) => <button key={i.id} type="button" aria-label={i.title} aria-pressed={form.values.image === i.id} onClick={() => form.setValue('image', i.id)} className={cn('h-14 w-20 overflow-hidden rounded-control ring-2 ring-offset-2 ring-offset-surface', form.values.image === i.id ? 'ring-primary' : 'ring-transparent')}><img src={i.src} alt="" className="size-full object-cover" /></button>)}</div></div>
      <Button type="submit" className="justify-self-end">{ad ? 'Save changes' : 'Send for approval'}</Button>
    </form>
  );
}
