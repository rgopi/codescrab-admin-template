import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { FileInput } from '@/components/forms/Upload';
import { Icon } from '@/icons/Icon';
import { RichTextEditor } from '@/plugins/editor/RichTextEditor';
import { TagInput } from '@/plugins/inputs/Combobox';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { EMPLOYEES } from '../business/data';
import { mailbox, useMail, type Mail } from './mail';
import { MailLayout } from './MailLayout';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const toHtml = (t: string) => t.split('\n').map((l) => `<p>${l.replace(/</g, '&lt;') || '<br>'}</p>`).join('');
const toText = (h: string) => h.replace(/<\/p>/g, '\n').replace(/<br>/g, '\n').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&amp;/g, '&').trim();
const SIGNATURE = '<p><br></p><p>Regards,<br>Gopi Ram<br>Your Company/Business Name · +91 9876XXXXXX</p>';

export default function ComposeEmailPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const mails = useMail();
  const source = mails.find((m) => m.id === (params.get('reply') ?? params.get('forward') ?? params.get('draft')));
  const mode = params.get('reply') ? 'reply' : params.get('forward') ? 'forward' : params.get('draft') ? 'draft' : 'new';

  const [to, setTo] = useState<string[]>(mode === 'reply' && source ? [source.email] : mode === 'draft' && source ? [source.to] : []);
  const [cc, setCc] = useState<string[]>([]);
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState(!source ? '' : mode === 'reply' ? `Re: ${source.subject.replace(/^Re:\s*/, '')}` : mode === 'forward' ? `Fwd: ${source.subject}` : source.subject);
  const [body, setBody] = useState(
    !source ? SIGNATURE : mode === 'draft' ? toHtml(source.body) : `${SIGNATURE}<blockquote><p>On ${source.date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}, ${source.from} wrote:</p>${toHtml(source.body)}</blockquote>`,
  );
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const draftId = useRef(mode === 'draft' && source ? source.id : `d${Date.now()}`);
  const dirty = to.length > 0 || subject.trim() !== '' || toText(body) !== toText(SIGNATURE);
  const totalSize = files.reduce((a, f) => a + f.size, 0);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const message = (folder: Mail['folder']): Mail => ({
    id: folder === 'drafts' ? draftId.current : `s${Date.now()}`,
    folder,
    from: 'Gopi Ram',
    email: 'gopi@yourdomain.com',
    to: [...to, ...cc].join(', '),
    subject: subject.trim() || '(no subject)',
    body: toText(body),
    date: new Date(),
    read: true,
    starred: false,
    labels: source?.labels ?? [],
    attachments: files.map((f) => ({ name: f.name, size: `${Math.max(1, Math.round(f.size / 1024))} KB` })),
  });

  const send = async () => {
    const e: Record<string, string> = {};
    if (!to.length) e.to = 'Add at least one recipient.';
    if (totalSize > 25 * 1024 * 1024) e.files = 'Attachments can be 25 MB in total.';
    if (!toText(body)) e.body = 'Write a message.';
    setErrors(e);
    if (Object.keys(e).length) return;
    if (!subject.trim() && !(await dialogs.confirm({ title: 'Send without a subject?', message: 'The message has no subject line.', confirmLabel: 'Send anyway', tone: 'primary' }))) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 700));
    if (mode === 'draft') mailbox.remove([draftId.current]);
    mailbox.add(message('sent'));
    setSending(false);
    toast.success('Message sent', `To ${to.join(', ')}`);
    navigate('/apps/email?folder=sent');
  };
  const saveDraft = () => {
    mailbox.add(message('drafts'));
    toast.success('Draft saved');
    navigate('/apps/email?folder=drafts');
  };
  const discard = async () => {
    if (dirty && !(await dialogs.confirm({ title: 'Discard this message?', message: 'What you wrote will be lost.', confirmLabel: 'Discard' }))) return;
    if (mode === 'draft') mailbox.remove([draftId.current]);
    navigate('/apps/email');
  };

  return (
    <MailLayout title={mode === 'reply' ? 'Reply' : mode === 'forward' ? 'Forward' : 'Compose'} description="Write a new message.">
      <Card>
        <div className="grid gap-4">
          <Field label="To" required error={errors.to}>
            <div className="flex items-start gap-2">
              <TagInput value={to} onChange={setTo} placeholder="Name or email" suggestions={EMPLOYEES.map((e) => e.email)} validate={(t) => (EMAIL.test(t) ? null : 'Enter a valid email address.')} transform={(t) => t.trim().toLowerCase()} className="flex-1" />
              {!showCc && <Button size="sm" variant="ghost" onClick={() => setShowCc(true)}>Cc</Button>}
            </div>
          </Field>
          {showCc && (
            <Field label="Cc">
              <TagInput value={cc} onChange={setCc} placeholder="Name or email" suggestions={EMPLOYEES.map((e) => e.email)} validate={(t) => (EMAIL.test(t) ? null : 'Enter a valid email address.')} transform={(t) => t.trim().toLowerCase()} />
            </Field>
          )}
          <Field label="Subject">
            <Input value={subject} onChange={(e) => setSubject(e.target.value)} />
          </Field>
          <Field label="Message" error={errors.body}>
            <RichTextEditor value={body} onChange={setBody} minHeight="16rem" aria-label="Message" />
          </Field>
          <Field label="Attachments" optional error={errors.files} hint={files.length ? `${files.length} files · ${(totalSize / 1024 / 1024).toFixed(1)} MB of 25 MB` : 'Up to 25 MB in total'}>
            <FileInput multiple buttonLabel="Attach files" onFiles={(f) => setFiles((x) => [...x, ...f])} />
          </Field>
          {files.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {files.map((f, i) => (
                <li key={`${f.name}${i}`} className="flex items-center gap-2 rounded-control border border-border px-2 py-1 text-sm">
                  <Icon name="paperclip" size={14} className="text-fg-muted" />
                  <span className="max-w-40 truncate">{f.name}</span>
                  <button type="button" aria-label={`Remove ${f.name}`} onClick={() => setFiles((x) => x.filter((_, k) => k !== i))} className="text-fg-muted hover:text-danger">
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <Button icon="send" loading={sending} onClick={() => void send()}>Send</Button>
            <Button variant="outline" tone="secondary" onClick={saveDraft} disabled={!dirty}>Save draft</Button>
            <Button variant="ghost" tone="danger" icon="trash" className="ms-auto" onClick={() => void discard()}>Discard</Button>
          </div>
        </div>
      </Card>
    </MailLayout>
  );
}
