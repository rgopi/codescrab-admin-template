import { useCallback, useEffect, useId, useRef, useState, type ClipboardEvent, type KeyboardEvent } from 'react';
import { useFieldControl } from '@/components/forms/Field';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { CodeEditor } from './CodeEditor';
import { htmlToText, isSafeUrl, sanitizeHtml, textToHtml } from './sanitize';

/** Typography for editor content; also use it to display saved HTML. */
export const PROSE =
  'text-sm leading-relaxed text-fg [&_a]:text-link [&_a]:underline [&_blockquote]:my-3 [&_blockquote]:border-s-4 [&_blockquote]:border-border-strong [&_blockquote]:ps-4 [&_blockquote]:text-fg-muted ' +
  '[&_code]:rounded [&_code]:bg-surface-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.9em] [&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold ' +
  '[&_h4]:mt-3 [&_h4]:mb-1 [&_h4]:font-semibold [&_hr]:my-5 [&_hr]:border-border [&_li]:my-1 [&_mark]:bg-warning/30 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_p]:my-2 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-control ' +
  '[&_pre]:bg-surface-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 [&>*:first-child]:mt-0';

type Tool =
  | 'undo' | 'redo' | 'block' | 'bold' | 'italic' | 'underline' | 'strikeThrough' | 'code' | 'insertUnorderedList' | 'insertOrderedList'
  | 'justifyLeft' | 'justifyCenter' | 'justifyRight' | 'link' | 'hr' | 'clear' | 'source';

export const DEFAULT_TOOLS: Tool[][] = [
  ['undo', 'redo'],
  ['block'],
  ['bold', 'italic', 'underline', 'strikeThrough', 'code'],
  ['insertUnorderedList', 'insertOrderedList'],
  ['justifyLeft', 'justifyCenter', 'justifyRight'],
  ['link', 'hr', 'clear'],
  ['source'],
];

const TOOL_META: Record<Exclude<Tool, 'block'>, { icon: string; label: string; keys?: string }> = {
  undo: { icon: 'undo', label: 'Undo', keys: 'Ctrl+Z' },
  redo: { icon: 'redo', label: 'Redo', keys: 'Ctrl+Y' },
  bold: { icon: 'bold', label: 'Bold', keys: 'Ctrl+B' },
  italic: { icon: 'italic', label: 'Italic', keys: 'Ctrl+I' },
  underline: { icon: 'underline', label: 'Underline', keys: 'Ctrl+U' },
  strikeThrough: { icon: 'strikethrough', label: 'Strikethrough' },
  code: { icon: 'code', label: 'Inline code', keys: 'Ctrl+E' },
  insertUnorderedList: { icon: 'list-bullet', label: 'Bulleted list' },
  insertOrderedList: { icon: 'list-ordered', label: 'Numbered list' },
  justifyLeft: { icon: 'align-left', label: 'Align start' },
  justifyCenter: { icon: 'align-center', label: 'Align centre' },
  justifyRight: { icon: 'align-right', label: 'Align end' },
  link: { icon: 'link', label: 'Link', keys: 'Ctrl+K' },
  hr: { icon: 'minus', label: 'Divider' },
  clear: { icon: 'eraser', label: 'Clear formatting' },
  source: { icon: 'file-code', label: 'HTML source' },
};

const BLOCKS = [
  { value: 'p', label: 'Paragraph' },
  { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' },
  { value: 'h4', label: 'Heading 4' },
  { value: 'blockquote', label: 'Quote' },
  { value: 'pre', label: 'Code block' },
];

export interface RichTextEditorProps {
  /** HTML. It is sanitized on the way in and out. */
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /** Toolbar groups. Default DEFAULT_TOOLS. */
  tools?: Tool[][];
  /** Shows a counter and warns past this many characters. */
  maxLength?: number;
  minHeight?: string;
  maxHeight?: string;
  readOnly?: boolean;
  /** Keep the toolbar visible while scrolling long content. */
  stickyToolbar?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/**
 * Rich text editor on contentEditable. Formatting uses the browser's editing
 * commands, so undo/redo and IME input stay native. All HTML (initial value,
 * paste, source view and output) goes through an allow-list sanitizer.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Start writing…',
  tools = DEFAULT_TOOLS,
  maxLength,
  minHeight = '10rem',
  maxHeight = '28rem',
  readOnly,
  stickyToolbar,
  invalid,
  id,
  className,
  ...rest
}: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<string | null>(null);
  const savedRange = useRef<Range | null>(null);
  const [active, setActive] = useState<Record<string, boolean>>({});
  const [block, setBlock] = useState('p');
  const [source, setSource] = useState(false);
  const [sourceText, setSourceText] = useState('');
  const [link, setLink] = useState<{ url: string } | null>(null);
  const [stats, setStats] = useState({ chars: 0, words: 0 });
  const [empty, setEmpty] = useState(true);
  const countId = useId();
  const a11y = useFieldControl({ id, invalid, 'aria-describedby': maxLength ? countId : undefined });
  const { invalid: isInvalid, ...aria } = a11y;

  const measure = () => {
    const text = ref.current?.innerText ?? '';
    const trimmed = text.replace(/​/g, '').trim();
    setStats({ chars: trimmed.length, words: trimmed ? trimmed.split(/\s+/).length : 0 });
    setEmpty(!trimmed && !ref.current?.querySelector('hr,li'));
  };

  // Load outside value changes (not our own echoes).
  useEffect(() => {
    if (!ref.current || value === last.current) return;
    ref.current.innerHTML = sanitizeHtml(value);
    last.current = value;
    measure();
  }, [value, source]);

  const emit = useCallback(() => {
    if (!ref.current) return;
    const html = sanitizeHtml(ref.current.innerHTML);
    last.current = html;
    measure();
    onChange(html);
  }, [onChange]);

  const refreshState = useCallback(() => {
    const sel = document.getSelection();
    if (!ref.current || !sel?.anchorNode || !ref.current.contains(sel.anchorNode)) return;
    const q = (c: string) => {
      try {
        return document.queryCommandState(c);
      } catch {
        return false;
      }
    };
    let node: Node | null = sel.anchorNode;
    let blk = 'p';
    let inCode = false;
    while (node && node !== ref.current) {
      if (node instanceof HTMLElement) {
        const t = node.tagName.toLowerCase();
        if (t === 'code') inCode = true;
        if (['h2', 'h3', 'h4', 'blockquote', 'pre', 'p'].includes(t) && blk === 'p') blk = t;
      }
      node = node.parentNode;
    }
    setBlock(blk);
    setActive({
      bold: q('bold'),
      italic: q('italic'),
      underline: q('underline'),
      strikeThrough: q('strikeThrough'),
      insertUnorderedList: q('insertUnorderedList'),
      insertOrderedList: q('insertOrderedList'),
      justifyCenter: q('justifyCenter'),
      justifyRight: q('justifyRight'),
      code: inCode,
      link: !!(sel.anchorNode.parentElement?.closest('a')),
    });
  }, []);

  useEffect(() => {
    document.addEventListener('selectionchange', refreshState);
    return () => document.removeEventListener('selectionchange', refreshState);
  }, [refreshState]);

  const exec = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    emit();
    refreshState();
  };

  const toggleInlineCode = () => {
    const sel = document.getSelection();
    if (!sel || !sel.rangeCount) return;
    const code = sel.anchorNode?.parentElement?.closest('code');
    if (code && ref.current?.contains(code) && code.parentElement?.tagName !== 'PRE') {
      code.replaceWith(...code.childNodes);
      emit();
      return;
    }
    const text = sel.toString();
    if (!text) return;
    exec('insertHTML', `<code>${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</code>`);
  };

  const openLink = () => {
    const sel = document.getSelection();
    if (sel?.rangeCount) savedRange.current = sel.getRangeAt(0).cloneRange();
    const a = sel?.anchorNode?.parentElement?.closest('a');
    setLink({ url: a?.getAttribute('href') ?? 'https://' });
  };

  const applyLink = (url: string | null) => {
    const sel = document.getSelection();
    ref.current?.focus();
    if (savedRange.current) {
      sel?.removeAllRanges();
      sel?.addRange(savedRange.current);
    }
    if (url === null || !url.trim() || url === 'https://') exec('unlink');
    else if (isSafeUrl(url)) {
      if (sel?.isCollapsed) exec('insertHTML', `<a href="${url.replace(/"/g, '&quot;')}">${url.replace(/</g, '&lt;')}</a>`);
      else exec('createLink', url);
    }
    setLink(null);
  };

  const run = (t: Tool) => {
    if (t === 'code') return toggleInlineCode();
    if (t === 'link') return openLink();
    if (t === 'hr') return exec('insertHorizontalRule');
    if (t === 'clear') {
      exec('removeFormat');
      exec('formatBlock', 'p');
      return;
    }
    if (t === 'source') {
      if (source) {
        const html = sanitizeHtml(sourceText);
        setSource(false);
        last.current = null;
        onChange(html);
      } else {
        setSourceText(sanitizeHtml(ref.current?.innerHTML ?? ''));
        setSource(true);
      }
      return;
    }
    exec(t);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openLink();
    } else if (mod && e.key.toLowerCase() === 'e') {
      e.preventDefault();
      toggleInlineCode();
    } else if (e.key === 'Tab' && !mod) {
      const inList = document.getSelection()?.anchorNode?.parentElement?.closest('li');
      if (inList) {
        e.preventDefault();
        exec(e.shiftKey ? 'outdent' : 'indent');
      }
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertHTML', false, html ? sanitizeHtml(html) : textToHtml(text));
    emit();
  };

  const over = maxLength !== undefined && stats.chars > maxLength;
  const btn = (on?: boolean) =>
    cn('grid size-8 place-items-center rounded-md text-fg-muted transition-colors hover:bg-surface-muted hover:text-fg disabled:opacity-40', on && 'bg-primary-soft text-primary-soft-fg hover:bg-primary-soft');

  return (
    <div className={cn('overflow-hidden rounded-card border bg-surface', isInvalid || over ? 'border-danger' : 'border-border-strong', 'focus-within:ring-3 focus-within:ring-ring/20', className)}>
      {!readOnly && (
        <div role="toolbar" aria-label="Formatting" aria-controls={aria.id} className={cn('flex flex-wrap items-center gap-0.5 border-b border-border bg-surface p-1', stickyToolbar && 'sticky top-0 z-[1]')}>
          {tools.map((group, gi) => (
            <div key={gi} className="flex items-center gap-0.5 border-border not-last:me-1 not-last:border-e not-last:pe-1">
              {group.map((t) =>
                t === 'block' ? (
                  <select
                    key={t}
                    aria-label="Text style"
                    disabled={source}
                    value={block}
                    onChange={(e) => exec('formatBlock', e.target.value)}
                    className="h-8 rounded-md border border-transparent bg-transparent px-1.5 text-sm text-fg hover:bg-surface-muted focus:border-primary focus:outline-none"
                  >
                    {BLOCKS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <button
                    key={t}
                    type="button"
                    title={TOOL_META[t].keys ? `${TOOL_META[t].label} (${TOOL_META[t].keys})` : TOOL_META[t].label}
                    aria-label={TOOL_META[t].label}
                    aria-pressed={t === 'undo' || t === 'redo' || t === 'hr' || t === 'clear' ? undefined : t === 'source' ? source : !!active[t]}
                    disabled={source && t !== 'source'}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => run(t)}
                    className={btn(t === 'source' ? source : active[t])}
                  >
                    <Icon name={TOOL_META[t].icon} size={17} className={t.startsWith('justify') ? 'rtl:-scale-x-100' : undefined} />
                  </button>
                ),
              )}
            </div>
          ))}
        </div>
      )}

      {link && (
        <form
          className="flex flex-wrap items-center gap-2 border-b border-border bg-surface-muted/60 px-2 py-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            applyLink(link.url);
          }}
        >
          <label htmlFor={`${countId}-url`} className="text-xs font-medium text-fg-muted">
            Link
          </label>
          <input
            id={`${countId}-url`}
            autoFocus
            value={link.url}
            onChange={(e) => setLink({ url: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setLink(null);
                ref.current?.focus();
              }
            }}
            aria-invalid={link.url && !isSafeUrl(link.url) ? true : undefined}
            className="h-8 min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-2 text-sm outline-none focus:border-primary"
            placeholder="https://yourdomain.com"
          />
          <button type="submit" className="h-8 rounded-md bg-primary px-3 text-xs font-medium text-on-primary hover:bg-primary-hover">
            Apply
          </button>
          <button type="button" onClick={() => applyLink(null)} className="h-8 rounded-md px-2 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg">
            Remove
          </button>
        </form>
      )}

      {source ? (
        <CodeEditor value={sourceText} onChange={setSourceText} language="html" toolbar={false} height={minHeight === '10rem' ? '16rem' : minHeight} className="rounded-none border-0" aria-label="HTML source" />
      ) : (
        <div className="relative">
          {empty && !readOnly && <p className="pointer-events-none absolute start-4 top-3 text-sm text-fg-subtle">{placeholder}</p>}
          <div
            ref={ref}
            {...aria}
            role="textbox"
            aria-multiline="true"
            aria-label={rest['aria-label']}
            aria-placeholder={placeholder}
            aria-readonly={readOnly || undefined}
            contentEditable={!readOnly}
            suppressContentEditableWarning
            onInput={emit}
            onBlur={emit}
            onKeyDown={onKeyDown}
            onKeyUp={refreshState}
            onMouseUp={refreshState}
            onPaste={onPaste}
            style={{ minHeight, maxHeight }}
            className={cn(PROSE, 'overflow-y-auto px-4 py-3 outline-none')}
          />
        </div>
      )}

      {(maxLength !== undefined || !readOnly) && (
        <div id={countId} className="flex justify-between gap-3 border-t border-border bg-surface-muted/40 px-3 py-1.5 text-xs text-fg-subtle">
          <span>{stats.words.toLocaleString('en-IN')} words</span>
          <span className={over ? 'font-medium text-danger' : undefined} aria-live={over ? 'polite' : undefined}>
            {stats.chars.toLocaleString('en-IN')}
            {maxLength !== undefined && ` / ${maxLength.toLocaleString('en-IN')}`} characters{over ? ' (over the limit)' : ''}
          </span>
        </div>
      )}
    </div>
  );
}

export { htmlToText, sanitizeHtml };
