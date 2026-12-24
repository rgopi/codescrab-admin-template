import { useState } from 'react';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable } from '@/plugins/datatable/DataTable';
import type { ImportField, ImportRow } from '@/plugins/import/mapping';
import { ImportWizard } from '@/plugins/import/ImportWizard';

const FIELDS: ImportField[] = [
  { key: 'name', label: 'Name', required: true, aliases: ['Customer', 'Full name', 'Client'] },
  { key: 'email', label: 'Email', type: 'email', required: true, unique: true, aliases: ['E-mail', 'Mail'] },
  { key: 'phone', label: 'Phone', type: 'phone', aliases: ['Mobile', 'Contact number'] },
  { key: 'city', label: 'City', aliases: ['Town', 'Location'] },
  { key: 'group', label: 'Group', type: 'select', options: ['Retail', 'Wholesale', 'VIP'], aliases: ['Type', 'Segment'] },
  { key: 'joined', label: 'Joined on', type: 'date', aliases: ['Date', 'Since'] },
  { key: 'balance', label: 'Balance', type: 'number', aliases: ['Amount', 'Due'] },
];
const SAMPLE: ImportRow[] = [
  { name: 'Priya Nair', email: 'priya.nair@yourdomain.com', phone: '+91 9876XXXXXX', city: 'Kochi', group: 'Retail', joined: '12/04/2026', balance: '1250' },
  { name: 'Arjun Reddy', email: 'arjun.reddy@yourdomain.com', phone: '+91 9876XXXXXX', city: 'Hyderabad', group: 'Wholesale', joined: '03/09/2025', balance: '0' },
  { name: 'Meera Iyer', email: 'meera.iyer@yourdomain', phone: '+91 9876XXXXXX', city: 'Chennai', group: 'Gold', joined: '31/02/2026', balance: '980' },
];

export default function ImportPage() {
  const toast = useToast();
  const [rows, setRows] = useState<ImportRow[]>([]);
  return (
    <>
      <PageHeader title="Import wizard" description="Bring in customers from a CSV or Excel file. Download the template to try it: one of its rows has mistakes to fix." />
      <Card>
        <ImportWizard
          fields={FIELDS}
          sample={SAMPLE}
          noun="customers"
          onImport={(list) => {
            setRows((r) => [...list, ...r]);
            toast.success('Import finished', 'The new customers are in the table below.');
          }}
        />
      </Card>
      {rows.length > 0 && (
        <Card title="Imported customers" flush className="mt-6">
          <DataTable
            data={rows}
            rowKey={(r) => r.email!}
            exportFileName="imported-customers"
            columns={FIELDS.map((f) => ({ key: f.key, header: f.label, sortable: true, ...(f.key === 'group' && { filter: 'select' as const, cell: (r: ImportRow) => (r.group ? <Badge>{r.group}</Badge> : '') }), ...(f.key === 'balance' && { align: 'end' as const, accessor: (r: ImportRow) => Number(r.balance || 0) }) }))}
          />
        </Card>
      )}
    </>
  );
}
