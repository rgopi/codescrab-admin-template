import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Textarea } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { fileIcon } from '@/plugins/filemanager/FileManager';
import { cn } from '@/utilities/cn';
import { LABEL_TONE, mailbox, useMail } from './mail';
import { MailLayout } from './MailLayout';

export default function EmailDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const mails = useMail();
  const inbox = mails.filter((m) => m.folder === 'inbox').sort((a, b) => +b.date - +a.date);
  const mail = mails.find((m) => m.id === params.get('id')) ?? inbox[0]!;
  const idx = inbox.findIndex((m) => m.id === mail.id);
  const base = mail.subject.replace(/^(Re|Fwd):\s*/i, '');
  const thread = mails.filter((m) => m.id !== mail.id && m.subject.replace(/^(Re|Fwd):\s*/i, '') === base && m.folder !== 'trash').sort((a, b) => +a.date - +b.date);
  const [reply, setReply] = useState('');

  useEffect(() => {
    if (!mail.read) mailbox.update([mail.id], { read: true });
  }, [mail.id, mail.read]);

  const move = (folder: 'archive' | 'trash' | 'spam', msg: string) => {
    mailbox.update([mail.id], { folder });
    toast.success(msg);
    navigate('/apps/email');
  };

  return (
    <MailLayout
      title={mail.subject}
      folder={mail.folder}
      actions={
        <div className="flex items-center gap-1">
          <Button size="sm" variant="ghost" icon="chevron-left" aria-label="Newer message" disabled={idx <= 0} onClick={() => navigate(`/apps/email/details?id=${inbox[idx - 1]!.id}`)} />
          <span className="text-xs text-fg-muted">{idx >= 0 ? `${idx + 1} of ${inbox.length}` : ''}</span>
          <Button size="sm" variant="ghost" icon="chevron-right" aria-label="Older message" disabled={idx < 0 || idx >= inbox.length - 1} onClick={() => navigate(`/apps/email/details?id=${inbox[idx + 1]!.id}`)} />
        </div>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          <Link to="/apps/email" className="inline-flex items-center gap-1 text-sm text-link hover:underline">
            <Icon name="arrow-left" size={14} /> Back
          </Link>
          <span className="ms-auto flex flex-wrap gap-1">
            <Button size="sm" variant="ghost" icon="archive" onClick={() => move('archive', 'Archived')}>Archive</Button>
            <Button size="sm" variant="ghost" icon="alert-octagon" onClick={() => move('spam', 'Marked as spam')}>Spam</Button>
            <Button size="sm" variant="ghost" icon="mail" onClick={() => { mailbox.update([mail.id], { read: false }); navigate('/apps/email'); }}>Mark unread</Button>
            <Button size="sm" variant="ghost" tone="danger" icon="trash" onClick={() => move('trash', 'Moved to trash')}>Delete</Button>
          </span>
        </div>
        <div className="flex flex-wrap items-start gap-3 py-4">
          <Avatar name={mail.from} size="md" />
          <div className="min-w-0 flex-1">
            <p className="font-medium text-fg">
              {mail.from} <span className="text-sm font-normal text-fg-muted">&lt;{mail.email}&gt;</span>
            </p>
            <p className="text-sm text-fg-muted">to {mail.to}</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-fg-muted">
            {mail.date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
            <button type="button" aria-label={mail.starred ? 'Unstar' : 'Star'} aria-pressed={mail.starred} onClick={() => mailbox.update([mail.id], { starred: !mail.starred })} className={mail.starred ? 'text-warning' : 'text-fg-subtle hover:text-fg'}>
              <Icon name="star" size={18} className={mail.starred ? 'fill-current' : undefined} />
            </button>
          </div>
        </div>
        {mail.labels.length > 0 && (
          <div className="mb-3 flex gap-1.5">
            {mail.labels.map((l) => <Badge key={l} size="sm" tone={LABEL_TONE[l]}>{l}</Badge>)}
          </div>
        )}
        <div className="whitespace-pre-line text-sm leading-relaxed text-fg">{mail.body}</div>
        {mail.attachments.length > 0 && (
          <div className="mt-6 border-t border-border pt-4">
            <p className="mb-2 text-sm font-medium text-fg">{mail.attachments.length} attachments</p>
            <ul className="flex flex-wrap gap-3">
              {mail.attachments.map((a) => (
                <li key={a.name}>
                  <button type="button" onClick={() => toast.info(`Downloading ${a.name}`, 'Connect your mail storage to download files.')} className="flex items-center gap-3 rounded-control border border-border px-3 py-2 text-start text-sm hover:bg-surface-muted">
                    <Icon name={fileIcon({ type: 'file', name: a.name })} size={22} className="text-primary" />
                    <span>
                      <span className="block font-medium text-fg">{a.name}</span>
                      <span className="text-xs text-fg-muted">{a.size}</span>
                    </span>
                    <Icon name="download" size={16} className="text-fg-muted" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
      {thread.map((t) => (
        <Card key={t.id} className="mt-4">
          <div className="flex items-center gap-3">
            <Avatar name={t.from} size="sm" />
            <p className="flex-1 text-sm">
              <span className="font-medium text-fg">{t.from}</span> <span className="text-fg-muted">to {t.to}</span>
            </p>
            <span className="text-xs text-fg-muted">{t.date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
          </div>
          <p className="mt-3 whitespace-pre-line text-sm text-fg">{t.body}</p>
        </Card>
      ))}
      <Card className="mt-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reply.trim()) return;
            mailbox.add({ ...mail, id: `s${Date.now()}`, folder: 'sent', from: 'Gopi Ram', email: 'gopi@yourdomain.com', to: mail.email, subject: `Re: ${base}`, body: reply.trim(), date: new Date(), read: true, starred: false, attachments: [] });
            setReply('');
            toast.success('Reply sent', mail.email);
          }}
        >
          <Textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Reply to ${mail.from}`} aria-label="Quick reply" />
          <div className={cn('mt-2 flex flex-wrap gap-2')}>
            <Button type="submit" size="sm" icon="send" disabled={!reply.trim()}>Send reply</Button>
            <Button type="button" size="sm" variant="outline" tone="secondary" icon="corner-up-left" onClick={() => navigate(`/apps/email/compose?reply=${mail.id}`)}>Full reply</Button>
            <Button type="button" size="sm" variant="outline" tone="secondary" icon="share" onClick={() => navigate(`/apps/email/compose?forward=${mail.id}`)}>Forward</Button>
          </div>
        </form>
      </Card>
    </MailLayout>
  );
}
