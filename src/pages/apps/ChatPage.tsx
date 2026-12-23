import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Highlight } from '@/components/data/Highlight';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { downloadFile } from '@/plugins/datatable/exporters';
import { cn } from '@/utilities/cn';
import { exportConversation, findMessages, ME, type ChatFormat, type Conv, type Msg } from './chatConversation';

const t = (d: number, h: number, m: number) => new Date(2026, 11, 16 - d, h, m);
const INITIAL: Conv[] = [
  { id: 'c1', name: 'Meera Iyer', online: true, unread: 0, messages: [
    { id: 'a', from: ME, text: 'The new product photos are in the shared folder.', at: t(2, 17, 45) },
    { id: 'b', from: 'Meera Iyer', text: 'Thanks! I will use them in the homepage banner.', at: t(1, 11, 5) },
    { id: '1', from: 'Meera Iyer', text: 'Morning! Did you get a chance to look at the homepage designs?', at: t(0, 9, 12) },
    { id: '2', from: ME, text: 'Opening them now ☕', at: t(0, 9, 20) },
    { id: '3', from: 'Meera Iyer', text: 'Great. The checkout part is the one I need feedback on.', at: t(0, 10, 2) },
    { id: '4', from: 'Meera Iyer', text: 'Here is the export', at: t(0, 10, 3), file: 'checkout-v3.png' },
  ] },
  { id: 'c2', name: 'Fulfilment team', group: ['Gopi Ram', 'Ananya Rao', 'Karthik Subramanian', 'Harish Gowda'], online: true, unread: 5, messages: [
    { id: '1', from: 'Ananya Rao', text: '38 orders are waiting for pickup at Bhiwandi.', at: t(0, 8, 40) },
    { id: '2', from: 'Karthik Subramanian', text: 'Swift Couriers van is 20 minutes away.', at: t(0, 8, 52) },
    { id: '3', from: 'Harish Gowda', text: 'Packed the Bloom Weddings favours. 640 boxes, 12 cartons.', at: t(0, 9, 30) },
  ] },
  { id: 'c3', name: 'Rohan Mehta', online: false, unread: 0, messages: [
    { id: '1', from: 'Rohan Mehta', text: 'GSTR-1 is filed. Sharing the ARN by email.', at: t(0, 8, 5) },
    { id: '2', from: ME, text: 'Thanks Rohan 👍', at: t(0, 8, 9) },
  ] },
  { id: 'c4', name: 'Kabir Singh', online: true, unread: 0, messages: [{ id: '1', from: 'Kabir Singh', text: 'Can we do 12% for Nexa? They are ordering 1,500 hampers.', at: t(1, 16, 30) }] },
  { id: 'c5', name: 'Marketing', group: ['Gopi Ram', 'Ishita Banerjee', 'Sneha Kulkarni'], online: false, unread: 0, messages: [{ id: '1', from: 'Ishita Banerjee', text: 'Year-end sale creatives are live in the folder.', at: t(1, 12, 10) }] },
  { id: 'c6', name: 'Pooja Nambiar', online: false, unread: 0, messages: [{ id: '1', from: 'Pooja Nambiar', text: 'Support summary sent. Delivery-date questions are up again.', at: t(2, 18, 0) }] },
];
const REPLIES = ['Sounds good!', 'On it.', 'Let me check and get back to you.', 'Thanks, noted.', 'Perfect 👌'];
const time = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const TODAY = new Date(2026, 11, 16);
/** Whole days before the demo's "today" (or the real one for messages sent now). */
const daysAgo = (d: Date) => {
  const start = (x: Date) => +new Date(x.getFullYear(), x.getMonth(), x.getDate());
  const now = new Date();
  if (start(d) === start(now)) return 0;
  return Math.round((start(TODAY) - start(d)) / 86_400_000);
};
const dayLabel = (d: Date) => {
  const n = daysAgo(d);
  return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
};
const stamp = (d: Date) => (daysAgo(d) === 0 ? time(d) : daysAgo(d) === 1 ? 'Yesterday' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }));
const length = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const EMOJI = [
  ['😀', 'grinning face'], ['😊', 'smiling face'], ['😂', 'tears of joy'], ['😍', 'heart eyes'], ['🤔', 'thinking'], ['😅', 'relieved laugh'], ['😢', 'crying'], ['😎', 'sunglasses'],
  ['👍', 'thumbs up'], ['👎', 'thumbs down'], ['👏', 'clapping'], ['🙏', 'folded hands'], ['👌', 'OK hand'], ['💪', 'strong arm'], ['❤️', 'heart'], ['🎉', 'party popper'],
  ['🔥', 'fire'], ['✅', 'check mark'], ['⭐', 'star'], ['☕', 'coffee'], ['📦', 'package'], ['🚚', 'delivery truck'], ['📅', 'calendar'], ['💡', 'light bulb'],
];
/** Undefined after the conversation was cleared. */
const last = (c: Conv): Msg | undefined => c.messages[c.messages.length - 1];
const preview = (c: Conv) => {
  const m = last(c);
  if (!m) return 'No messages';
  const who = m.system ? '' : m.from === ME ? 'You: ' : c.group ? `${m.from.split(' ')[0]}: ` : '';
  return who + (m.file ? '📎 File' : m.text);
};

export default function ChatPage() {
  const [convs, setConvs] = useState(INITIAL);
  const [active, setActive] = useState<string | null>('c1');
  const [q, setQ] = useState('');
  const [text, setText] = useState('');
  const [typing, setTyping] = useState<{ id: string; who: string } | null>(null);
  const [emoji, setEmoji] = useState(false);
  const [call, setCall] = useState<{ kind: 'Voice' | 'Video'; seconds: number; muted: boolean } | null>(null);
  const [find, setFind] = useState<{ query: string; at: number } | null>(null);
  const [clearing, setClearing] = useState<Conv | null>(null);
  const toast = useToast();
  /** One notice at a time: a stack of them would cover the options button. */
  const notice = useRef(0);
  const notify = (tone: 'success' | 'info', title: string, text: string) => {
    toast.dismiss(notice.current);
    notice.current = toast[tone](title, text);
  };
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const logRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const findRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const convsRef = useRef(convs);
  convsRef.current = convs;
  const conv = convs.find((c) => c.id === active);
  const hits = useMemo(() => (find && conv ? findMessages(conv.messages, find.query) : []), [find, conv]);
  const hit = hits[find ? Math.min(find.at, hits.length - 1) : -1];
  const list = useMemo(() => convs.filter((c) => !q.trim() || [c.name, ...(c.group ?? []), ...c.messages.map((m) => m.text)].some((v) => v.toLowerCase().includes(q.trim().toLowerCase()))).sort((a, b) => +(last(b)?.at ?? 0) - +(last(a)?.at ?? 0)), [convs, q]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [conv?.messages.length, typing, active]);
  const inCall = !!call;
  useEffect(() => {
    if (!inCall) return;
    const timer = setInterval(() => setCall((c) => c && { ...c, seconds: c.seconds + 1 }), 1000);
    return () => clearInterval(timer);
  }, [inCall]);
  useEffect(() => {
    if (hit) logRef.current?.querySelector(`[data-message="${CSS.escape(hit)}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [hit]);
  const change = (id: string, patch: Partial<Conv>) => setConvs((l) => l.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const step = (by: 1 | -1) => hits.length && setFind((f) => f && { ...f, at: (Math.min(f.at, hits.length - 1) + by + hits.length) % hits.length });
  const openFind = () => {
    // Starts at the newest match, like the rest of the conversation.
    setFind((f) => f ?? { query: '', at: 0 });
    // The menu gives the focus back to its button first.
    setTimeout(() => findRef.current?.focus(), 0);
  };
  const closeChat = () => {
    const id = active;
    setActive(null);
    setFind(null);
    setEmoji(false);
    setTimeout(() => listRef.current?.querySelector<HTMLElement>(`[data-conversation="${id}"]`)?.focus(), 0);
  };
  const exportChat = (c: Conv, format: ChatFormat) => {
    const file = exportConversation(c, format);
    downloadFile(file.name, file.content, file.type);
    notify('success', 'Conversation exported', file.name);
  };
  const clearChat = () => {
    if (!clearing) return;
    for (const m of clearing.messages) if (m.image) URL.revokeObjectURL(m.image);
    change(clearing.id, { messages: [], unread: 0 });
    notify('success', 'Conversation cleared', clearing.name);
    if (clearing.id === active) setFind(null);
    setClearing(null);
  };
  /** Same actions in the open conversation and in the list; search and close need an open one. */
  const menu = (c: Conv, opened: boolean): MenuEntry[] => {
    const empty = !c.messages.length;
    return [
      ...(opened ? [{ id: 'find', label: 'Search in conversation', icon: 'search', disabled: empty, onSelect: openFind }] : []),
      c.unread
        ? { id: 'read', label: 'Mark as read', icon: 'mail-open', onSelect: () => change(c.id, { unread: 0 }) }
        : { id: 'unread', label: 'Mark as unread', icon: 'mail', onSelect: () => change(c.id, { unread: 1 }) },
      {
        id: 'mute',
        label: c.muted ? 'Unmute notifications' : 'Mute notifications',
        icon: c.muted ? 'bell' : 'bell-off',
        onSelect: () => {
          change(c.id, { muted: !c.muted });
          notify('info', c.muted ? 'Notifications are on' : 'Notifications are muted', c.name);
        },
      },
      { type: 'divider', id: 'd1' },
      { type: 'label', id: 'export', label: 'Export conversation' },
      { id: 'json', label: 'JSON', icon: 'file-json', disabled: empty, onSelect: () => exportChat(c, 'json') },
      { id: 'txt', label: 'Text (TXT)', icon: 'file-text', disabled: empty, onSelect: () => exportChat(c, 'txt') },
      { id: 'csv', label: 'CSV', icon: 'file-csv', disabled: empty, onSelect: () => exportChat(c, 'csv') },
      { type: 'divider', id: 'd2' },
      { id: 'clear', label: 'Clear conversation', icon: 'eraser', danger: true, disabled: empty, onSelect: () => setClearing(c) },
      ...(opened ? [{ id: 'close', label: 'Close chat', icon: 'close', onSelect: closeChat }] : []),
    ];
  };
  const open = (id: string) => {
    setActive(id);
    setEmoji(false);
    if (id !== active) setFind(null);
    setConvs((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };
  const push = (id: string, m: Msg) => setConvs((l) => l.map((c) => (c.id === id ? { ...c, messages: [...c.messages, m] } : c)));
  const send = (file?: File) => {
    if (!conv || (!text.trim() && !file)) return;
    const id = conv.id;
    push(id, { id: `${Date.now()}`, from: ME, text: file ? '' : text.trim(), at: new Date(), file: file?.name, image: file?.type.startsWith('image/') ? URL.createObjectURL(file) : undefined });
    if (!file) setText('');
    setEmoji(false);
    // Scripted reply, so the demo shows the typing line and unread badges.
    const who = conv.group ? conv.group[1]! : conv.name;
    setTimeout(() => setTyping({ id, who }), 600);
    setTimeout(() => {
      setTyping(null);
      const reply = REPLIES[Math.floor(Math.random() * REPLIES.length)]!;
      push(id, { id: `${Date.now()}r`, from: who, text: reply, at: new Date() });
      if (activeRef.current === id) return;
      setConvs((l) => l.map((c) => (c.id === id ? { ...c, unread: c.unread + 1 } : c)));
      const target = convsRef.current.find((c) => c.id === id);
      if (target && !target.muted) notify('info', `New message in ${target.name}`, `${who}: ${reply}`);
    }, 2000);
  };
  const insert = (e: string) => {
    const el = boxRef.current;
    const at = el?.selectionStart ?? text.length;
    setText(text.slice(0, at) + e + text.slice(el?.selectionEnd ?? at));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(at + e.length, at + e.length);
    });
  };
  const endCall = () => {
    if (call && conv) push(conv.id, { id: `${Date.now()}c`, from: ME, text: `Demo ${call.kind.toLowerCase()} call, ${length(call.seconds)}`, at: new Date(), system: true });
    setCall(null);
  };

  return (
    <>
      <PageHeader title="Chat" description="Direct messages and team channels. The people are fictional and replies are scripted." breadcrumbs={[{ label: 'Applications' }, { label: 'Chat' }, { label: 'Full page' }]} />
      <div className="grid h-[calc(100vh-15rem)] min-h-[32rem] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-card border border-border bg-surface md:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className={cn('flex min-h-0 flex-col border-border md:border-e', conv && 'hidden md:flex')} aria-label="Conversations">
          <div className="border-b border-border p-3">
            <Input icon="search" aria-label="Search people and messages" type="search" placeholder="Search people and messages" value={q} onChange={(e) => setQ(e.target.value)} size="sm" />
          </div>
          <ul ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
            {list.map((c) => (
              <li key={c.id} className={cn('flex items-center pe-1', active === c.id ? 'bg-primary-soft' : 'hover:bg-surface-muted')}>
                <button type="button" data-conversation={c.id} onClick={() => open(c.id)} aria-current={active === c.id ? 'true' : undefined} className="flex min-w-0 flex-1 items-center gap-3 py-3 ps-3 pe-1 text-start">
                  {c.group ? (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-info-soft text-info-soft-fg">
                      <Icon name="users" size={18} />
                    </span>
                  ) : (
                    <Avatar name={c.name} status={c.online ? 'online' : 'offline'} />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cn('flex-1 truncate text-sm', c.unread ? 'font-semibold text-fg' : 'font-medium text-fg')}>{c.name}</span>
                      {c.muted && <><Icon name="bell-off" size={13} className="shrink-0 text-fg-subtle" /><span className="sr-only">Muted</span></>}
                      {last(c) && <span className="text-xs text-fg-subtle">{stamp(last(c)!.at)}</span>}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="flex-1 truncate text-xs text-fg-muted">{preview(c)}</span>
                      {c.unread > 0 && <Badge size="sm" variant="solid" tone={c.muted ? 'secondary' : 'primary'}>{c.unread}<span className="sr-only"> unread</span></Badge>}
                    </span>
                  </span>
                </button>
                <Dropdown placement="bottom-end" items={menu(c, false)} trigger={(p) => <Button size="xs" variant="ghost" tone="secondary" icon="dots-vertical" aria-label={`Options for ${c.name}`} {...p} />} />
              </li>
            ))}
          </ul>
          {!list.length && <EmptyState compact icon="search" title="No conversations found" description="Try another name or word." actions={<Button size="sm" variant="outline" tone="secondary" onClick={() => setQ('')}>Clear search</Button>} />}
        </aside>
        {conv ? (
          <section className="flex min-h-0 flex-col" aria-label={`Conversation with ${conv.name}`}>
            <header className="flex items-center gap-3 border-b border-border px-4 py-3 max-sm:gap-2 max-sm:px-2">
              <Button size="sm" variant="ghost" icon="arrow-left" aria-label="Back to conversations" className="md:hidden" onClick={() => setActive(null)} />
              {conv.group ? (
                <span className="grid size-9 place-items-center rounded-full bg-info-soft text-info-soft-fg"><Icon name="users" size={16} /></span>
              ) : (
                <Avatar name={conv.name} size="sm" status={conv.online ? 'online' : 'offline'} />
              )}
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 font-medium text-fg">
                  <span className="truncate">{conv.name}</span>
                  {conv.muted && <><Icon name="bell-off" size={14} className="shrink-0 text-fg-subtle" /><span className="sr-only">Muted</span></>}
                </p>
                <p className="truncate text-xs text-fg-muted">{conv.group ? `${conv.group.length} members` : conv.online ? 'Online' : 'Offline'}</p>
              </div>
              <div className="flex shrink-0 items-center">
                <Button size="sm" variant="ghost" icon="phone" aria-label="Start a demo voice call" onClick={() => setCall({ kind: 'Voice', seconds: 0, muted: false })} />
                <Button size="sm" variant="ghost" icon="video" aria-label="Start a demo video call" onClick={() => setCall({ kind: 'Video', seconds: 0, muted: false })} />
                <Dropdown placement="bottom-end" items={menu(conv, true)} trigger={(p) => <Button size="sm" variant="ghost" icon="dots-vertical" aria-label="Conversation options" {...p} />} />
              </div>
            </header>
            {find && (
              <div
                role="search"
                aria-label={`Search the conversation with ${conv.name}`}
                className="flex items-center gap-1 border-b border-border bg-surface-muted/50 px-3 py-2"
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setFind(null);
                    boxRef.current?.focus();
                  } else if (e.key === 'Enter' && e.target === findRef.current) {
                    e.preventDefault();
                    step(e.shiftKey ? 1 : -1);
                  }
                }}
              >
                <Input ref={findRef} size="sm" type="search" icon="search" aria-label="Words to find" placeholder="Find in this conversation" value={find.query} onChange={(e) => setFind({ query: e.target.value, at: Number.MAX_SAFE_INTEGER })} className="min-w-0 flex-1" />
                <span role="status" className="shrink-0 px-1 text-xs tabular-nums text-fg-muted">
                  {!find.query.trim() ? '' : hits.length ? `${Math.min(find.at, hits.length - 1) + 1} of ${hits.length}` : 'No matches'}
                </span>
                <Button size="sm" variant="ghost" icon="chevron-up" aria-label="Previous match" disabled={hits.length < 2} onClick={() => step(-1)} />
                <Button size="sm" variant="ghost" icon="chevron-down" aria-label="Next match" disabled={hits.length < 2} onClick={() => step(1)} />
                <Button size="sm" variant="ghost" icon="close" aria-label="Close search" onClick={() => setFind(null)} />
              </div>
            )}
            <div ref={logRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" role="log" aria-live="polite" aria-label="Messages" tabIndex={0}>
              {!conv.messages.length && <EmptyState compact icon="chat" title="No messages" description="Write the first message below." />}
              {conv.messages.map((m, i) => {
                const mine = m.from === ME;
                const words = find?.query.trim() ? [find.query.trim()] : [];
                const mark = mine ? 'bg-on-primary text-primary' : undefined;
                const prev = conv.messages[i - 1];
                const newDay = !prev || dayLabel(prev.at) !== dayLabel(m.at);
                return (
                  <Fragment key={m.id}>
                  {newDay && (
                    <p className="flex items-center gap-3 py-1 text-xs font-medium text-fg-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">{dayLabel(m.at)}</p>
                  )}
                  {m.system ? <p className="text-center text-xs text-fg-muted">{m.text}</p> : <div data-message={m.id} className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
                    {!mine && <Avatar name={m.from} size="xs" />}
                    <div className={cn('max-w-[75%] rounded-2xl px-3 py-2 text-sm', mine ? 'rounded-ee-sm bg-primary text-on-primary' : 'rounded-es-sm bg-surface-muted text-fg', m.id === hit && 'ring-2 ring-warning ring-offset-2 ring-offset-surface')}>
                      {conv.group && !mine && <p className="mb-0.5 text-xs font-semibold opacity-80">{m.from}</p>}
                      {m.image && <img src={m.image} alt={m.file} className="mb-1 max-h-48 rounded-lg" />}
                      {m.file ? (
                        <p className="flex items-center gap-2"><Icon name="paperclip" size={14} /><span><Highlight text={m.file} words={words} className={mark} /></span></p>
                      ) : (
                        <p className="whitespace-pre-wrap break-words"><Highlight text={m.text} words={words} className={mark} /></p>
                      )}
                      <p className={cn('mt-0.5 text-[0.6875rem]', mine ? 'text-on-primary/75 text-end' : 'text-fg-subtle')}>{time(m.at)}</p>
                    </div>
                  </div>}
                  </Fragment>
                );
              })}
              {typing?.id === conv.id && (
                <p className="flex items-center gap-2 text-xs text-fg-muted">
                  <span className="flex gap-0.5" aria-hidden="true">
                    {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-fg-subtle" style={{ animationDelay: `${i * 120}ms` }} />)}
                  </span>
                  {typing.who} is typing…
                </p>
              )}
            </div>
            <form
              className="relative border-t border-border p-3"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
              onKeyDown={(e) => e.key === 'Escape' && setEmoji(false)}
            >
              {emoji && (
                <div role="group" aria-label="Emoji" className="absolute start-3 bottom-full z-10 mb-2 grid grid-cols-8 gap-1 rounded-card border border-border bg-surface-raised p-2 shadow-popover">
                  {EMOJI.map(([e, name]) => (
                    <button key={e} type="button" aria-label={name} onClick={() => insert(e!)} className="grid size-8 place-items-center rounded-control text-lg hover:bg-surface-muted">
                      {e}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex items-end gap-1.5">
                <input
                  ref={fileRef}
                  type="file"
                  hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f && f.size > 10 * 1024 * 1024) toast.error('File is too large', 'Choose a file up to 10 MB.');
                    else if (f) send(f);
                    e.target.value = '';
                  }}
                />
                <Button type="button" variant="ghost" icon="paperclip" aria-label="Attach a file" onClick={() => fileRef.current?.click()} />
                <Button type="button" variant="ghost" icon="smile" aria-label="Insert an emoji" aria-expanded={emoji} onClick={() => setEmoji(!emoji)} />
                <textarea
                  ref={boxRef}
                  rows={1}
                  aria-label={`Message ${conv.name}`}
                  aria-describedby="chat-hint"
                  placeholder={`Message ${conv.name}`}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    send();
                  }}
                  className="field-sizing-content max-h-36 min-h-10 min-w-0 flex-1 resize-none rounded-control border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:ring-3 focus:ring-ring/30 focus:outline-none"
                />
                <Button type="submit" icon="send" aria-label="Send" disabled={!text.trim()} />
              </div>
              <p id="chat-hint" className="mt-1 text-xs text-fg-subtle max-sm:hidden">
                Enter sends, Shift+Enter starts a new line. Files stay in your browser.
              </p>
            </form>
          </section>
        ) : (
          <div className="hidden place-items-center md:grid">
            <EmptyState compact icon="chat" title="No chat is open" description="Pick a conversation to read it." />
          </div>
        )}
      </div>
      <Modal
        open={!!clearing}
        onClose={() => setClearing(null)}
        size="sm"
        title="Clear this conversation?"
        description={clearing ? `All ${clearing.messages.length} messages with ${clearing.name} will be removed for you. This cannot be undone, so export them first if you need a copy.` : undefined}
        footer={
          <>
            <Button variant="outline" tone="secondary" data-autofocus onClick={() => setClearing(null)}>Cancel</Button>
            <Button tone="danger" icon="eraser" onClick={clearChat}>Clear conversation</Button>
          </>
        }
      />
      <Modal
        open={!!call}
        onClose={endCall}
        size="sm"
        title={`Demo ${call?.kind.toLowerCase()} call`}
        description="This shows the screen only. No call is placed."
        footer={
          <>
            <Button variant="outline" tone="secondary" icon={call?.muted ? 'volume-x' : 'volume-2'} aria-pressed={call?.muted} onClick={() => setCall((c) => c && { ...c, muted: !c.muted })}>
              {call?.muted ? 'Unmute' : 'Mute'}
            </Button>
            <Button tone="danger" icon="phone" onClick={endCall}>End call</Button>
          </>
        }
      >
        <div className="grid justify-items-center gap-3 py-4">
          <Avatar name={conv?.name ?? ''} size="2xl" />
          <p className="text-lg font-semibold text-fg">{conv?.name}</p>
          <p className="text-sm tabular-nums text-fg-muted" role="timer">{length(call?.seconds ?? 0)}{call?.muted && ' · muted'}</p>
        </div>
      </Modal>
    </>
  );
}
