import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/data/Display';
import { Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import type { DataColumn } from '@/plugins/datatable/DataTable';
import { useStore } from '@/utilities/store';
import { day, fmt, isoDate, PHONE } from '../business/data';
import { inr, inrShort, num } from '../dashboards/kit';
import { EntityManager, ToneBadge } from '../ecommerce/shared';
import { convertLead, deals, LEAD_STATUS, LEAD_TONE, leads, REPS, SOURCES, type Lead } from './data';

const COLUMNS: DataColumn<Lead>[] = [
  {
    key: 'name', header: 'Lead', sortable: true,
    cell: (l) => (
      <span className="flex items-center gap-3">
        <Avatar name={l.name} size="sm" />
        <span className="min-w-0"><span className="block font-medium text-fg">{l.name}</span><span className="block text-xs text-fg-muted">{l.company}</span></span>
      </span>
    ),
  },
  { key: 'status', header: 'Status', sortable: true, filter: 'select', cell: (l) => <ToneBadge value={l.status} tones={LEAD_TONE} /> },
  { key: 'score', header: 'Score', sortable: true, filter: 'range', cell: (l) => <span className="flex w-28 items-center gap-2"><Progress value={l.score} size="xs" tone={l.score > 69 ? 'success' : l.score > 39 ? 'warning' : 'secondary'} label={`Score of ${l.name}`} hideLabel className="flex-1" /><span className="w-6 text-end text-xs tabular-nums">{l.score}</span></span> },
  { key: 'source', header: 'Source', sortable: true, filter: 'select' },
  { key: 'owner', header: 'Owner', sortable: true, filter: 'select' },
  { key: 'value', header: 'Worth', sortable: true, align: 'end', cell: (l) => inr(l.value) },
  { key: 'added', header: 'Added', sortable: true, cell: (l) => fmt(new Date(`${l.added}T00:00:00`)) },
];

export default function LeadsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const open = useStore(deals);
  const actions = useMemo(
    () => (l: Lead) => [
      { type: 'divider' as const, id: 'crm' },
      {
        id: 'convert', label: 'Turn into a deal', icon: 'handshake', disabled: l.status === 'Qualified',
        onSelect: () => {
          convertLead(l);
          toast.success('Deal opened', `${l.company} is now in the pipeline.`);
          navigate('/crm/pipeline');
        },
      },
    ],
    [toast, navigate],
  );
  return (
    <EntityManager<Lead>
      title="Leads"
      description="People who may buy. Score them, contact them, then turn the good ones into deals."
      noun="lead"
      icon="user-plus"
      store={leads}
      columns={COLUMNS}
      rowActions={actions}
      blank={{ name: '', company: '', email: '', phone: PHONE, source: SOURCES[0]!, status: 'New', owner: REPS[0]!, score: 50, value: 0, added: isoDate(day(0)), notes: '' }}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'company', label: 'Company', required: true },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'source', label: 'Source', type: 'select', options: SOURCES },
        { key: 'status', label: 'Status', type: 'select', options: LEAD_STATUS },
        { key: 'owner', label: 'Owner', type: 'select', options: REPS },
        { key: 'score', label: 'Score', type: 'number', hint: 'From 0 to 100.' },
        { key: 'value', label: 'Worth in rupees', type: 'number' },
        { key: 'added', label: 'Added on', type: 'date' },
        { key: 'notes', label: 'Notes', type: 'textarea', wide: true },
      ]}
      validate={(l) => (l.score < 0 || l.score > 100 ? 'The score must be from 0 to 100.' : l.email && !/^\S+@\S+\.\S+$/.test(l.email) ? 'Enter a complete email address, such as name@yourdomain.com.' : undefined)}
      stats={(rows) => [
        { label: 'All leads', value: num(rows.length), icon: 'users' },
        { label: 'New', value: num(rows.filter((l) => l.status === 'New').length), icon: 'user-plus', tone: 'info' },
        { label: 'Worth of open leads', value: inrShort(rows.filter((l) => l.status !== 'Not interested').reduce((n, l) => n + l.value, 0)), icon: 'rupee', tone: 'success' },
        { label: 'Deals in the pipeline', value: num(open.filter((d) => d.stage !== 'won' && d.stage !== 'lost').length), icon: 'handshake', tone: 'warning' },
      ]}
    />
  );
}
