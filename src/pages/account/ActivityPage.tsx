import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { Input, Select } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { softStatic, type StatusTone } from '@/utilities/tones';
import { AccountShell } from './AccountShell';

type Kind = 'security' | 'orders' | 'content' | 'settings' | 'team';
const KIND: Record<Kind, { label: string; tone: StatusTone }> = {
  security: { label: 'Security', tone: 'danger' },
  orders: { label: 'Orders', tone: 'primary' },
  content: { label: 'Content', tone: 'info' },
  settings: { label: 'Settings', tone: 'warning' },
  team: { label: 'Team', tone: 'success' },
};

interface Entry {
  id: string;
  day: string;
  time: string;
  kind: Kind;
  icon: string;
  text: string;
  meta: string;
}

const LOG: Entry[] = [
  { id: '1', day: 'Today', time: '11:42 AM', kind: 'orders', icon: 'download', text: 'Exported December orders (1,284 rows)', meta: 'Chrome on Windows · Bengaluru' },
  { id: '2', day: 'Today', time: '11:20 AM', kind: 'content', icon: 'file-check', text: 'Approved “Hosur warehouse lease” document', meta: 'Chrome on Windows · Bengaluru' },
  { id: '3', day: 'Today', time: '9:15 AM', kind: 'orders', icon: 'refund', text: 'Refunded order #CS-48213, ₹2,499 to UPI', meta: 'Android app · Bengaluru' },
  { id: '4', day: 'Today', time: '9:02 AM', kind: 'security', icon: 'log-in', text: 'Signed in', meta: 'Android app · Bengaluru · 106.51.xx.xx' },
  { id: '5', day: 'Yesterday', time: '6:05 PM', kind: 'team', icon: 'comment', text: 'Commented on “Delivery partner SLA review”', meta: 'Chrome on Windows · Bengaluru' },
  { id: '6', day: 'Yesterday', time: '4:48 PM', kind: 'team', icon: 'user-plus', text: 'Invited Ritika Bose as Editor', meta: 'Chrome on Windows · Bengaluru' },
  { id: '7', day: 'Yesterday', time: '2:30 PM', kind: 'settings', icon: 'settings', text: 'Changed GST invoice prefix to CS/26-27/', meta: 'Chrome on Windows · Bengaluru' },
  { id: '8', day: 'Yesterday', time: '10:12 AM', kind: 'content', icon: 'edit', text: 'Updated 14 products in Kitchen and dining', meta: 'Chrome on Windows · Bengaluru' },
  { id: '9', day: 'Friday, 11 December', time: '7:02 PM', kind: 'security', icon: 'tablet', text: 'Signed in from a new device: Safari on iPad', meta: 'Mysuru · 117.192.xx.xx' },
  { id: '10', day: 'Friday, 11 December', time: '3:41 PM', kind: 'orders', icon: 'truck', text: 'Marked 62 orders as shipped', meta: 'Chrome on Windows · Bengaluru' },
  { id: '11', day: 'Friday, 11 December', time: '11:00 AM', kind: 'security', icon: 'alert-triangle', text: '3 failed sign-in attempts', meta: 'Unknown device · Delhi · 103.21.xx.xx' },
  { id: '12', day: 'Thursday, 10 December', time: '5:20 PM', kind: 'settings', icon: 'bell', text: 'Turned on WhatsApp alerts for orders above ₹50,000', meta: 'Android app · Bengaluru' },
  { id: '13', day: 'Thursday, 10 December', time: '9:30 AM', kind: 'team', icon: 'users', text: 'Added 3 people to Customer support', meta: 'Chrome on Windows · Bengaluru' },
];

export default function ActivityPage() {
  const [kind, setKind] = useState<'' | Kind>('');
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(10);
  const list = useMemo(() => LOG.filter((e) => (!kind || e.kind === kind) && (!query || e.text.toLowerCase().includes(query.toLowerCase()))), [kind, query]);
  const shown = list.slice(0, limit);
  const days = [...new Set(shown.map((e) => e.day))];

  const exportCsv = () => {
    const rows = [['Day', 'Time', 'Type', 'Activity', 'Device and place'], ...list.map((e) => [e.day, e.time, KIND[e.kind].label, e.text, e.meta])];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: 'my-activity.csv' }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <AccountShell
      title="Activity history"
      description="Everything you did in the last 90 days. Security events are kept for a year."
      actions={
        <Button variant="outline" tone="secondary" icon="download" onClick={exportCsv}>
          Export CSV
        </Button>
      }
    >
      <div className="flex flex-wrap gap-3">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} icon="search" placeholder="Search activity" aria-label="Search activity" className="w-full sm:w-72" />
        <Select value={kind} onChange={(e) => setKind(e.target.value as Kind | '')} aria-label="Type" className="w-full sm:w-44">
          <option value="">All types</option>
          {(Object.keys(KIND) as Kind[]).map((k) => (
            <option key={k} value={k}>
              {KIND[k].label}
            </option>
          ))}
        </Select>
      </div>

      {!shown.length ? (
        <EmptyState icon="clock-history" title="No activity found" description="Try another search or type." />
      ) : (
        <div className="rounded-card border border-border bg-surface shadow-card">
          {days.map((d) => (
            <section key={d} aria-label={d}>
              <h2 className="border-b border-border bg-surface-muted/60 px-5 py-2 text-xs font-semibold tracking-wide text-fg-muted uppercase first:rounded-t-card">{d}</h2>
              <ul className="divide-y divide-border">
                {shown
                  .filter((e) => e.day === d)
                  .map((e) => (
                    <li key={e.id} className="flex items-start gap-3 px-5 py-3">
                      <span className={cn('grid size-9 shrink-0 place-items-center rounded-full', softStatic[KIND[e.kind].tone])}>
                        <Icon name={e.icon} size={17} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm text-fg">{e.text}</span>
                        <span className="block text-xs text-fg-muted">{e.meta}</span>
                      </span>
                      <span className="hidden shrink-0 sm:block">
                        <Badge tone={KIND[e.kind].tone} size="sm">
                          {KIND[e.kind].label}
                        </Badge>
                      </span>
                      <time className="shrink-0 text-xs text-fg-muted tabular-nums">{e.time}</time>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
          {list.length > limit && (
            <div className="border-t border-border p-3 text-center">
              <Button variant="ghost" onClick={() => setLimit((l) => l + 10)}>
                Show {Math.min(10, list.length - limit)} more
              </Button>
            </div>
          )}
        </div>
      )}
    </AccountShell>
  );
}
