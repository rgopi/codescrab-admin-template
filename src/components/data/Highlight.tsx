import type { ReactNode } from 'react';
import { cn } from '@/utilities/cn';

/** Wraps every occurrence of the words in <mark>. Case is ignored; pattern characters are safe.
 * `className` replaces the colours, for text on a coloured background. */
export function Highlight({ text, words, className }: { text: string; words: string[]; className?: string }): ReactNode {
  const list = words.filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!list.length) return text;
  // Longest first, so "forms" wins over "form". split() puts the matches at the odd positions.
  const parts = text.split(new RegExp(`(${list.sort((a, b) => b.length - a.length).join('|')})`, 'ig'));
  return parts.map((p, i) => (i % 2 ? <mark key={i} className={cn('rounded-sm', className ?? 'bg-warning/30 text-fg')}>{p}</mark> : p));
}
