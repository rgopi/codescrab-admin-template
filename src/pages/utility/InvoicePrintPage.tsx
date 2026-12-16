import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { BillingDocument } from '../business/BillingDocsPage';
import { useDocs } from '../business/data';

/** A print-ready invoice. Only the invoice is printed; the menu and buttons are left out. */
export default function InvoicePrintPage() {
  const toast = useToast();
  const docs = useDocs().filter((d) => d.kind === 'invoice' && d.status !== 'Draft');
  const [id, setId] = useState(docs[0]?.id ?? '');
  const doc = docs.find((d) => d.id === id) ?? docs[0];
  return (
    <>
      <PageHeader
        title="Invoice print"
        description="A clean A4 layout. Print it, or choose “Save as PDF” in the print dialog."
        breadcrumbs={[{ label: 'Pages' }, { label: 'Invoice print' }]}
        actions={
          <>
            <Select aria-label="Invoice" value={id} onChange={(e) => setId(e.target.value)} className="w-52">
              {docs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.number} · {d.party}
                </option>
              ))}
            </Select>
            <Button variant="outline" tone="secondary" icon="mail" onClick={() => toast.success('Invoice emailed', doc?.party)}>
              Email
            </Button>
            <Button icon="printer" onClick={() => window.print()}>
              Print
            </Button>
          </>
        }
      />
      {doc && (
        <div className="print-area mx-auto max-w-[210mm] rounded-card border border-border bg-surface p-6 shadow-sm sm:p-10">
          <BillingDocument doc={doc} />
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6 text-sm">
            <div className="text-fg-muted">
              <p className="font-medium text-fg">Bank details</p>
              <p>Account name: Your Company/Business Name</p>
              <p>Account no.: XXXXXXXX4321 · IFSC: XXXX0001234</p>
              <p>UPI: payments@yourdomain</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-44 border-b border-border-strong" />
              <p className="mt-1 text-xs text-fg-muted">Authorised signatory</p>
            </div>
          </div>
          <p className="mt-8 text-center text-xs text-fg-subtle">This is a computer-generated invoice.</p>
        </div>
      )}
    </>
  );
}
