import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Badge } from '@/components/feedback/Feedback';
import { Portal } from '@/components/overlays/Portal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface ChatWidgetMessage {
  id: string;
  from: 'user' | 'bot';
  text: string;
  at: Date;
}
export interface ChatWidgetReply {
  text: string;
  /** Quick replies offered under the answer. */
  suggestions?: string[];
}

export type ChatWidgetState = 'closed' | 'open' | 'minimized';

export interface ChatWidgetProps {
  title?: string;
  /** Line under the title. Say clearly when no real agent answers. */
  subtitle?: string;
  /** Label next to the title, e.g. "Demo". */
  tag?: string;
  /** First message in the history. */
  welcome: string;
  suggestions?: string[];
  /** Produces the answer. Return a string, or a promise from your own API. */
  respond: (text: string) => ChatWidgetReply | Promise<ChatWidgetReply>;
  /** Shortest time the typing indicator shows, in ms. */
  typingDelay?: number;
  /** Controlled state; leave out to let the widget manage itself. */
  state?: ChatWidgetState;
  onStateChange?: (state: ChatWidgetState) => void;
  /** Messages counted as unread before the first opening. */
  initialUnread?: number;
  /** Small print under the composer. */
  footnote?: ReactNode;
}

const clock = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

/**
 * Floating support chat in the bottom corner: launcher with an unread badge,
 * panel with history, typing indicator, quick replies and a composer.
 * Minimize keeps a title bar on screen; close returns to the launcher.
 */
export function ChatWidget({ title = 'Help assistant', subtitle, tag, welcome, suggestions = [], respond, typingDelay = 900, state: controlled, onStateChange, initialUnread = 1, footnote }: ChatWidgetProps) {
  const [inner, setInner] = useState<ChatWidgetState>('closed');
  const state = controlled ?? inner;
  const [messages, setMessages] = useState<ChatWidgetMessage[]>(() => [{ id: 'welcome', from: 'bot', text: welcome, at: new Date() }]);
  const [quick, setQuick] = useState(suggestions);
  const [typing, setTyping] = useState(false);
  const [unread, setUnread] = useState(initialUnread);
  const [text, setText] = useState('');
  const seq = useRef(0);
  const live = useRef(true);
  const stateRef = useRef(state);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const panelId = useId();

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  const previous = useRef(state);
  useEffect(() => {
    stateRef.current = state;
    if (state === 'open') {
      setUnread(0);
      field.current?.focus({ preventScroll: true });
    } else if (previous.current !== 'closed' && state === 'closed') launcher.current?.focus({ preventScroll: true });
    previous.current = state;
  }, [state]);
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight });
  }, [messages.length, typing, state]);

  const go = (s: ChatWidgetState) => {
    setInner(s);
    onStateChange?.(s);
  };
  const add = useCallback((from: ChatWidgetMessage['from'], body: string) => setMessages((l) => [...l, { id: `m${++seq.current}`, from, text: body, at: new Date() }]), []);

  const send = async (body: string) => {
    const value = body.trim();
    if (!value || typing) return;
    add('user', value);
    setText('');
    setQuick([]);
    setTyping(true);
    let reply: ChatWidgetReply;
    try {
      [reply] = await Promise.all([respond(value), new Promise((r) => setTimeout(r, typingDelay))]);
    } catch {
      reply = { text: 'The message could not be sent. Try again in a moment.' };
    }
    if (!live.current) return;
    setTyping(false);
    add('bot', reply.text);
    setQuick(reply.suggestions ?? []);
    if (stateRef.current !== 'open') setUnread((n) => n + 1);
  };

  const iconBtn = 'grid size-8 place-items-center rounded-control text-on-primary hover:bg-on-primary/15 focus-visible:outline-on-primary';
  return (
    <Portal>
      {state === 'closed' ? (
        <button
          ref={launcher}
          type="button"
          onClick={() => go('open')}
          aria-label={unread ? `Open chat, ${unread} unread` : 'Open chat'}
          className="fixed end-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 animate-scale-in place-items-center rounded-full bg-primary text-on-primary shadow-popover transition hover:brightness-110 print:hidden sm:end-6 sm:bottom-6"
        >
          <Icon name="chat" size={26} />
          {unread > 0 && <span className="absolute -end-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-danger px-1 text-xs font-semibold text-on-danger ring-2 ring-page">{unread}</span>}
        </button>
      ) : (
        <section
          id={panelId}
          role="dialog"
          aria-labelledby={titleId}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              go('closed');
            }
          }}
          className={cn(
            'fixed end-2 bottom-2 z-40 flex w-[min(23rem,calc(100vw-1rem))] animate-slide-up flex-col overflow-hidden rounded-card border border-border bg-surface shadow-popover print:hidden sm:end-6 sm:bottom-6',
            state === 'open' && 'h-[min(34rem,calc(100dvh-1rem))] sm:h-[min(34rem,calc(100dvh-6rem))]',
          )}
        >
          <header className="flex items-center gap-3 bg-primary px-4 py-3 text-on-primary">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-on-primary/15">
              <Icon name="headset" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id={titleId} className="flex items-center gap-2 truncate text-sm font-semibold">
                {title}
                {tag && <span className="rounded-full bg-on-primary px-2 py-px text-[0.6875rem] text-primary">{tag}</span>}
                {state === 'minimized' && unread > 0 && <Badge size="sm" tone="danger" variant="solid">{unread}</Badge>}
              </h2>
              {subtitle && <p className="truncate text-xs">{subtitle}</p>}
            </div>
            <button type="button" className={iconBtn} aria-label={state === 'open' ? 'Minimize chat' : 'Restore chat'} aria-expanded={state === 'open'} onClick={() => go(state === 'open' ? 'minimized' : 'open')}>
              <Icon name={state === 'open' ? 'minus' : 'chevron-up'} size={18} />
            </button>
            <button type="button" className={iconBtn} aria-label="Close chat" onClick={() => go('closed')}>
              <Icon name="close" size={18} />
            </button>
          </header>
          {state === 'open' && (
            <>
              <div ref={log} role="log" aria-label="Messages" tabIndex={0} className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                {messages.map((m) => (
                  <div key={m.id} className={cn('flex flex-col', m.from === 'user' ? 'items-end' : 'items-start')}>
                    <p className={cn('max-w-[85%] rounded-2xl px-3 py-2 text-sm break-words whitespace-pre-wrap', m.from === 'user' ? 'rounded-ee-sm bg-primary text-on-primary' : 'rounded-es-sm bg-surface-muted text-fg')}>
                      <span className="sr-only">{m.from === 'user' ? 'You: ' : `${title}: `}</span>
                      {m.text}
                    </p>
                    <time className="mt-1 text-[0.6875rem] text-fg-subtle">{clock(m.at)}</time>
                  </div>
                ))}
                {typing && (
                  <p className="inline-flex items-center gap-1 rounded-2xl rounded-es-sm bg-surface-muted px-3 py-3">
                    <span className="sr-only">{title} is typing</span>
                    {[0, 1, 2].map((i) => (
                      <span key={i} aria-hidden="true" className="size-1.5 animate-bounce rounded-full bg-fg-subtle" style={{ animationDelay: `${i * 120}ms` }} />
                    ))}
                  </p>
                )}
                {!typing && quick.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {quick.map((s) => (
                      <button key={s} type="button" onClick={() => void send(s)} className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-fg hover:border-primary hover:bg-primary-soft hover:text-primary-soft-fg">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <form
                className="flex items-end gap-2 border-t border-border p-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void send(text);
                }}
              >
                <textarea
                  ref={field}
                  rows={1}
                  aria-label="Message"
                  placeholder="Write a message"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    // Enter sends, Shift+Enter adds a line. Enter that confirms an input method is left alone.
                    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    void send(text);
                  }}
                  className="field-sizing-content max-h-28 min-h-10 min-w-0 flex-1 resize-none rounded-control border border-border-strong bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus:border-primary focus:ring-3 focus:ring-ring/30 focus:outline-none"
                />
                <button type="submit" aria-label="Send" disabled={!text.trim() || typing} className="grid size-10 shrink-0 place-items-center rounded-control bg-primary text-on-primary disabled:opacity-50">
                  <Icon name="send" size={18} />
                </button>
              </form>
              {footnote && <p className="border-t border-border px-3 py-2 text-center text-[0.6875rem] text-fg-muted">{footnote}</p>}
            </>
          )}
        </section>
      )}
    </Portal>
  );
}
