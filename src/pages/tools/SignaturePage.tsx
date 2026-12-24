import { useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { downloadFile } from '@/plugins/datatable/exporters';
import { SignaturePad, type SignatureHandle } from '@/plugins/signature/SignaturePad';
import { currentUser } from '@/services/session';

export default function SignaturePage() {
  const pad = useRef<SignatureHandle>(null);
  const toast = useToast();
  const [svg, setSvg] = useState('');
  const [agree, setAgree] = useState(false);
  const [signed, setSigned] = useState<{ svg: string; at: Date } | null>(null);
  return (
    <>
      <PageHeader title="Signature pad" description="Sign with a mouse, pen or finger, or type your name. Save it as a picture or place it on a document." />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
        <Card title="Sign">
          <SignaturePad ref={pad} onChange={setSvg} />
          <Checkbox className="mt-4" label="I have read the delivery note and accept it." checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button icon="check" disabled={!svg || !agree} onClick={() => { setSigned({ svg, at: new Date() }); toast.success('Document signed'); }}>
              Sign document
            </Button>
            <Button variant="outline" icon="download" disabled={!svg} onClick={async () => downloadFile('signature.png', await pad.current!.toPng(), 'image/png')}>
              PNG
            </Button>
            <Button variant="outline" icon="download" disabled={!svg} onClick={() => downloadFile('signature.svg', svg, 'image/svg+xml')}>
              SVG
            </Button>
          </div>
        </Card>
        <Card title="Delivery note DN-2048" actions={<Badge tone={signed ? 'success' : 'warning'}>{signed ? 'Signed' : 'Waiting for signature'}</Badge>}>
          <div className="print-area text-sm text-fg">
            <p className="font-semibold">Your Business Name</p>
            <p className="text-fg-muted">Delivered to {currentUser.name}, Bengaluru</p>
            <table className="mt-4 w-full">
              <thead className="border-b border-border text-xs text-fg-muted">
                <tr><th scope="col" className="py-2 text-start font-medium">Item</th><th scope="col" className="py-2 text-end font-medium">Quantity</th></tr>
              </thead>
              <tbody>
                {[['Office chair', 4], ['Standing desk', 2], ['Desk lamp', 6]].map(([n, q]) => (
                  <tr key={n} className="border-b border-border"><td className="py-2">{n}</td><td className="py-2 text-end tabular-nums">{q}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="mt-6 w-60 max-w-full">
              <div className="grid h-20 place-items-center rounded border border-border bg-white">
                {signed && <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(signed.svg)}`} alt={`Signature of ${currentUser.name}`} className="max-h-20" />}
              </div>
              <p className="mt-1.5 border-t border-border-strong pt-1.5 text-xs text-fg-muted">
                {signed ? `Signed ${signed.at.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}` : 'Signature of the receiver'}
              </p>
            </div>
          </div>
          {signed && (
            <div className="mt-4 flex gap-2">
              <Button variant="outline" icon="printer" onClick={() => window.print()}>Print</Button>
              <Button variant="ghost" tone="secondary" onClick={() => setSigned(null)}>Remove signature</Button>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
