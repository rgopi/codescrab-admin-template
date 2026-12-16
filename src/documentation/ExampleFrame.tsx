import { Component, useMemo, useState, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { CodeBlock } from '@/components/data/CodeBlock';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

/** Keeps one broken example from taking down the whole page. */
class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  render() {
    return this.state.error ? <p className="text-sm text-danger-soft-fg">This example failed to render: {this.state.error.message}</p> : this.props.children;
  }
}

/** Indents static HTML so it reads like hand-written markup. */
export function formatHtml(html: string): string {
  const VOID = /^<(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr|path|circle|rect|line|polyline|polygon|ellipse)\b/;
  const tokens = html.replace(/>\s*</g, '><').split(/(?=<)|(?<=>)/g).filter((t) => t.trim());
  let depth = 0;
  const out: string[] = [];
  for (const t of tokens) {
    if (t.startsWith('</')) depth = Math.max(0, depth - 1);
    out.push('  '.repeat(depth) + t);
    if (t.startsWith('<') && !t.startsWith('</') && !t.endsWith('/>') && !VOID.test(t) && !t.startsWith('<!')) depth++;
  }
  // Join "<tag>text</tag>" back onto one line.
  return out
    .join('\n')
    .replace(/(<(\w+)[^>]*>)\n\s*([^<\n]+)\n\s*(<\/\2>)/g, '$1$3$4')
    .replace(/<!-- -->/g, '');
}

function toHtml(node: () => ReactNode): string {
  try {
    return formatHtml(renderToStaticMarkup(<MemoryRouter>{node()}</MemoryRouter>));
  } catch {
    return '<!-- This example renders into a portal or needs a browser, so it has no static HTML. -->';
  }
}

type View = 'preview' | 'tsx' | 'html';

/**
 * One example: live preview with a light/dark/RTL switch for the preview only,
 * plus TSX and generated HTML tabs.
 */
export function ExampleFrame({
  render,
  code,
  noHtml,
  padded = true,
  center,
}: {
  render: () => ReactNode;
  code: string;
  noHtml?: boolean;
  padded?: boolean;
  center?: boolean;
}) {
  const { theme, resolvedMode } = useTheme();
  const [view, setView] = useState<View>('preview');
  const [mode, setMode] = useState<'light' | 'dark' | null>(null);
  const [rtl, setRtl] = useState(false);
  const html = useMemo(() => (view === 'html' && !noHtml ? toHtml(render) : ''), [view, noHtml, render]);
  const previewMode = mode ?? resolvedMode;

  const tabs: { id: View; label: string }[] = [
    { id: 'preview', label: 'Preview' },
    { id: 'tsx', label: 'TSX' },
    ...(noHtml ? [] : [{ id: 'html' as const, label: 'HTML' }]),
  ];

  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted/40 px-2 py-1.5">
        <div role="tablist" aria-label="Example view" className="flex gap-0.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={view === t.id}
              onClick={() => setView(t.id)}
              className={cn(
                'rounded-md px-2.5 py-1 text-xs font-medium',
                view === t.id ? 'bg-surface text-fg shadow-card' : 'text-fg-muted hover:text-fg',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        {view === 'preview' && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => setMode(previewMode === 'dark' ? 'light' : 'dark')}
              aria-pressed={previewMode === 'dark'}
              title={`Preview in ${previewMode === 'dark' ? 'light' : 'dark'} mode`}
              className="grid size-7 place-items-center rounded-md text-fg-muted hover:bg-surface hover:text-fg"
            >
              <Icon name={previewMode === 'dark' ? 'sun' : 'moon'} size={15} />
              <span className="sr-only">Toggle preview color mode</span>
            </button>
            <button
              type="button"
              onClick={() => setRtl((r) => !r)}
              aria-pressed={rtl}
              title="Preview right-to-left"
              className={cn('grid size-7 place-items-center rounded-md hover:bg-surface hover:text-fg', rtl ? 'text-link' : 'text-fg-muted')}
            >
              <Icon name="text-direction" size={15} />
              <span className="sr-only">Toggle right-to-left preview</span>
            </button>
          </div>
        )}
      </div>
      {view === 'preview' && (
        <div
          // Only re-scope tokens when the preview differs from the page, so a custom accent still shows.
          data-theme={previewMode !== resolvedMode ? theme : undefined}
          data-mode={previewMode !== resolvedMode ? previewMode : undefined}
          dir={rtl ? 'rtl' : undefined}
          className={cn('bg-page text-fg', padded && 'p-5 sm:p-6', center && 'flex min-h-40 items-center justify-center')}
        >
          <Boundary>{render()}</Boundary>
        </div>
      )}
      {view === 'tsx' && <CodeBlock code={code} language="tsx" className="rounded-none border-0" />}
      {view === 'html' && <CodeBlock code={html} language="html" className="rounded-none border-0" />}
    </div>
  );
}
