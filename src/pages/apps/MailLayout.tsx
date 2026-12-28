import type { ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { inFolder, LABEL_TONE, useMail, type Folder, type Label } from './mail';

export const FOLDERS: { id: Folder; label: string; icon: string }[] = [
  { id: 'inbox', label: 'Inbox', icon: 'inbox' },
  { id: 'starred', label: 'Starred', icon: 'star' },
  { id: 'sent', label: 'Sent', icon: 'send' },
  { id: 'drafts', label: 'Drafts', icon: 'file' },
  { id: 'archive', label: 'Archive', icon: 'archive' },
  { id: 'spam', label: 'Spam', icon: 'alert-octagon' },
  { id: 'trash', label: 'Trash', icon: 'trash' },
];
const DOT = { primary: 'bg-primary', success: 'bg-success', warning: 'bg-warning', info: 'bg-info' };

/** Mail shell: folder list (a select on phones) beside the page content. */
export function MailLayout({ title, description, folder, children, actions }: { title: string; description?: string; folder?: Folder; children: ReactNode; actions?: ReactNode }) {
  const mails = useMail();
  const navigate = useNavigate();
  const unread = (f: Folder) => mails.filter((m) => inFolder(m, f) && !m.read).length;
  const count = (f: Folder) => mails.filter((m) => inFolder(m, f)).length;
  return (
    <>
      <PageHeader title={title} description={description} breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Email', to: '/apps/email' }, ...(title === 'Inbox' ? [] : [{ label: title }])]} actions={actions} />
      <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <aside className="space-y-4">
          <Link to="/apps/email/compose" className={buttonClass({ block: true })}>
            <Icon name="edit" size={16} /> Compose
          </Link>
          <Select aria-label="Folder" value={folder ?? ''} onChange={(e) => navigate(`/apps/email?folder=${e.target.value}`)} className="lg:hidden">
            {!folder && <option value="">Choose a folder</option>}
            {FOLDERS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label} {unread(f.id) ? `(${unread(f.id)})` : ''}
              </option>
            ))}
          </Select>
          <nav aria-label="Mail folders" className="hidden lg:block">
            <ul className="space-y-0.5">
              {FOLDERS.map((f) => (
                <li key={f.id}>
                  <Link
                    to={`/apps/email?folder=${f.id}`}
                    aria-current={folder === f.id ? 'page' : undefined}
                    className={cn('flex items-center gap-3 rounded-control px-3 py-2 text-sm', folder === f.id ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg hover:bg-surface-muted')}
                  >
                    <Icon name={f.icon} size={16} />
                    <span className="flex-1">{f.label}</span>
                    {unread(f.id) > 0 ? <span className="rounded-full bg-primary px-1.5 text-xs font-semibold text-on-primary">{unread(f.id)}</span> : f.id === 'drafts' && count(f.id) > 0 ? <span className="text-xs text-fg-muted">{count(f.id)}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 px-3 text-xs font-semibold uppercase text-fg-muted">Labels</p>
            <ul className="mt-2 space-y-0.5">
              {(Object.keys(LABEL_TONE) as Label[]).map((l) => (
                <li key={l}>
                  <Link to={`/apps/email?label=${l}`} className="flex items-center gap-3 rounded-control px-3 py-1.5 text-sm text-fg hover:bg-surface-muted">
                    <span className={cn('size-2.5 rounded-full', DOT[LABEL_TONE[l]])} />
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
