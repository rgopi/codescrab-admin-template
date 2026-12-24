import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { addComment, countComments, following, ME, posts, publish, react, REACTIONS, removePost, selectPosts, timeAgo, toggleSaved, total, vote, type Comment, type FeedFilter, type Post, type PostKind } from './data';

const PEOPLE = [['Isha Rane', 'Product manager'], ['Kabir Sethi', 'Engineer'], ['Dev Malhotra', 'Photographer'], ['Tara Menon', 'Support lead'], ['City walks', 'Community']] as const;
const toggleFollow = (name: string) => following.set((f) => (f.includes(name) ? f.filter((x) => x !== name) : [...f, name]));

export default function FeedPage() {
  const all = useStore(posts);
  const follows = useStore(following);
  const [filter, setFilter] = useState<FeedFilter>('All');
  const [sort, setSort] = useState<'latest' | 'top'>('latest');
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    // Stands in for the first request to your API.
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, []);
  const shown = selectPosts(all, filter, sort, follows);
  return (
    <>
      <PageHeader title="News feed" description="Share updates with your team. Sample people and posts, kept in this browser." />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="mx-auto grid w-full max-w-2xl min-w-0 gap-5">
          <Composer />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <FilterPills label="Show" options={['All', 'Following', 'Announcements', 'Saved']} value={filter} onChange={setFilter} />
            <SegmentedControl label="Order" size="sm" value={sort} onChange={setSort} options={[{ value: 'latest', label: 'Latest' }, { value: 'top', label: 'Top' }]} />
          </div>
          {loading ? (
            <div role="status" aria-label="Loading posts" className="grid gap-5">{[1, 2].map((i) => <Card key={i}><div className="flex gap-3"><Skeleton circle className="size-10" /><Skeleton className="h-10 w-40" /></div><Skeleton lines={3} className="mt-4" /></Card>)}</div>
          ) : shown.length ? (
            shown.map((p) => <PostCard key={p.id} post={p} />)
          ) : (
            <EmptyState icon={filter === 'Saved' ? 'bookmark' : 'newspaper'} title={filter === 'Saved' ? 'Nothing saved yet' : 'No posts here'} description={filter === 'Saved' ? 'Press the bookmark on a post to keep it.' : 'Follow more people or write the first post.'} />
          )}
        </div>
        <aside aria-label="People" className="hidden xl:sticky xl:top-20 xl:block">
          <Card title="People to follow">
            <ul className="grid gap-4">
              {PEOPLE.map(([name, role]) => {
                const on = follows.includes(name);
                return <li key={name} className="flex items-center gap-3"><Avatar name={name} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-fg">{name}</span><span className="block truncate text-xs text-fg-muted">{role}</span></span><Button size="xs" variant={on ? 'soft' : 'outline'} aria-pressed={on} aria-label={on ? `Stop following ${name}` : `Follow ${name}`} onClick={() => toggleFollow(name)}>{on ? 'Following' : 'Follow'}</Button></li>;
              })}
            </ul>
          </Card>
        </aside>
      </div>
    </>
  );
}

const KINDS: { id: PostKind; label: string; icon: string }[] = [{ id: 'text', label: 'Text', icon: 'type' }, { id: 'image', label: 'Image', icon: 'image' }, { id: 'link', label: 'Link', icon: 'link' }, { id: 'poll', label: 'Poll', icon: 'poll' }, { id: 'announcement', label: 'Announcement', icon: 'megaphone' }];
const LIMIT = 500;

function Composer() {
  const toast = useToast();
  const [kind, setKind] = useState<PostKind>('text');
  const [text, setText] = useState('');
  const [image, setImage] = useState(SAMPLE_IMAGES[0]!.id);
  const [url, setUrl] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [tried, setTried] = useState(false);
  const filled = options.map((o) => o.trim()).filter(Boolean);
  const errors = {
    text: !text.trim() ? 'Write something first.' : text.length > LIMIT ? `Use at most ${LIMIT} characters.` : undefined,
    url: kind === 'link' && !/^https?:\/\/[^\s.]+\.\S+$/.test(url.trim()) ? 'Enter an address that starts with https://.' : undefined,
    poll: kind === 'poll' && (filled.length < 2 ? 'Add at least two answers.' : new Set(filled.map((o) => o.toLowerCase())).size < filled.length ? 'Every answer must be different.' : undefined),
  };
  const send = () => {
    setTried(true);
    if (errors.text || errors.url || errors.poll) return;
    publish({ kind, text: text.trim(), ...(kind === 'image' && { image }), ...(kind === 'link' && { link: { url: url.trim(), title: new URL(url.trim()).hostname, text: url.trim() } }), ...(kind === 'poll' && { poll: { options: filled.map((label) => ({ label, votes: 0 })) } }) });
    setText('');
    setUrl('');
    setOptions(['', '']);
    setKind('text');
    setTried(false);
    toast.success('Posted');
  };
  return (
    <Card>
      <form noValidate onSubmit={(e) => { e.preventDefault(); send(); }} className="grid gap-4">
        <div className="flex gap-3">
          <Avatar name={ME.name} />
          <Field label={<span className="sr-only">Your post</span>} error={tried && errors.text} className="min-w-0 flex-1"><Textarea rows={2} value={text} placeholder="What is new?" onChange={(e) => setText(e.target.value)} /></Field>
        </div>
        {kind === 'image' && <div role="group" aria-label="Choose an image" className="flex gap-2 overflow-x-auto p-1">{SAMPLE_IMAGES.map((i) => <button key={i.id} type="button" aria-pressed={image === i.id} aria-label={i.title} onClick={() => setImage(i.id)} className={cn('h-16 w-24 shrink-0 overflow-hidden rounded-control ring-2', image === i.id ? 'ring-primary' : 'ring-transparent')}><img src={i.src} alt="" className="size-full object-cover" /></button>)}</div>}
        {kind === 'link' && <Field label="Address" error={tried && errors.url}><Input type="url" value={url} placeholder="https://www.yourdomain.com/news" onChange={(e) => setUrl(e.target.value)} /></Field>}
        {kind === 'poll' && (
          <fieldset className="grid gap-2">
            <legend className="mb-1.5 text-sm font-medium text-fg">Answers</legend>
            {options.map((o, i) => <Input key={i} size="sm" aria-label={`Answer ${i + 1}`} placeholder={`Answer ${i + 1}`} maxLength={60} value={o} onChange={(e) => setOptions(options.map((x, k) => (k === i ? e.target.value : x)))} />)}
            {options.length < 5 && <Button size="sm" variant="ghost" icon="plus" className="justify-self-start" onClick={() => setOptions([...options, ''])}>Add an answer</Button>}
            {tried && errors.poll && <p role="alert" className="text-sm text-danger-soft-fg">{errors.poll}</p>}
          </fieldset>
        )}
        <div className="flex flex-wrap items-center gap-1">
          <div role="group" aria-label="Kind of post" className="flex flex-wrap gap-1">{KINDS.map((k) => <Button key={k.id} size="sm" variant={kind === k.id ? 'soft' : 'ghost'} tone={kind === k.id ? 'primary' : 'secondary'} icon={k.icon} aria-pressed={kind === k.id} aria-label={k.label} onClick={() => setKind(k.id)}><span className="hidden sm:inline">{k.label}</span></Button>)}</div>
          <span className={cn('ms-auto me-2 text-xs tabular-nums', text.length > LIMIT ? 'text-danger-soft-fg' : 'text-fg-muted')}>{text.length > LIMIT - 100 && `${LIMIT - text.length} left`}</span>
          <Button type="submit" size="sm">Post</Button>
        </div>
      </form>
    </Card>
  );
}

function PostCard({ post: p }: { post: Post }) {
  const toast = useToast();
  const dialogs = useDialogs();
  const follows = useStore(following);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const image = p.image && SAMPLE_IMAGES.find((i) => i.id === p.image);
  const long = p.text.length > 280;
  const votes = p.poll?.options.reduce((n, o) => n + o.votes, 0) ?? 0;
  const share = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/apps/feed#${p.id}`);
      toast.success('Link copied');
    } catch {
      toast.error('The link could not be copied', 'Your browser blocked the clipboard.');
    }
  };
  return (
    <article id={p.id} aria-label={`Post by ${p.author}`} className="scroll-mt-24">
      <Card flush className={cn(p.kind === 'announcement' && 'border-warning')}>
        <header className="flex items-center gap-3 p-5 pb-3">
          <Avatar name={p.author} />
          <div className="min-w-0 flex-1"><p className="truncate font-semibold text-fg">{p.author}</p><p className="truncate text-xs text-fg-muted">{p.role}, <time dateTime={p.at}>{timeAgo(p.at)}</time></p></div>
          {p.kind === 'announcement' && <Icon name="megaphone" size={18} className="text-warning-soft-fg" label="Announcement" />}
          <Dropdown
            placement="bottom-end"
            trigger={(t) => <Button {...t} size="sm" variant="ghost" tone="secondary" icon="dots-horizontal" iconOnly aria-label={`Actions for the post by ${p.author}`} />}
            items={[
              { id: 'link', label: 'Copy link', icon: 'link', onSelect: () => void share() },
              ...(p.author === ME.name
                ? [{ id: 'delete', label: 'Delete post', icon: 'trash', danger: true, onSelect: async () => { if (await dialogs.confirm({ title: 'Delete this post?', message: 'Its comments are deleted too.', confirmLabel: 'Delete' })) removePost(p.id); } }]
                : [{ id: 'follow', label: follows.includes(p.author) ? `Stop following ${p.author}` : `Follow ${p.author}`, icon: 'user-plus', onSelect: () => toggleFollow(p.author) }]),
            ]}
          />
        </header>
        <p className="px-5 pb-4 break-words whitespace-pre-line text-fg">{long && !more ? `${p.text.slice(0, 260)}… ` : p.text}{long && <button type="button" className="ms-1 text-sm text-link hover:underline" onClick={() => setMore(!more)}>{more ? 'Show less' : 'Show more'}</button>}</p>
        {image && <img src={image.src} alt={image.alt} loading="lazy" className="aspect-video w-full object-cover" />}
        {p.link && (() => {
          const inner = <><span className="grid size-11 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name="link" /></span><span className="min-w-0"><b className="block truncate text-fg">{p.link.title}</b><span className="block truncate text-sm text-fg-muted">{p.link.text}</span></span></>;
          const cls = 'mx-5 mb-4 flex items-center gap-3 rounded-control border border-border p-3 hover:border-primary';
          return p.link.url.startsWith('/') ? <Link to={p.link.url} className={cls}>{inner}</Link> : <a href={p.link.url} target="_blank" rel="noreferrer noopener" className={cls}>{inner}</a>;
        })()}
        {p.poll && (
          <div className="grid gap-2 px-5 pb-4">
            {p.poll.options.map((o, i) => {
              const share = votes ? Math.round((o.votes / votes) * 100) : 0;
              return p.poll!.voted === undefined ? (
                <Button key={i} variant="outline" onClick={() => vote(p.id, i)}>{o.label}</Button>
              ) : (
                <div key={i} className="relative overflow-hidden rounded-control border border-border px-3 py-2 text-sm"><span aria-hidden="true" className="absolute inset-y-0 start-0 bg-primary-soft" style={{ width: `${share}%` }} /><span className="relative flex justify-between gap-3 text-fg"><span className="flex items-center gap-1.5">{o.label}{p.poll!.voted === i && <Icon name="check" size={15} label="Your answer" />}</span><span className="tabular-nums">{share}%</span></span></div>
              );
            })}
            <p className="text-xs text-fg-muted">{votes} {votes === 1 ? 'vote' : 'votes'}</p>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-1 border-t border-border px-3 py-2">
          {REACTIONS.map((r) => <Button key={r.id} size="sm" variant={p.mine === r.id ? 'soft' : 'ghost'} tone={p.mine === r.id ? 'primary' : 'secondary'} icon={r.icon} aria-pressed={p.mine === r.id} aria-label={`${r.label}, ${p.reactions[r.id]}`} title={r.label} onClick={() => react(p.id, r.id)}>{p.reactions[r.id] || ''}</Button>)}
          <Button size="sm" variant="ghost" tone="secondary" icon="comment" aria-expanded={open} aria-label={`Comments, ${countComments(p)}`} onClick={() => setOpen(!open)}>{countComments(p) || ''}</Button>
          <span className="ms-auto flex">
            <Button size="sm" variant="ghost" tone="secondary" icon="share" iconOnly aria-label="Copy link" title="Copy link" onClick={() => void share()} />
            <Button size="sm" variant={p.saved ? 'soft' : 'ghost'} tone={p.saved ? 'primary' : 'secondary'} icon="bookmark" iconOnly aria-pressed={!!p.saved} aria-label={p.saved ? 'Remove from saved' : 'Save'} title="Save" onClick={() => toggleSaved(p.id)} />
          </span>
          <span className="sr-only">{total(p)} reactions</span>
        </div>
        {open && <div className="grid gap-4 border-t border-border p-5">{p.comments.map((x) => <CommentRow key={x.id} comment={x} post={p.id} />)}<CommentForm onSend={(t) => addComment(p.id, t)} /></div>}
      </Card>
    </article>
  );
}

function CommentRow({ comment: x, post }: { comment: Comment; post: string }) {
  const [reply, setReply] = useState(false);
  const [show, setShow] = useState(false);
  const n = x.replies?.length ?? 0;
  const body = (y: Comment) => <div className="min-w-0 rounded-card bg-surface-muted px-3.5 py-2.5"><p className="text-sm"><b className="font-medium text-fg">{y.author}</b> <time dateTime={y.at} className="text-xs text-fg-muted">{timeAgo(y.at)}</time></p><p className="text-sm break-words whitespace-pre-line text-fg">{y.text}</p></div>;
  return (
    <div className="flex gap-3">
      <Avatar name={x.author} size="sm" />
      <div className="min-w-0 flex-1">
        {body(x)}
        <div className="mt-1 flex gap-4 ps-3 text-xs font-medium">
          <button type="button" className="py-1 text-link hover:underline" onClick={() => setReply(!reply)}>Reply</button>
          {n > 0 && <button type="button" aria-expanded={show} className="py-1 text-link hover:underline" onClick={() => setShow(!show)}>{show ? 'Hide replies' : `Show ${n} ${n === 1 ? 'reply' : 'replies'}`}</button>}
        </div>
        {show && <div className="mt-2 grid gap-3">{x.replies!.map((y) => <div key={y.id} className="flex gap-3"><Avatar name={y.author} size="sm" />{body(y)}</div>)}</div>}
        {reply && <div className="mt-2"><CommentForm label={`Reply to ${x.author}`} onSend={(t) => { addComment(post, t, x.id); setReply(false); setShow(true); }} /></div>}
      </div>
    </div>
  );
}

function CommentForm({ onSend, label = 'Write a comment' }: { onSend: (text: string) => void; label?: string }) {
  const [text, setText] = useState('');
  return (
    <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; onSend(text.trim()); setText(''); }}>
      <Input aria-label={label} placeholder={label} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
      <Button type="submit" icon="send" iconOnly aria-label="Send" disabled={!text.trim()} />
    </form>
  );
}
