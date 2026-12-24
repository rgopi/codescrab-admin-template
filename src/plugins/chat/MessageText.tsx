import { useMemo } from 'react';
import { CodeBlock } from '@/components/data/CodeBlock';
import { cn } from '@/utilities/cn';
import { parseBlocks, type Inline } from './markdown';

const LANGUAGES = ['bash', 'css', 'html', 'json', 'ts', 'tsx'] as const;
type Language = (typeof LANGUAGES)[number];
const spans = (list: Inline[]) => list.map((x, i) => (x.kind === 'bold' ? <strong key={i} className="font-semibold">{x.text}</strong> : x.kind === 'code' ? <code key={i} className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[0.875em] text-fg">{x.text}</code> : x.text));

/** Shows a message with paragraphs, lists, bold text and code. Text from people or a model is never treated as HTML. */
export function MessageText({ text, className }: { text: string; className?: string }) {
  const blocks = useMemo(() => parseBlocks(text), [text]);
  return (
    <div className={cn('grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 leading-relaxed break-words', className)}>
      {blocks.map((b, i) => {
        if (b.kind === 'code') return <CodeBlock key={i} code={b.code} language={LANGUAGES.find((l) => l === b.language) ?? ('ts' as Language)} title={b.language} />;
        if (b.kind === 'heading') return <p key={i} className="font-semibold">{spans(b.content)}</p>;
        if (b.kind === 'list') {
          const List = b.ordered ? 'ol' : 'ul';
          return <List key={i} className={cn('grid gap-1 ps-5', b.ordered ? 'list-decimal' : 'list-disc')}>{b.items.map((x, k) => <li key={k}>{spans(x)}</li>)}</List>;
        }
        return <p key={i} className="whitespace-pre-line">{spans(b.content)}</p>;
      })}
    </div>
  );
}
