import { useState, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'function', 'return', 'if', 'else', 'true', 'false', 'null',
  'undefined', 'new', 'type', 'interface', 'async', 'await', 'for', 'of', 'in', 'while', 'class', 'extends',
]);

/**
 * Tiny tokenizer for TSX/HTML/CSS/JSON. Not a parser: it colors strings,
 * comments, tags, attributes, keywords and numbers well enough for docs.
 */
export function highlight(code: string, lang: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re =
    lang === 'css'
      ? /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(--[\w-]+|[.#][\w-]+(?=[^;{}]*\{))|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s)?\b)|([\w-]+)(?=\s*:)/g
      : /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.]*|\/?>)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$-]*\b)(?==)|(\b[A-Za-z_$][\w$]*\b)/g;
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) out.push(code.slice(last, i));
    const [text, comment, str, tag, num, attr, word] = m;
    let cls = '';
    if (lang === 'css') {
      cls = comment ? 'text-fg-subtle italic' : str ? 'text-success' : tag ? 'text-info' : num ? 'text-warning' : attr ? 'text-link' : '';
    } else if (comment) cls = 'text-fg-subtle italic';
    else if (str) cls = 'text-success';
    else if (tag) cls = 'text-danger';
    else if (num) cls = 'text-warning';
    else if (attr) cls = 'text-info';
    else if (word && KEYWORDS.has(word)) cls = 'text-link font-medium';
    else if (word && /^[A-Z]/.test(word)) cls = 'text-warning';
    out.push(cls ? <span key={key++} className={cls}>{text}</span> : text);
    last = i + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for insecure contexts. Focus goes back where it was, so an
    // open dialog keeps its focus trap and Escape handling.
    const previous = document.activeElement as HTMLElement | null;
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    previous?.focus({ preventScroll: true });
    return ok;
  }
}

/** Copy button that shows "Copied" for a moment. */
export function CopyButton({ text, label = 'Copy', className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(text)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        }
      }}
      className={cn('inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg', className)}
      aria-live="polite"
    >
      <Icon name={copied ? 'check' : 'copy'} size={14} />
      {copied ? 'Copied' : label}
    </button>
  );
}

export interface CodeBlockProps {
  code: string;
  language?: 'tsx' | 'html' | 'css' | 'json' | 'bash' | 'ts';
  title?: string;
  /** Max height before scrolling. */
  maxHeight?: string;
  showLineNumbers?: boolean;
  className?: string;
}

/** Read-only code viewer with light syntax coloring and a copy button. */
export function CodeBlock({ code, language = 'tsx', title, maxHeight = '28rem', showLineNumbers, className }: CodeBlockProps) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <div className={cn('overflow-hidden rounded-card border border-border bg-surface-muted/50', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-1.5">
        <span className="font-mono text-xs text-fg-subtle">{title ?? language}</span>
        <CopyButton text={code} />
      </div>
      <pre className="overflow-auto p-4 font-mono text-[0.8125rem] leading-relaxed text-fg" style={{ maxHeight }} tabIndex={0} dir="ltr">
        {showLineNumbers ? (
          <code className="grid grid-cols-[auto_1fr] gap-x-4">
            {lines.map((l, i) => (
              <span key={i} className="contents">
                <span className="text-end text-fg-subtle select-none">{i + 1}</span>
                <span>{highlight(l, language)}</span>
              </span>
            ))}
          </code>
        ) : (
          <code>{highlight(lines.join('\n'), language)}</code>
        )}
      </pre>
    </div>
  );
}
