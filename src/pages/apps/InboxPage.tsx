import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Input } from '@/components/forms/Input';
import { Pagination } from '@/components/navigation/Pagination';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { inFolder, LABEL_TONE, mailbox, useMail, when, type Folder, type Label } from './mail';
import { FOLDERS, MailLayout } from './MailLayout';

const PAGE = 8;

export default function InboxPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const mails = useMail();
  const folder = (params.get('folder') as Folder) || 'inbox';
  const label = params.get('label') as Label | null;
  const [q, setQ] = useState('');
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return mails
      .filter((m) => (label ? m.labels.includes(label) && m.folder !== 'trash' : inFolder(m, folder)))
      .filter((m) => (!onlyUnread || !m.read) && (!t || `${m.from} ${m.subject} ${m.body}`.toLowerCase().includes(t)))
      .sort((a, b) => +b.date - +a.date);
  }, [mails, folder, label, q, onlyUnread]);
  const rows = list.slice((page - 1) * PAGE, page * PAGE);
  const all = rows.length > 0 && rows.every((m) => picked.includes(m.id));
  const act = (patch: Parameters<typeof mailbox.update>[1], msg: string) => {
    mailbox.update(picked, patch);
    toast.success(`${picked.length} ${picked.length === 1 ? 'message' : 'messages'} ${msg}`);
    setPicked([]);
  };
  const title = label ?? FOLDERS.find((f) => f.id === folder)!.label;
  const open = (id: string, isDraft: boolean) => navigate(isDraft ? `/apps/email/compose?draft=${id}` : `/apps/email/details?id=${id}`);

  return (
    <MailLayout title={title === 'Inbox' ? 'Inbox' : title} description={`${list.filter((m) => !m.read).length} unread of ${list.length}`} folder={label ? undefined : folder}>
      <div className="rounded-card border border-border bg-surface">
        <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
          <Checkbox aria-label="Select all on this page" checked={all} indeterminate={picked.length > 0 && !all} onChange={(e) => setPicked(e.target.checked ? rows.map((m) => m.id) : [])} />
          {picked.length > 0 ? (
            <>
              <span className="text-sm text-fg-muted">{picked.length} selected</span>
              <Button size="xs" variant="ghost" icon="archive" onClick={() => act({ folder: 'archive' }, 'archived')}>Archive</Button>
              <Button size="xs" variant="ghost" icon="mail-open" onClick={() => act({ read: true }, 'marked as read')}>Mark read</Button>
              {folder === 'trash' ? (
                <Button size="xs" variant="ghost" tone="danger" icon="trash" onClick={() => { mailbox.remove(picked); toast.success('Deleted for good'); setPicked([]); }}>Delete forever</Button>
              ) : (
                <Button size="xs" variant="ghost" tone="danger" icon="trash" onClick={() => act({ folder: 'trash' }, 'moved to trash')}>Delete</Button>
              )}
            </>
          ) : (
            <>
              <Input icon="search" aria-label="Search mail" placeholder="Search mail" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} className="min-w-0 flex-1 sm:max-w-xs" size="sm" />
              <Button size="xs" variant={onlyUnread ? 'solid' : 'ghost'} tone={onlyUnread ? 'primary' : 'secondary'} aria-pressed={onlyUnread} onClick={() => setOnlyUnread(!onlyUnread)}>Unread</Button>
            </>
          )}
          <span className="ms-auto text-xs text-fg-muted">{list.length ? `${(page - 1) * PAGE + 1}–${Math.min(page * PAGE, list.length)} of ${list.length}` : ''}</span>
        </div>
        {rows.length === 0 ? (
          <EmptyState icon="inbox" title={q ? 'No messages match' : `${title} is empty`} description={folder === 'inbox' && !q ? 'You’re all caught up.' : undefined} className="py-12" />
        ) : (
          <ul aria-label="Messages">
            {rows.map((m) => (
              <li key={m.id} className={cn('group flex items-center gap-3 border-b border-border px-3 py-2.5 last:border-0 hover:bg-surface-muted', !m.read && 'bg-primary-soft/40')}>
                <Checkbox aria-label={`Select message from ${m.from}`} checked={picked.includes(m.id)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, m.id] : p.filter((x) => x !== m.id)))} />
                <button type="button" aria-label={m.starred ? 'Unstar' : 'Star'} aria-pressed={m.starred} onClick={() => mailbox.update([m.id], { starred: !m.starred })} className={cn('shrink-0', m.starred ? 'text-warning' : 'text-fg-subtle hover:text-fg')}>
                  <Icon name="star" size={18} className={m.starred ? 'fill-current' : undefined} />
                </button>
                <Avatar name={m.folder === 'sent' || m.folder === 'drafts' ? m.to : m.from} size="sm" className="hidden sm:inline-flex" />
                <Link
                  to={m.folder === 'drafts' ? `/apps/email/compose?draft=${m.id}` : `/apps/email/details?id=${m.id}`}
                  onClick={(e) => { e.preventDefault(); open(m.id, m.folder === 'drafts'); }}
                  className="grid min-w-0 flex-1 gap-x-4 sm:grid-cols-[10rem_minmax(0,1fr)_auto]"
                >
                  <span className={cn('truncate text-sm', m.read ? 'text-fg' : 'font-semibold text-fg')}>
                    {m.folder === 'drafts' ? <span className="text-danger-soft-fg">Draft</span> : m.folder === 'sent' ? `To: ${m.to.split('@')[0]}` : m.from}
                  </span>
                  <span className="truncate text-sm text-fg-muted">
                    {m.labels.map((l) => <Badge key={l} size="sm" tone={LABEL_TONE[l]} className="me-1.5">{l}</Badge>)}
                    <span className={cn(m.read ? '' : 'font-semibold text-fg')}>{m.subject}</span> – {m.body.replace(/\n+/g, ' ')}
                  </span>
                  <span className="order-first flex items-center gap-1 text-xs text-fg-muted sm:order-none">
                    {m.attachments.length > 0 && <Icon name="paperclip" size={13} aria-label="Has attachments" />}
                    <span className="ms-auto">{when(m.date)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      {list.length > PAGE && <Pagination page={page} total={Math.ceil(list.length / PAGE)} onChange={setPage} className="mt-4" />}
    </MailLayout>
  );
}
