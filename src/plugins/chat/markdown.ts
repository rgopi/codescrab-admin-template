/** Small, safe subset of Markdown for chat messages. It returns data, never HTML. */
export type Inline = { kind: 'text' | 'bold' | 'code'; text: string };
export type Block =
  | { kind: 'text'; content: Inline[] }
  | { kind: 'heading'; content: Inline[] }
  | { kind: 'list'; ordered: boolean; items: Inline[][] }
  | { kind: 'code'; language: string; code: string };

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  for (const m of text.matchAll(/\*\*([^*]+)\*\*|`([^`]+)`/g)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    out.push(m[1] !== undefined ? { kind: 'bold', text: m[1] } : { kind: 'code', text: m[2]! });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });
  return out;
}

/** An unfinished code block, as during streaming, is shown as code already. */
export function parseBlocks(source: string): Block[] {
  const out: Block[] = [];
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  let text: string[] = [];
  const flush = () => {
    if (text.length) out.push({ kind: 'text', content: parseInline(text.join('\n')) });
    text = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const fence = /^```(\w*)/.exec(line);
    const item = /^(?:[-*]|(\d+)\.)\s+(.*)/.exec(line);
    if (fence) {
      flush();
      const code: string[] = [];
      while (++i < lines.length && !lines[i]!.startsWith('```')) code.push(lines[i]!);
      out.push({ kind: 'code', language: fence[1] || 'text', code: code.join('\n') });
    } else if (item) {
      flush();
      const ordered = item[1] !== undefined;
      const prev = out.at(-1);
      const joined = prev?.kind === 'list' && prev.ordered === ordered && lines[i - 1]!.trim() !== '';
      if (joined) prev.items.push(parseInline(item[2]!));
      else out.push({ kind: 'list', ordered, items: [parseInline(item[2]!)] });
    } else if (/^#{1,4}\s/.test(line)) {
      flush();
      out.push({ kind: 'heading', content: parseInline(line.replace(/^#+\s+/, '')) });
    } else if (!line.trim()) flush();
    else text.push(line);
  }
  flush();
  return out;
}
