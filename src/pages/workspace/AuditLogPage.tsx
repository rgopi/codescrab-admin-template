import { useMemo, useState } from 'react';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { Drawer } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { auditLog, type AuditEntry } from '@/services/audit';
import { useStore } from '@/utilities/store';
import { num } from '../dashboards/kit';
import { InfoList, statGrid } from '../ecommerce/shared';

const LEVEL = { info: ['Normal', 'info'], warning: ['Important', 'warning'], danger: ['Critical', 'danger'] } as const;
const when = (e: AuditEntry) => new Date(e.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
const PERIODS = [['1', 'Last 24 hours'], ['7', 'Last 7 days'], ['', 'All time']] as const;

export default function AuditLogPage() {
  const all = useStore(auditLog);
  const [days, setDays] = useState('');
  const [open, setOpen] = useState<AuditEntry | null>(null);
  const rows = useMemo(() => (days ? all.filter((e) => Date.now() - +new Date(e.at) < Number(days) * 86_400_000) : all), [all, days]);
  const columns = useMemo<DataColumn<AuditEntry>[]>(
    () => [
      { key: 'at', header: 'Time', sortable: true, cell: when },
      { key: 'who', header: 'Person', sortable: true, filter: 'select', cell: (e) => <span className="flex items-center gap-2"><Avatar name={e.who} size="xs" />{e.who}</span> },
      { key: 'action', header: 'What happened', cell: (e) => <span><span className="block font-medium text-fg">{e.action}</span><span className="block text-xs text-fg-muted">{e.target}</span></span> },
      { key: 'target', header: 'Target', defaultHidden: true },
      { key: 'area', header: 'Area', filter: 'select' },
      { key: 'level', header: 'Level', filter: 'select', accessor: (e) => LEVEL[e.level][0], cell: (e) => <Badge tone={LEVEL[e.level][1]} dot>{LEVEL[e.level][0]}</Badge> },
      { key: 'ip', header: 'IP address' },
    ],
    [],
  );
  return (
    <>
      <PageHeader title="Audit log" description="Who did what, and when. Changes you make to API keys, webhooks, billing and roles appear here." />
      <div className={statGrid}>
        <StatCard label="Entries" value={num(all.length)} icon="list" />
        <StatCard label="Critical" value={num(all.filter((e) => e.level === 'danger').length)} icon="alert-triangle" tone="danger" />
        <StatCard label="People" value={num(new Set(all.map((e) => e.who)).size)} icon="users" tone="info" />
        <StatCard label="Last 24 hours" value={num(all.filter((e) => Date.now() - +new Date(e.at) < 86_400_000).length)} icon="clock" tone="success" />
      </div>
      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Period">{PERIODS.map(([v, l]) => <button key={l} type="button" aria-pressed={days === v} onClick={() => setDays(v)} className={days === v ? 'rounded-full border border-primary bg-primary px-3 py-1.5 text-sm text-on-primary' : 'rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-fg-muted hover:text-fg'}>{l}</button>)}</div>
      <DataTable data={rows} columns={columns} rowKey={(e) => e.id} searchable exportFileName="audit-log" onRowClick={setOpen} emptyMessage="Nothing happened in this period." />
      <p className="mt-3 text-sm text-fg-muted">The demo keeps this log in your browser. A real one is written by your server, where nobody can change it.</p>
      <Drawer open={!!open} onClose={() => setOpen(null)} title={open?.action ?? ''}>
        {open && (
          <div className="grid gap-5">
            <InfoList items={[['Target', open.target], ['Person', open.who], ['Time', when(open)], ['Area', open.area], ['IP address', open.ip], ['Device', open.device]]} />
            {open.changes && (
              <table className="w-full text-sm">
                <caption className="mb-2 text-start font-medium text-fg">Changes</caption>
                <thead><tr className="border-b border-border text-xs text-fg-muted"><th scope="col" className="py-2 text-start font-medium">Value</th><th scope="col" className="py-2 text-start font-medium">Before</th><th scope="col" className="py-2 text-start font-medium">After</th></tr></thead>
                <tbody>{open.changes.map(([k, a, b]) => <tr key={k} className="border-b border-border"><td className="py-2">{k}</td><td className="py-2 text-danger-soft-fg line-through">{a}</td><td className="py-2 text-success-soft-fg">{b}</td></tr>)}</tbody>
              </table>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
