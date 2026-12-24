import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CodeBlock, copyText } from '@/components/data/CodeBlock';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { downloadFile } from '@/plugins/datatable/exporters';
import { emailHtml, emailText, fill, missingValues, type EmailBlock, type EmailDesign, type EmailTemplate } from '@/plugins/email/email';
import { cn } from '@/utilities/cn';
import { createStore, useStore } from '@/utilities/store';
import { TEMPLATES, VALUES } from './emails';

const START: EmailDesign = { color: '#2563eb', brand: 'Your Business Name', address: 'Tech Park, Outer Ring Road, Bengaluru 560103', footer: 'You get this email because you have an account with us.' };
interface Saved {
  design: EmailDesign;
  /** Changed templates only. */
  edits: Record<string, EmailTemplate>;
}
const saved = createStore<Saved>({ design: START, edits: {} }, {
  key: 'codescrab:emails',
  read: (v) => { const s = v as Partial<Saved> | null; return s?.design && typeof s.design.color === 'string' && typeof s.design.brand === 'string' && typeof s.design.address === 'string' && typeof s.design.footer === 'string' && s.edits && typeof s.edits === 'object' ? (s as Saved) : undefined; },
});

export default function EmailTemplatesPage() {
  const { design, edits } = useStore(saved);
  const toast = useToast();
  const [id, setId] = useState(TEMPLATES[0]!.id);
  const [device, setDevice] = useState<'computer' | 'phone' | 'code' | 'text'>('computer');
  const base = TEMPLATES.find((t) => t.id === id)!;
  const template = edits[id] ?? base.template;
  const html = useMemo(() => emailHtml(template, { ...design, logo: `${window.location.origin}/logo.png` }, VALUES), [template, design]);
  const text = useMemo(() => emailText(template, design, VALUES), [template, design]);
  const missing = missingValues(template, VALUES);
  const setDesign = (p: Partial<EmailDesign>) => saved.set((s) => ({ ...s, design: { ...s.design, ...p } }));
  const edit = (p: Partial<EmailTemplate>) => saved.set((s) => ({ ...s, edits: { ...s.edits, [id]: { ...template, ...p } } }));
  const setText = (i: number, value: string) => edit({ blocks: template.blocks.map((b, k) => (k === i && 'text' in b ? ({ ...b, text: value } as EmailBlock) : b)) });
  const print = () => {
    // Prints only the message, through a hidden frame.
    const frame = document.createElement('iframe');
    frame.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden';
    frame.srcdoc = html;
    frame.onload = () => {
      frame.contentWindow!.onafterprint = () => frame.remove();
      frame.contentWindow!.print();
    };
    document.body.append(frame);
  };
  return (
    <>
      <PageHeader
        title="Email templates"
        description="Emails that look right in every mail program. Change the words and the colour, then copy the HTML."
        actions={
          <>
            <Button variant="outline" icon="printer" onClick={print}>Print</Button>
            <Dropdown placement="bottom-end" items={[{ id: 'html', label: 'Download HTML', icon: 'download', onSelect: () => downloadFile(`${id}.html`, html, 'text/html') }, { id: 'text', label: 'Download plain text', icon: 'download', onSelect: () => downloadFile(`${id}.txt`, text, 'text/plain') }]} trigger={(p) => <Button variant="outline" iconEnd="chevron-down" {...p}>Download</Button>} />
            <Button icon="copy" onClick={async () => ((await copyText(html)) ? toast.success('HTML copied') : toast.error('Copying is blocked', 'Download the file instead.'))}>Copy HTML</Button>
          </>
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] 2xl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
        <nav aria-label="Templates" className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-4 xl:col-span-2 2xl:col-span-1 2xl:grid-cols-1">
          {TEMPLATES.map((t) => (
            <button key={t.id} type="button" aria-pressed={t.id === id} onClick={() => setId(t.id)} className={cn('flex items-center gap-3 rounded-control border p-3 text-start', t.id === id ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border bg-surface text-fg hover:border-border-strong')}>
              <Icon name={t.icon} size={18} />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">{t.name}</span>
              {edits[t.id] && <span className="size-2 rounded-full bg-warning" title="Changed" />}
            </button>
          ))}
        </nav>
        <Card flush>
          <div className="border-b border-border p-4">
            <p className="font-medium text-fg">{fill(template.subject, VALUES)}</p>
            <p className="truncate text-sm text-fg-muted">{fill(template.preview, VALUES)}</p>
            <div className="mt-3 max-w-full overflow-x-auto"><SegmentedControl size="sm" label="Show as" value={device} onChange={setDevice} options={[{ value: 'computer', label: 'Computer' }, { value: 'phone', label: 'Phone' }, { value: 'code', label: 'HTML' }, { value: 'text', label: 'Text' }]} /></div>
          </div>
          {device === 'code' || device === 'text' ? (
            <div className="p-4"><CodeBlock language={device === 'code' ? 'html' : undefined} title={device === 'code' ? 'HTML' : 'Plain text'} code={device === 'code' ? html : text} maxHeight="40rem" /></div>
          ) : (
            <div className="bg-surface-muted p-4">
              {/* No scripts run in the frame. */}
              <iframe title={`Preview of ${base.name}`} srcDoc={html} sandbox="" className={cn('mx-auto block h-[44rem] rounded-control border border-border bg-white transition-[width]', device === 'phone' ? 'w-[375px] max-w-full' : 'w-full')} />
            </div>
          )}
        </Card>
        <div className="grid gap-6">
          <Card title="Words" actions={edits[id] && <Button size="xs" variant="ghost" onClick={() => saved.set((s) => { const next = { ...s.edits }; delete next[id]; return { ...s, edits: next }; })}>Undo changes</Button>}>
            <div className="grid gap-4">
              {missing.length > 0 && <Alert tone="warning">No value for {missing.map((m) => `{{${m}}}`).join(', ')}.</Alert>}
              <Field label="Subject"><Input value={template.subject} onChange={(e) => edit({ subject: e.target.value })} /></Field>
              <Field label="Preview text" hint="Shown after the subject in the inbox."><Input value={template.preview} onChange={(e) => edit({ preview: e.target.value })} /></Field>
              {template.blocks.map((b, i) => ('text' in b && b.type !== 'code' ? <Field key={i} label={{ heading: 'Heading', text: 'Text', button: 'Button', note: 'Small text' }[b.type]}>{b.type === 'text' || b.type === 'note' ? <Textarea rows={3} value={b.text} onChange={(e) => setText(i, e.target.value)} /> : <Input value={b.text} onChange={(e) => setText(i, e.target.value)} />}</Field> : null))}
              <details className="text-sm"><summary className="cursor-pointer font-medium text-fg">Values you can use</summary><ul className="mt-2 grid gap-1 text-fg-muted">{Object.entries(VALUES).map(([k, v]) => <li key={k} className="break-words"><code className="text-fg">{`{{${k}}}`}</code> {v}</li>)}</ul></details>
            </div>
          </Card>
          <Card title="Design for all emails">
            <div className="grid gap-4">
              <Field label="Colour"><Input type="color" value={design.color} onChange={(e) => setDesign({ color: e.target.value })} className="h-10 p-1" /></Field>
              <Field label="Business name"><Input value={design.brand} onChange={(e) => setDesign({ brand: e.target.value })} /></Field>
              <Field label="Address"><Input value={design.address} onChange={(e) => setDesign({ address: e.target.value })} /></Field>
              <Field label="Last line"><Textarea rows={2} value={design.footer} onChange={(e) => setDesign({ footer: e.target.value })} /></Field>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
