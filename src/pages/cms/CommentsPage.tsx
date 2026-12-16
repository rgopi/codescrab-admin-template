import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Input, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cms, useComments, usePosts, type CommentStatus } from './data';

const TONE = { Approved: 'success', Pending: 'warning', Spam: 'danger', Trash: 'secondary' } as const;

export default function CommentsPage() {
  const comments = useComments();
  const posts = usePosts();
  const toast = useToast();
  const dialogs = useDialogs();
  const [view, setView] = useState<CommentStatus>('Pending');
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState('');

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return comments.filter((c) => c.status === view && (!t || `${c.author} ${c.body} ${c.email}`.toLowerCase().includes(t)));
  }, [comments, view, q]);
  const count = (s: CommentStatus) => comments.filter((c) => c.status === s).length;
  const move = (ids: string[], s: CommentStatus) => {
    cms.setComments(ids, s);
    setPicked([]);
    toast.success(`${ids.length === 1 ? 'Comment' : `${ids.length} comments`} ${s === 'Approved' ? 'approved' : s === 'Spam' ? 'marked as spam' : s === 'Trash' ? 'moved to trash' : 'restored'}`);
  };
  const empty = async () => {
    if (!(await dialogs.confirm({ title: `Delete ${list.length} comments for good?`, message: 'This cannot be undone.', confirmLabel: 'Delete' }))) return;
    cms.removeComments(list.map((c) => c.id));
    toast.success('Deleted');
  };
  const allPicked = list.length > 0 && list.every((c) => picked.includes(c.id));

  return (
    <>
      <PageHeader title="Comments" description="Approve, reply to or remove reader comments." breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Comments' }]} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="overflow-x-auto">
          <SegmentedControl
            label="Show"
            value={view}
            onChange={(v) => {
              setView(v);
              setPicked([]);
            }}
            options={(['Pending', 'Approved', 'Spam', 'Trash'] as CommentStatus[]).map((s) => ({ value: s, label: `${s} (${count(s)})` }))}
          />
        </span>
        <Input aria-label="Search comments" icon="search" placeholder="Search comments" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
      </div>
      {list.length > 0 && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-card border border-border bg-surface px-4 py-2">
          <Checkbox label={picked.length ? `${picked.length} selected` : 'Select all'} checked={allPicked} indeterminate={picked.length > 0 && !allPicked} onChange={(e) => setPicked(e.target.checked ? list.map((c) => c.id) : [])} />
          {picked.length > 0 && (
            <span className="ms-auto flex flex-wrap gap-2">
              {view !== 'Approved' && <Button size="sm" variant="outline" tone="secondary" icon="check" onClick={() => move(picked, 'Approved')}>Approve</Button>}
              {view !== 'Spam' && <Button size="sm" variant="outline" tone="secondary" icon="ban" onClick={() => move(picked, 'Spam')}>Spam</Button>}
              {view !== 'Trash' && <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => move(picked, 'Trash')}>Trash</Button>}
            </span>
          )}
          {picked.length === 0 && (view === 'Spam' || view === 'Trash') && (
            <Button size="sm" variant="ghost" tone="danger" className="ms-auto" onClick={() => void empty()}>
              Empty {view.toLowerCase()}
            </Button>
          )}
        </div>
      )}
      {list.length === 0 ? (
        <EmptyState icon="chat" title={view === 'Pending' ? 'No comments waiting' : `No ${view.toLowerCase()} comments`} description={view === 'Pending' ? 'New comments from readers will show here.' : undefined} />
      ) : (
        <ul className="space-y-3">
          {list.map((c) => {
            const post = posts.find((p) => p.id === c.postId);
            return (
              <li key={c.id} className="flex gap-3 rounded-card border border-border bg-surface p-4">
                <Checkbox aria-label={`Select comment by ${c.author}`} checked={picked.includes(c.id)} onChange={(e) => setPicked((p) => (e.target.checked ? [...p, c.id] : p.filter((x) => x !== c.id)))} />
                <Avatar name={c.author} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-x-2 text-sm">
                    <span className="font-medium text-fg">{c.author}</span>
                    <span className="text-fg-muted">{c.email}</span>
                    <span className="text-fg-subtle">· {c.date}</span>
                    <Badge tone={TONE[c.status]} size="sm" className="ms-auto">
                      {c.status}
                    </Badge>
                  </p>
                  <p className="mt-1 text-sm text-fg">{c.body}</p>
                  {post && (
                    <p className="mt-1 text-xs text-fg-muted">
                      On <Link to={`/cms/posts/details?id=${post.id}`} className="text-link hover:underline">{post.title}</Link>
                    </p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {c.status !== 'Approved' && <Button size="sm" icon="check" onClick={() => move([c.id], 'Approved')}>Approve</Button>}
                    {c.status === 'Approved' && <Button size="sm" variant="outline" tone="secondary" icon="chat" onClick={() => { setReplyTo(c.id); setReply(''); }}>Reply</Button>}
                    {c.status !== 'Spam' && <Button size="sm" variant="ghost" icon="ban" onClick={() => move([c.id], 'Spam')}>Spam</Button>}
                    {c.status !== 'Trash' ? <Button size="sm" variant="ghost" tone="danger" icon="trash" onClick={() => move([c.id], 'Trash')}>Trash</Button> : <Button size="sm" variant="ghost" icon="undo" onClick={() => move([c.id], 'Pending')}>Restore</Button>}
                  </div>
                  {replyTo === c.id && (
                    <form
                      className="mt-3"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!reply.trim()) return;
                        cms.addComment({ id: cms.newId('cm'), postId: c.postId, author: 'Gopi Ram', email: 'gopi@yourdomain.com', body: reply.trim(), date: 'Just now', status: 'Approved', replyTo: c.id });
                        setReplyTo(null);
                        toast.success('Reply posted');
                      }}
                    >
                      <Textarea rows={2} autoFocus value={reply} onChange={(e) => setReply(e.target.value)} aria-label={`Reply to ${c.author}`} />
                      <div className="mt-2 flex gap-2">
                        <Button type="submit" size="sm" disabled={!reply.trim()}>Post reply</Button>
                        <Button type="button" size="sm" variant="ghost" tone="secondary" onClick={() => setReplyTo(null)}>Cancel</Button>
                      </div>
                    </form>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
