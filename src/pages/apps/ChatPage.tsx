import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

interface Msg {
  id: string;
  from: string;
  text: string;
  at: Date;
  file?: string;
}
interface Conv {
  id: string;
  name: string;
  group?: string[];
  online: boolean;
  unread: number;
  messages: Msg[];
}
const ME = 'Gopi Ram';
const t = (d: number, h: number, m: number) => new Date(2026, 11, 16 - d, h, m);
const INITIAL: Conv[] = [
  { id: 'c1', name: 'Meera Iyer', online: true, unread: 2, messages: [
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
const last = (c: Conv) => c.messages[c.messages.length - 1]!;

export default function ChatPage() {
  const [convs, setConvs] = useState(INITIAL);
  const [active, setActive] = useState<string | null>('c1');
  const [q, setQ] = useState('');
  const [text, setText] = useState('');
  const [typing, setTyping] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const conv = convs.find((c) => c.id === active);
  const list = useMemo(() => convs.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => +last(b).at - +last(a).at), [convs, q]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [conv?.messages.length, typing, active]);
  const open = (id: string) => {
    setActive(id);
    setConvs((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };
  const push = (id: string, m: Msg) => setConvs((l) => l.map((c) => (c.id === id ? { ...c, messages: [...c.messages, m] } : c)));
  const send = (file?: string) => {
    if (!conv || (!text.trim() && !file)) return;
    const id = conv.id;
    push(id, { id: `${Date.now()}`, from: ME, text: file ? '' : text.trim(), at: new Date(), file });
    setText('');
    const who = conv.group ? conv.group[1]! : conv.name;
    setTimeout(() => setTyping(who), 600);
    setTimeout(() => {
      setTyping(null);
      push(id, { id: `${Date.now()}r`, from: who, text: REPLIES[Math.floor(Math.random() * REPLIES.length)]!, at: new Date() });
    }, 2000);
  };

  return (
    <>
      <PageHeader title="Chat" description="Direct messages and team channels." breadcrumbs={[{ label: 'Apps' }, { label: 'Chat' }]} />
      <div className="grid h-[calc(100vh-15rem)] min-h-[32rem] overflow-hidden rounded-card border border-border bg-surface md:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className={cn('flex min-h-0 flex-col border-border md:border-e', conv && 'hidden md:flex')} aria-label="Conversations">
          <div className="border-b border-border p-3">
            <Input icon="search" aria-label="Search conversations" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} size="sm" />
          </div>
          <ul className="min-h-0 flex-1 overflow-y-auto">
            {list.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => open(c.id)} aria-current={active === c.id ? 'true' : undefined} className={cn('flex w-full items-center gap-3 px-3 py-3 text-start', active === c.id ? 'bg-primary-soft' : 'hover:bg-surface-muted')}>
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
                      <span className="text-xs text-fg-subtle">{time(last(c).at)}</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="flex-1 truncate text-xs text-fg-muted">{last(c).from === ME ? 'You: ' : c.group ? `${last(c).from.split(' ')[0]}: ` : ''}{last(c).file ? '📎 File' : last(c).text}</span>
                      {c.unread > 0 && <Badge size="sm" tone="primary">{c.unread}</Badge>}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
        {conv ? (
          <section className="flex min-h-0 flex-col" aria-label={`Conversation with ${conv.name}`}>
            <header className="flex items-center gap-3 border-b border-border px-4 py-3">
              <Button size="sm" variant="ghost" icon="arrow-left" aria-label="Back to conversations" className="md:hidden" onClick={() => setActive(null)} />
              {conv.group ? (
                <span className="grid size-9 place-items-center rounded-full bg-info-soft text-info-soft-fg"><Icon name="users" size={16} /></span>
              ) : (
                <Avatar name={conv.name} size="sm" status={conv.online ? 'online' : 'offline'} />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-fg">{conv.name}</p>
                <p className="truncate text-xs text-fg-muted">{conv.group ? `${conv.group.length} members` : conv.online ? 'Online' : 'Offline'}</p>
              </div>
              <Button size="sm" variant="ghost" icon="phone" aria-label="Voice call" />
              <Button size="sm" variant="ghost" icon="video" aria-label="Video call" />
            </header>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" role="log" aria-live="polite">
              {conv.messages.map((m) => {
                const mine = m.from === ME;
                return (
                  <div key={m.id} className={cn('flex items-end gap-2', mine && 'flex-row-reverse')}>
                    {!mine && <Avatar name={m.from} size="xs" />}
                    <div className={cn('max-w-[75%] rounded-2xl px-3 py-2 text-sm', mine ? 'rounded-ee-sm bg-primary text-on-primary' : 'rounded-es-sm bg-surface-muted text-fg')}>
                      {conv.group && !mine && <p className="mb-0.5 text-xs font-semibold opacity-80">{m.from}</p>}
                      {m.file ? (
                        <p className="flex items-center gap-2"><Icon name="paperclip" size={14} />{m.file}</p>
                      ) : (
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                      )}
                      <p className={cn('mt-0.5 text-[0.6875rem]', mine ? 'text-on-primary/75 text-end' : 'text-fg-subtle')}>{time(m.at)}</p>
                    </div>
                  </div>
                );
              })}
              {typing && (
                <p className="flex items-center gap-2 text-xs text-fg-muted">
                  <span className="flex gap-0.5" aria-hidden="true">
                    {[0, 1, 2].map((i) => <span key={i} className="size-1.5 animate-bounce rounded-full bg-fg-subtle" style={{ animationDelay: `${i * 120}ms` }} />)}
                  </span>
                  {typing} is typing…
                </p>
              )}
              <div ref={endRef} />
            </div>
            <form
              className="flex items-center gap-2 border-t border-border p-3"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <input ref={fileRef} type="file" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) send(f.name); e.target.value = ''; }} />
              <Button type="button" variant="ghost" icon="paperclip" aria-label="Attach a file" onClick={() => fileRef.current?.click()} />
              <Input aria-label="Message" placeholder={`Message ${conv.name}`} value={text} onChange={(e) => setText(e.target.value)} className="flex-1" autoComplete="off" />
              <Button type="submit" icon="send" aria-label="Send" disabled={!text.trim()} />
            </form>
          </section>
        ) : (
          <div className="hidden place-items-center text-sm text-fg-muted md:grid">Pick a conversation</div>
        )}
      </div>
    </>
  );
}
