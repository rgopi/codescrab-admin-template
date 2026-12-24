import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input, Textarea } from '@/components/forms/Input';
import { Drawer, Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { MessageText } from '@/plugins/chat/MessageText';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { streamReply } from '@/services/assistant';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { addMessage, chat, patchChat, removeChat, removeFolder, saveFolder, searchChats, setInstructions, startChat, type Conversation, type Folder } from './data';

const PROMPTS = [
  { icon: 'list-ordered', text: 'Make a two-week plan for a small launch' },
  { icon: 'mail', text: 'Write an email that an order has shipped' },
  { icon: 'code', text: 'Show me a debounce function' },
  { icon: 'help', text: 'Explain what this chat can do' },
];
type Place = Pick<Conversation, 'folderId' | 'projectId'>;

export default function AssistantPage() {
  const state = useStore(chat);
  const dialogs = useDialogs();
  const toast = useToast();
  const [current, setCurrent] = useState<string | null>(null);
  /** Where the next new chat goes. */
  const [place, setPlace] = useState<Place>({});
  const [text, setText] = useState('');
  const [live, setLive] = useState<{ id: string; text: string } | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [notes, setNotes] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const conversation = state.conversations.find((c) => c.id === current);
  const project = state.projects.find((p) => p.id === (conversation ? conversation.projectId : place.projectId));
  const folder = state.folders.find((f) => f.id === (conversation ? conversation.folderId : place.folderId));
  const busy = !!live;

  useEffect(() => () => abort.current?.abort(), []);
  useEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [live, conversation?.messages.length, current]);

  const answer = async (id: string, attempt = 0) => {
    const c = chat.get().conversations.find((x) => x.id === id);
    if (!c) return;
    const control = new AbortController();
    abort.current = control;
    stick.current = true;
    let out = '';
    setLive({ id, text: '' });
    try {
      for await (const piece of streamReply({ messages: c.messages, instructions: chat.get().projects.find((p) => p.id === c.projectId)?.instructions, attempt, signal: control.signal })) {
        if (control.signal.aborted) break;
        out += piece;
        setLive({ id, text: out });
      }
      if (out) addMessage(id, 'assistant', out.trimEnd(), { attempt, ...(control.signal.aborted && { stopped: true }) });
    } catch {
      toast.error('No answer arrived', 'Check your connection and try again.');
    }
    if (abort.current === control) {
      abort.current = null;
      setLive(null);
    }
  };
  const send = (value = text) => {
    if (!value.trim() || busy) return;
    const id = conversation?.id ?? startChat(value, place);
    setCurrent(id);
    addMessage(id, 'user', value.trim());
    setText('');
    void answer(id);
  };
  const again = () => {
    if (!conversation || busy) return;
    const last = conversation.messages.at(-1);
    if (last?.role === 'assistant') patchChat(conversation.id, { messages: conversation.messages.slice(0, -1) });
    void answer(conversation.id, last?.role === 'assistant' ? (last.attempt ?? 0) + 1 : 0);
  };
  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('Message copied');
    } catch {
      toast.error('The message could not be copied');
    }
  };
  const open = (id: string | null, where: Place = {}) => {
    if (id !== current) abort.current?.abort();
    setCurrent(id);
    setPlace(where);
    setDrawer(false);
  };

  const name = (title: string, value = '') => dialogs.prompt({ title, label: 'Name', defaultValue: value, validate: (v) => (v.trim() ? undefined : 'Enter a name.') });
  const remove = async (c: Conversation) => {
    if (!(await dialogs.confirm({ title: `Delete "${c.title}"?`, message: 'Its messages are deleted too. This cannot be undone.', confirmLabel: 'Delete' }))) return;
    if (c.id === current) open(null);
    removeChat(c.id);
  };
  const moveTo = (c: Conversation, kind: 'folderId' | 'projectId', list: Folder[]): MenuEntry[] => [
    { id: `${kind}-none`, label: 'None', checked: !c[kind], onSelect: () => patchChat(c.id, { [kind]: undefined }) },
    ...list.map((f): MenuEntry => ({ id: f.id, label: f.name, checked: c[kind] === f.id, onSelect: () => patchChat(c.id, { [kind]: f.id }) })),
  ];
  const actions = (c: Conversation): MenuEntry[] => [
    { id: 'rename', label: 'Rename', icon: 'pencil', onSelect: async () => { const v = await name('Rename chat', c.title); if (v) patchChat(c.id, { title: v.trim() }); } },
    { id: 'pin', label: c.pinned ? 'Unpin' : 'Pin', icon: c.pinned ? 'pin-off' : 'pin', onSelect: () => patchChat(c.id, { pinned: !c.pinned }) },
    { id: 'folder', label: 'Move to folder', icon: 'folder', children: moveTo(c, 'folderId', state.folders) },
    { id: 'project', label: 'Move to project', icon: 'briefcase', children: moveTo(c, 'projectId', state.projects) },
    { id: 'archive', label: c.archived ? 'Restore' : 'Archive', icon: 'archive', onSelect: () => patchChat(c.id, { archived: !c.archived }) },
    { type: 'divider', id: 'line' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: () => void remove(c) },
  ];

  const side = <ChatList current={current} onOpen={open} actions={actions} askName={name} />;
  const messages = conversation?.messages ?? [];
  return (
    <>
      <PageHeader title="AI chat" description="A chat workspace with folders and projects. The answers are samples: no AI model is connected." />
      <div className="grid h-[calc(100dvh-14rem)] min-h-[34rem] grid-cols-[minmax(0,1fr)] overflow-hidden rounded-card border border-border bg-surface lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="hidden min-h-0 border-e border-border bg-surface-muted lg:block">{side}</div>
        <section aria-label="Conversation" className="flex min-h-0 min-w-0 flex-col">
          <header className="flex items-center gap-2 border-b border-border px-3 py-2.5 sm:px-5">
            <Button size="sm" variant="ghost" tone="secondary" icon="menu" iconOnly aria-label="Open the list of chats" className="lg:hidden" onClick={() => setDrawer(true)} />
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold text-fg">{conversation?.title ?? 'New chat'}</h2>
              {(project || folder) && <p className="truncate text-xs text-fg-muted">{[project && `Project: ${project.name}`, folder && `Folder: ${folder.name}`].filter(Boolean).join(', ')}</p>}
            </div>
            <Badge tone="warning" size="sm" className="hidden sm:inline-flex">Sample answers</Badge>
            {project && <Button size="sm" variant="ghost" icon="notebook" aria-label={`Notes of ${project.name}`} onClick={() => setNotes(project.id)}><span className="hidden sm:inline">Notes</span></Button>}
            {conversation && <Dropdown placement="bottom-end" trigger={(p) => <Button {...p} size="sm" variant="ghost" tone="secondary" icon="dots-vertical" iconOnly aria-label="Chat actions" />} items={[...actions(conversation).slice(0, -2), { id: 'clear', label: 'Clear messages', icon: 'eraser', onSelect: async () => { if (await dialogs.confirm({ title: 'Clear this chat?', message: 'All messages are removed. The chat stays in the list.', confirmLabel: 'Clear' })) { abort.current?.abort(); patchChat(conversation.id, { messages: [] }); } } }, ...actions(conversation).slice(-2)]} />}
          </header>
          <div ref={scroller} tabIndex={0} role="log" aria-label="Messages" onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }} className="min-h-0 flex-1 overflow-y-auto px-3 py-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset sm:px-6">
            <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)] gap-7">
              {!messages.length && !live && (
                <div className="grid justify-items-center py-6 text-center">
                  <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary-soft-fg"><Icon name="sparkles" size={28} /></span>
                  <p className="mt-4 text-xl font-semibold text-fg">{project ? `New chat in ${project.name}` : 'What do you want to work on?'}</p>
                  <div className="mt-6 grid w-full gap-3 sm:grid-cols-2">{PROMPTS.map((p) => <button key={p.text} type="button" onClick={() => send(p.text)} className="flex items-center gap-3 rounded-card border border-border p-4 text-start text-sm text-fg hover:border-primary"><Icon name={p.icon} size={18} className="shrink-0 text-link" />{p.text}</button>)}</div>
                </div>
              )}
              {messages.map((m, i) =>
                m.role === 'user' ? (
                  <div key={m.id} className="ms-auto max-w-[85%] rounded-card bg-primary-soft px-4 py-2.5 text-primary-soft-fg"><p className="sr-only">You</p><p className="break-words whitespace-pre-wrap">{m.text}</p></div>
                ) : (
                  <Reply key={m.id}>
                    <MessageText text={m.text} className="text-fg" />
                    <div className="mt-2 flex flex-wrap items-center gap-1">
                      {m.stopped && <span className="me-2 text-xs text-fg-muted">Stopped early</span>}
                      <Button size="xs" variant="ghost" tone="secondary" icon="copy" onClick={() => void copy(m.text)}>Copy</Button>
                      {i === messages.length - 1 && !busy && <Button size="xs" variant="ghost" tone="secondary" icon="refresh" onClick={again}>Answer again</Button>}
                    </div>
                  </Reply>
                ),
              )}
              {live && live.id === current && <Reply>{live.text ? <div aria-hidden="true"><MessageText text={live.text} className="text-fg" /></div> : <p className="animate-pulse text-fg-muted">Writing</p>}</Reply>}
              {!live && messages.at(-1)?.role === 'user' && <Button size="sm" variant="outline" icon="refresh" className="justify-self-start" onClick={again}>Get an answer</Button>}
            </div>
          </div>
          <form className="border-t border-border p-3 sm:px-6" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <div className="mx-auto flex max-w-3xl items-end gap-2">
              <Textarea
                rows={1}
                autoResize
                key={current ?? 'new'}
                aria-label="Message"
                aria-describedby="composer-hint"
                placeholder="Write a message"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  send();
                }}
                className="min-w-0 flex-1"
              />
              {busy ? <Button tone="danger" variant="outline" icon="stop" onClick={() => abort.current?.abort()}>Stop</Button> : <Button type="submit" icon="send" iconOnly aria-label="Send" disabled={!text.trim()} />}
            </div>
            <p id="composer-hint" className="mx-auto mt-1.5 max-w-3xl text-xs text-fg-muted">Enter sends. Shift and Enter starts a new line.</p>
          </form>
        </section>
      </div>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Chats" side="start"><div className="-m-2 h-full">{side}</div></Drawer>
      <Modal open={notes !== null} onClose={() => setNotes(null)} title={`Notes for ${state.projects.find((p) => p.id === notes)?.name ?? 'the project'}`} description="Sent along with every question in this project once a model is connected.">
        {notes && <NotesForm key={notes} value={state.projects.find((p) => p.id === notes)?.instructions ?? ''} onSave={(v) => { setInstructions(notes, v); setNotes(null); }} />}
      </Modal>
    </>
  );
}

function Reply({ children }: { children: ReactNode }) {
  return <div className="flex gap-3"><span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-surface-muted text-link"><Icon name="sparkles" size={16} /></span><div className="min-w-0 flex-1 pt-1"><p className="sr-only">Assistant</p>{children}</div></div>;
}

function NotesForm({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [text, setText] = useState(value);
  return <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); onSave(text); }}><Textarea aria-label="Notes" rows={5} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} /><Button type="submit" className="justify-self-end">Save</Button></form>;
}

function ChatList({ current, onOpen, actions, askName }: { current: string | null; onOpen: (id: string | null, place?: Place) => void; actions: (c: Conversation) => MenuEntry[]; askName: (title: string, value?: string) => Promise<string | null> }) {
  const state = useStore(chat);
  const dialogs = useDialogs();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string[]>(['p1', 'f1']);
  const found = searchChats(state, query);
  const active = found.filter((c) => !c.archived);
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const row = (c: Conversation) => (
    <li key={c.id} className={cn('group flex items-center rounded-control', c.id === current ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg hover:bg-surface')}>
      <button type="button" aria-current={c.id === current ? 'true' : undefined} onClick={() => onOpen(c.id)} className="min-w-0 flex-1 truncate px-2.5 py-2 text-start text-sm">{c.title}</button>
      <Dropdown placement="bottom-end" trigger={(p) => <button {...p} ref={p.ref} type="button" aria-label={`Actions for ${c.title}`} className="grid size-8 shrink-0 place-items-center rounded-control text-fg-muted hover:text-fg"><Icon name="dots-horizontal" size={15} /></button>} items={actions(c)} />
    </li>
  );
  const add = async (kind: 'folders' | 'projects') => {
    const v = await askName(kind === 'folders' ? 'New folder' : 'New project');
    if (v) { const id = saveFolder(kind, null, v.trim()); setOpen((o) => [...o, id]); }
  };
  const group = (kind: 'folders' | 'projects') => {
    const key = kind === 'folders' ? 'folderId' : 'projectId';
    const title = kind === 'folders' ? 'Folders' : 'Projects';
    return (
      <section aria-label={title}>
        <div className="flex items-center justify-between ps-2.5"><h3 className="text-xs font-semibold text-fg-muted">{title}</h3><Button size="xs" variant="ghost" tone="secondary" icon="plus" iconOnly aria-label={kind === 'folders' ? 'New folder' : 'New project'} onClick={() => void add(kind)} /></div>
        <ul>
          {state[kind].map((f) => {
            const list = active.filter((c) => c[key] === f.id);
            const isOpen = open.includes(f.id);
            return (
              <li key={f.id}>
                <div className="flex items-center rounded-control hover:bg-surface">
                  <button type="button" aria-expanded={isOpen} onClick={() => toggle(f.id)} className="flex min-w-0 flex-1 items-center gap-2 px-2.5 py-2 text-start text-sm font-medium text-fg"><Icon name="chevron-right" size={13} className={cn('shrink-0 transition-transform', isOpen ? 'rotate-90' : 'rtl:rotate-180')} /><Icon name={kind === 'folders' ? 'folder' : 'briefcase'} size={16} className="shrink-0 text-fg-muted" /><span className="truncate">{f.name}</span><span className="ms-auto text-xs font-normal text-fg-muted">{list.length}</span></button>
                  <Dropdown placement="bottom-end" trigger={(p) => <button {...p} ref={p.ref} type="button" aria-label={`Actions for ${f.name}`} className="grid size-8 shrink-0 place-items-center text-fg-muted hover:text-fg"><Icon name="dots-horizontal" size={15} /></button>} items={[
                    { id: 'new', label: 'New chat here', icon: 'plus', onSelect: () => onOpen(null, { [key]: f.id }) },
                    { id: 'rename', label: 'Rename', icon: 'pencil', onSelect: async () => { const v = await askName('Rename', f.name); if (v) saveFolder(kind, f.id, v.trim()); } },
                    { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: async () => { if (await dialogs.confirm({ title: `Delete "${f.name}"?`, message: 'Its chats are kept and move out of it.', confirmLabel: 'Delete' })) removeFolder(kind, f.id); } },
                  ]} />
                </div>
                {isOpen && <ul className="ms-5 border-s border-border ps-1.5">{list.length ? list.map(row) : <li className="px-2.5 py-1.5 text-xs text-fg-muted">No chats yet</li>}</ul>}
              </li>
            );
          })}
        </ul>
      </section>
    );
  };
  const pinned = active.filter((c) => c.pinned);
  const recent = active.filter((c) => !c.pinned && !c.folderId && !c.projectId);
  const archived = found.filter((c) => c.archived);
  const plain = (title: string, list: Conversation[]) => list.length > 0 && <section aria-label={title}><h3 className="px-2.5 pb-1 text-xs font-semibold text-fg-muted">{title}</h3><ul>{list.map(row)}</ul></section>;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="grid gap-2 p-3">
        <Button block icon="plus" onClick={() => onOpen(null)}>New chat</Button>
        <Input size="sm" type="search" icon="search" placeholder="Search chats" aria-label="Search chats" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <nav aria-label="Chats" className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-2 pb-4">
        {query.trim() ? (found.length ? plain('Results', found) : <p className="px-2.5 text-sm text-fg-muted">No chat matches your search.</p>) : (
          <>
            {plain('Pinned', pinned)}
            {group('projects')}
            {group('folders')}
            {plain('Recent', recent)}
            {archived.length > 0 && <details><summary className="cursor-pointer px-2.5 py-1 text-xs font-semibold text-fg-muted">Archived ({archived.length})</summary><ul>{archived.map(row)}</ul></details>}
          </>
        )}
      </nav>
    </div>
  );
}
