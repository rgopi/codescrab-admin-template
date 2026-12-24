import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { useStore } from '@/utilities/store';
import { inr, num } from '../dashboards/kit';
import { statGrid, ToneBadge } from '../ecommerce/shared';
import { BookingForm } from './BookingForm';
import { bookings, businessById, serviceOf, STATUS_TONE, when, type Booking, type BookingStatus } from './data';

export default function BookingListPage() {
  const all = useStore(bookings);
  const toast = useToast();
  const dialogs = useDialogs();
  const [edit, setEdit] = useState<Booking | null>(null);
  const columns = useMemo<DataColumn<Booking>[]>(
    () => [
      { key: 'number', header: 'Booking', sortable: true, cell: (b) => <span className="font-medium text-fg">{b.number}</span> },
      { key: 'customer', header: 'Customer', sortable: true, cell: (b) => <span><span className="block text-fg">{b.customer}</span><span className="block text-xs text-fg-muted">{b.phone}</span></span> },
      { key: 'business', header: 'Business', filter: 'select', accessor: (b) => businessById(b.business).name },
      { key: 'service', header: 'Service', accessor: (b) => serviceOf(b).name },
      { key: 'with', header: 'Room or person', accessor: (b) => businessById(b.business).resources.find((r) => r.id === b.resourceId)?.name },
      { key: 'start', header: 'When', sortable: true, cell: when },
      { key: 'source', header: 'Source', filter: 'select' },
      { key: 'price', header: 'Price', align: 'end', sortable: true, cell: (b) => inr(b.price) },
      { key: 'status', header: 'Status', filter: 'select', cell: (b) => <ToneBadge value={b.status} tones={STATUS_TONE} /> },
    ],
    [],
  );
  const setStatus = (list: Booking[], status: BookingStatus, clear: () => void) => {
    const ids = new Set(list.map((b) => b.id));
    bookings.set((x) => x.map((b) => (ids.has(b.id) && b.status !== 'Cancelled' ? { ...b, status } : b)));
    clear();
    toast.success(`${list.length} ${list.length === 1 ? 'booking' : 'bookings'} updated`);
  };
  const count = (s: BookingStatus) => num(all.filter((b) => b.status === s).length);
  return (
    <>
      <PageHeader title="Booking list" description="Every booking from the front desk and the public page." actions={<Link to="/bookings/calendar" className={buttonClass({ variant: 'outline' })}>Open the calendar</Link>} />
      <div className={statGrid}>
        <StatCard label="All bookings" value={num(all.length)} icon="calendar" />
        <StatCard label="Waiting for an answer" value={count('Waiting')} icon="calendar-clock" tone="warning" />
        <StatCard label="Confirmed" value={count('Confirmed')} icon="check" tone="success" />
        <StatCard label="Made online" value={num(all.filter((b) => b.source === 'Online').length)} icon="globe" tone="info" />
      </div>
      <DataTable
        data={all}
        columns={columns}
        rowKey={(b) => b.id}
        searchable
        selectable
        exportFileName="bookings"
        onRowClick={setEdit}
        bulkActions={(sel, clear) => (
          <>
            <Button size="sm" variant="outline" icon="check" onClick={() => setStatus(sel, 'Confirmed', clear)}>Confirm</Button>
            <Button size="sm" variant="outline" tone="danger" onClick={async () => { if (await dialogs.confirm({ title: 'Cancel these bookings?', message: 'Their time becomes free for others.', confirmLabel: 'Cancel bookings', cancelLabel: 'Keep them' })) setStatus(sel, 'Cancelled', clear); }}>Cancel</Button>
          </>
        )}
      />
      {edit && <BookingForm key={edit.id} booking={edit} onClose={() => setEdit(null)} />}
    </>
  );
}
