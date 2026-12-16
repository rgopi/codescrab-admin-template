import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { copyText, highlight } from '@/components/data/CodeBlock';
import { useFieldControl } from '@/components/forms/Field';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export type CodeLanguage = 'tsx' | 'html' | 'css' | 'json' | 'text';

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' };
const COMMENT: Record<CodeLanguage, [string, string]> = { tsx: ['// ', ''], json: ['// ', ''], css: ['/* ', ' */'], html: ['<!-- ', ' -->'], text: ['# ', ''] };

export interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language?: CodeLanguage;
  /** Spaces per indent. Default 2. */
  tabSize?: number;
  lineNumbers?: boolean;
  /** Wrap long lines instead of scrolling. Default false. */
  wrap?: boolean;
  readOnly?: boolean;
  /** Fixed height (CSS), e.g. "18rem". Default grows with content up to maxHeight. */
  height?: string;
  maxHeight?: string;
  /** Show the header with language, cursor position and copy. Default true. */
  toolbar?: boolean;
  title?: string;
  invalid?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/**
 * Lightweight code editor: a native textarea over a highlighted layer.
 * Line numbers, Tab/Shift+Tab indent, auto-indent, bracket pairs and
 * Ctrl+/ comment toggling. Undo stays native (Ctrl+Z) because edits go
 * through execCommand('insertText') where the browser supports it.
 */
export function CodeEditor({
  value,
  onChange,
  language = 'tsx',
  tabSize = 2,
  lineNumbers = true,
  wrap = false,
  readOnly,
  height,
  maxHeight = '28rem',
  toolbar = true,
  title,
  invalid,
  id,
  className,
  ...rest
}: CodeEditorProps) {
  const taRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState({ line: 1, col: 1, sel: 0 });
  const [copied, setCopied] = useState(false);
  const pendingSel = useRef<[number, number] | null>(null);
  const a11y = useFieldControl({ id, invalid });
  const { invalid: isInvalid, ...aria } = a11y;
  const indent = ' '.repeat(tabSize);
  const lines = value.split('\n');

  useLayoutEffect(() => {
    const ta = taRef.current;
    if (ta && pendingSel.current) {
      ta.setSelectionRange(...pendingSel.current);
      pendingSel.current = null;
    }
  });

  const syncScroll = () => {
    const ta = taRef.current!;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  const updateCursor = () => {
    const ta = taRef.current!;
    const before = ta.value.slice(0, ta.selectionStart);
    const line = before.split('\n').length;
    setCursor({ line, col: ta.selectionStart - before.lastIndexOf('\n'), sel: Math.abs(ta.selectionEnd - ta.selectionStart) });
  };

  /** Replace [start, end) with text, keeping native undo where possible. */
  const replace = (start: number, end: number, text: string, selStart: number, selEnd = selStart) => {
    const ta = taRef.current!;
    ta.focus();
    ta.setSelectionRange(start, end);
    const ok = typeof document.execCommand === 'function' && document.execCommand('insertText', false, text);
    if (!ok) onChange(value.slice(0, start) + text + value.slice(end));
    pendingSel.current = [selStart, selEnd];
    if (ok) ta.setSelectionRange(selStart, selEnd);
  };

  /** Applies fn to every line touched by the selection. */
  const mapLines = (fn: (line: string) => string) => {
    const ta = taRef.current!;
    const { selectionStart: s, selectionEnd: e } = ta;
    const from = value.lastIndexOf('\n', s - 1) + 1;
    const toIdx = value.indexOf('\n', e - (e > s && value[e - 1] === '\n' ? 1 : 0));
    const to = toIdx < 0 ? value.length : toIdx;
    const block = value.slice(from, to).split('\n');
    const out = block.map(fn).join('\n');
    const delta0 = fn(block[0]!).length - block[0]!.length;
    replace(from, to, out, Math.max(from, s + delta0), e + (out.length - (to - from)));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (readOnly) return;
    const ta = e.currentTarget;
    const { selectionStart: s, selectionEnd: en } = ta;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const currentIndent = /^[ \t]*/.exec(value.slice(lineStart))![0];

    if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // Escape then Tab leaves the editor (keyboard trap guard).
      if (ta.dataset.escaped === '1') return;
      e.preventDefault();
      if (e.shiftKey) mapLines((l) => l.replace(new RegExp(`^ {1,${tabSize}}|^\\t`), ''));
      else if (s !== en && value.slice(s, en).includes('\n')) mapLines((l) => indent + l);
      else replace(s, en, indent, s + indent.length);
      return;
    }
    if (e.key === 'Escape') {
      ta.dataset.escaped = '1';
      return;
    }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey) {
      e.preventDefault();
      const prev = value[s - 1];
      const next = value[en];
      const opens = prev && '{[('.includes(prev);
      const extra = opens || (prev === '>' && language === 'html' && !/<\/[^>]*>$|\/>$/.test(value.slice(lineStart, s))) ? indent : '';
      if (opens && next && PAIRS[prev] === next) {
        const text = `\n${currentIndent}${indent}\n${currentIndent}`;
        replace(s, en, text, s + 1 + currentIndent.length + indent.length);
      } else {
        const text = `\n${currentIndent}${extra}`;
        replace(s, en, text, s + text.length);
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
      e.preventDefault();
      const [open, close] = COMMENT[language];
      const o = open.trim();
      const touched = value.slice(lineStart, value.indexOf('\n', en) < 0 ? value.length : value.indexOf('\n', en)).split('\n');
      const allCommented = touched.filter((l) => l.trim()).every((l) => l.trimStart().startsWith(o));
      mapLines((l) => {
        if (!l.trim()) return l;
        if (allCommented) {
          const ind = /^\s*/.exec(l)![0];
          let body = l.slice(ind.length).slice(o.length);
          if (body.startsWith(' ')) body = body.slice(1);
          if (close.trim() && body.endsWith(close.trim())) body = body.slice(0, -close.trim().length).trimEnd();
          return ind + body;
        }
        const ind = /^\s*/.exec(l)![0];
        return `${ind}${open}${l.slice(ind.length)}${close}`;
      });
      return;
    }
    if (PAIRS[e.key] && !e.ctrlKey && !e.metaKey) {
      const isQuote = e.key === PAIRS[e.key];
      if (s !== en) {
        e.preventDefault();
        replace(s, en, e.key + value.slice(s, en) + PAIRS[e.key], s + 1, en + 1);
        return;
      }
      if (isQuote && value[s] === e.key) {
        e.preventDefault();
        ta.setSelectionRange(s + 1, s + 1);
        return;
      }
      const nextCh = value[s];
      if (!nextCh || /[\s)\]};,]/.test(nextCh)) {
        if (isQuote && /\w/.test(value[s - 1] ?? '')) return;
        e.preventDefault();
        replace(s, en, e.key + PAIRS[e.key], s + 1);
      }
      return;
    }
    if (')]}'.includes(e.key) && value[s] === e.key && s === en) {
      e.preventDefault();
      ta.setSelectionRange(s + 1, s + 1);
      return;
    }
    if (e.key === 'Backspace' && s === en && s > 0 && PAIRS[value[s - 1]!] === value[s]) {
      e.preventDefault();
      replace(s - 1, s + 1, '', s - 1);
    }
  };

  const shared = 'm-0 p-3 font-mono text-[13px] leading-6 [tab-size:2]';
  const wrapCls = wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre';

  return (
    <div className={cn('overflow-hidden rounded-card border bg-surface', isInvalid ? 'border-danger' : 'border-border', 'focus-within:ring-3 focus-within:ring-ring/20', className)}>
      {toolbar && (
        <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-muted px-3 py-1.5 text-xs text-fg-muted">
          <span className="flex items-center gap-2">
            <Icon name="code" size={14} />
            <span className="font-medium text-fg">{title ?? language.toUpperCase()}</span>
            {readOnly && <span className="rounded bg-border px-1.5 py-px">Read only</span>}
          </span>
          <span className="flex items-center gap-3">
            <span aria-live="polite" className="tabular-nums">
              Ln {cursor.line}, Col {cursor.col}
              {cursor.sel ? ` (${cursor.sel} selected)` : ''}
            </span>
            <button
              type="button"
              onClick={async () => {
                if (await copyText(value)) {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }
              }}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-border hover:text-fg"
            >
              <Icon name={copied ? 'check' : 'copy'} size={13} /> {copied ? 'Copied' : 'Copy'}
            </button>
          </span>
        </div>
      )}
      <div className="relative flex" style={{ height: height ?? `min(${Math.max(4, lines.length) * 1.5 + 2.5}rem, ${maxHeight})` }}>
        {lineNumbers && (
          <div ref={gutterRef} aria-hidden="true" className="shrink-0 overflow-hidden border-e border-border bg-surface-muted/60 py-3 text-end font-mono text-[13px] leading-6 text-fg-subtle select-none">
            {lines.map((_, i) => (
              <div key={i} className={cn('px-3', i + 1 === cursor.line && 'text-fg')}>
                {i + 1}
              </div>
            ))}
            <div className="h-4" />
          </div>
        )}
        <div className="relative min-w-0 flex-1" dir="ltr">
          <pre ref={preRef} aria-hidden="true" className={cn(shared, wrapCls, 'pointer-events-none absolute inset-0 overflow-hidden text-fg')}>
            {language === 'text' ? value : highlight(value, language)}
            {'\n'}
          </pre>
          <textarea
            ref={taRef}
            {...aria}
            aria-label={rest['aria-label'] ?? title ?? `${language} code`}
            aria-multiline="true"
            aria-roledescription="code editor"
            value={value}
            readOnly={readOnly}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap={wrap ? 'soft' : 'off'}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKeyDown}
            onKeyUp={(e) => {
              if (e.key !== 'Escape') delete e.currentTarget.dataset.escaped;
              updateCursor();
            }}
            onBlur={(e) => delete e.currentTarget.dataset.escaped}
            onClick={updateCursor}
            onSelect={updateCursor}
            onScroll={syncScroll}
            className={cn(shared, wrapCls, 'relative block h-full w-full resize-none overflow-auto bg-transparent text-transparent caret-fg outline-none selection:bg-primary/25')}
          />
        </div>
      </div>
    </div>
  );
}
