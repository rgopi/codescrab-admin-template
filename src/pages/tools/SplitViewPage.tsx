import { useMemo, useState } from 'react';
import { Badge } from '@/components/feedback/Feedback';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { SplitPane } from '@/plugins/split/SplitPane';
import { VirtualList } from '@/plugins/virtual/VirtualList';
import { cn } from '@/utilities/cn';
import type { Tone } from '@/utilities/tones';
import { seeded } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';

const LEVELS = ['Info', 'Info', 'Info', 'Info', 'Debug', 'Debug', 'Warning', 'Error'] as const;
type Level = (typeof LEVELS)[number];
const TONE: Record<Level, Tone> = { Info: 'info', Debug: 'secondary', Warning: 'warning', Error: 'danger' };
const SERVICES = ['checkout', 'catalogue', 'payments', 'login', 'search', 'email'];
const TEXT: Record<Level, string[]> = {
  Info: ['Request finished', 'Order saved', 'Session started', 'Cache refreshed'],
  Debug: ['Query took 12 ms', 'Retry scheduled', 'Payload checked'],
  Warning: ['Slow response', 'Stock is low', 'Token expires soon'],
  Error: ['Payment provider did not answer', 'Upload failed', 'Email bounced'],
};
interface Log {
  id: number;
  at: number;
  level: Level;
  service: string;
  text: string;
  ms: number;
}
const COUNT = 100_000;
/** 100,000 sample log lines, the same on every load. */
function makeLogs(): Log[] {
  const r = seeded(42);
  const now = Date.now();
  return Array.from({ length: COUNT }, (_, i) => {
    const level = LEVELS[Math.floor(r() * LEVELS.length)]!;
    return { id: COUNT - i, at: now - i * 7300, level, service: SERVICES[Math.floor(r() * SERVICES.length)]!, text: TEXT[level][Math.floor(r() * TEXT[level].length)]!, ms: Math.round(r() * r() * 900) + 4 };
  });
}

export default function SplitViewPage() {
  const logs = useMemo(makeLogs, []);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('');
  const [at, setAt] = useState(0);
  const q = query.trim().toLowerCase();
  const rows = useMemo(() => (q || level ? logs.filter((l) => (!level || l.level === level) && (!q || `${l.text} ${l.service} ${l.id}`.toLowerCase().includes(q))) : logs), [logs, q, level]);
  const log = rows[Math.min(at, rows.length - 1)];
  const stamp = (n: number, o: Intl.DateTimeFormatOptions) => new Date(n).toLocaleString('en-IN', o);
  return (
    <>
      <PageHeader title="Split view and long list" description="100,000 rows that scroll smoothly, next to a details panel. Drag the divider, or focus it and use the arrow keys." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input icon="search" aria-label="Search the log" placeholder="Search the log" value={query} onChange={(e) => { setQuery(e.target.value); setAt(0); }} className="w-full sm:w-72" />
        <Select aria-label="Level" value={level} onChange={(e) => { setLevel(e.target.value); setAt(0); }} className="w-40">
          <option value="">All levels</option>
          {Object.keys(TONE).map((l) => <option key={l}>{l}</option>)}
        </Select>
        <p role="status" className="text-sm text-fg-muted">{rows.length.toLocaleString('en-IN')} lines</p>
      </div>
      <SplitPane storageKey="codescrab:split-view" defaultSize={58} min={30} max={75} label="Resize the list and the details" className="h-[34rem] rounded-card border border-border bg-surface">
        <VirtualList
          items={rows}
          rowHeight={52}
          rowKey={(l) => String(l.id)}
          label="Log lines"
          selected={at}
          onSelect={setAt}
          className="h-full"
          render={(l, _, on) => (
            <div className={cn('flex h-full cursor-pointer items-center gap-3 border-b border-border px-3', on ? 'bg-primary-soft' : 'hover:bg-surface-muted')}>
              <Badge size="sm" tone={TONE[l.level]}>{l.level}</Badge>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm text-fg">{l.text}</span>
                <span className="block truncate text-xs text-fg-muted">{l.service} · #{l.id.toLocaleString('en-IN')}</span>
              </span>
              <span className="hidden text-xs text-fg-muted tabular-nums sm:block">{stamp(l.at, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
            </div>
          )}
        />
        <div className="p-5" aria-live="polite">
          {log ? (
            <>
              <Badge tone={TONE[log.level]}>{log.level}</Badge>
              <h2 className="mt-3 text-lg font-semibold break-words text-fg">{log.text}</h2>
              <InfoList className="mt-4" items={[['Line', `#${log.id.toLocaleString('en-IN')}`], ['Service', log.service], ['Time', stamp(log.at, { dateStyle: 'medium', timeStyle: 'medium' })], ['Duration', `${log.ms} ms`]]} />
            </>
          ) : (
            <p className="text-sm text-fg-muted">No lines match. Clear the search to see the whole log.</p>
          )}
        </div>
      </SplitPane>
    </>
  );
}
