import { useState } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CopyButton } from '@/components/data/CodeBlock';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { LAST_CHECKED, UPDATES, type Impact } from './data';

type Window = 'today' | '12' | '24' | '168' | 'all';
const IMPACT_TONE: Record<Impact, 'success' | 'info' | 'secondary'> = { Applied: 'success', Documented: 'info', 'No change needed': 'secondary' };
/** Calendar day in India time, as YYYY-MM-DD. */
const istDay = (iso: string) => new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const IST = (iso: string) => new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/**
 * Upstream changes to bundled third-party code and data, and what was done
 * about each. Periods are measured back from the last check (and Today is that
 * day in India time), so the list does not empty itself as time passes.
 */
export default function ThirdPartyUpdatesPage() {
  const [win, setWin] = useState<Window>('today');
  const checked = new Date(LAST_CHECKED).getTime();
  const list = UPDATES.filter((u) => win === 'all' || (win === 'today' ? istDay(u.at) === istDay(LAST_CHECKED) : checked - new Date(u.at).getTime() <= Number(win) * 3_600_000)).sort((a, b) => b.at.localeCompare(a.at));
  const label = win === 'all' ? 'all time' : win === 'today' ? 'the day' : win === '168' ? 'the 7 days' : `the ${win} hours`;

  return (
    <>
      <PageHeader title="Third-party updates" description="Changes in the libraries and data bundled with the template, and how each one was handled." breadcrumbs={[{ label: 'Legal', to: '/legal/license' }, { label: 'Third-party updates' }]} />
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="max-w-full overflow-x-auto">
          <SegmentedControl label="Period" value={win} onChange={setWin} options={[{ value: 'today', label: `Today, ${new Date(LAST_CHECKED).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' })}` }, { value: '12', label: 'Last 12 hours' }, { value: '24', label: '24 hours' }, { value: '168', label: '7 days' }, { value: 'all', label: 'All' }]} />
        </div>
        <p className="text-sm text-fg-muted">Last checked {IST(LAST_CHECKED)} IST</p>
      </div>
      <div className="mb-6 grid grid-cols-3 gap-2 sm:gap-4">
        {(['Applied', 'Documented', 'No change needed'] as Impact[]).map((i) => (
          <div key={i} className="min-w-0 rounded-card border border-border bg-surface p-3 sm:p-4">
            <p className="truncate text-sm text-fg-muted" title={i}>{i}</p>
            <p className="mt-1 text-2xl font-semibold text-fg">{list.filter((u) => u.impact === i).length}</p>
          </div>
        ))}
      </div>
      {list.length === 0 ? (
        <EmptyState icon="check-circle" title={`No upstream changes in ${label} before the last check`} />
      ) : (
        <ol className="relative ms-3 border-s-2 border-border">
          {list.map((u) => (
            <li key={u.id} className="relative mb-6 ps-6 last:mb-0">
              <span className="absolute -start-[0.6875rem] top-4 grid size-5 place-items-center rounded-full bg-surface ring-2 ring-border">
                <Icon name={u.impact === 'Applied' ? 'check' : u.impact === 'Documented' ? 'file-text' : 'minus'} size={11} className="text-fg-muted" />
              </span>
              <Card
                title={u.title}
                subtitle={`${u.source} · ${IST(u.at)} IST`}
                actions={<Badge tone={IMPACT_TONE[u.impact]}>{u.impact}</Badge>}
              >
                <p className="text-sm text-fg">{u.detail}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {u.files.map((f) => <code key={f} className="rounded bg-surface-muted px-1.5 py-0.5 text-xs text-fg-muted">{f}</code>)}
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                  <span className="flex items-center gap-1">
                    <code className="font-mono text-xs text-fg-muted">{u.sha.slice(0, 7)}</code>
                    <CopyButton text={u.sha} label="Copy full commit ID" />
                  </span>
                  <a href={`https://github.com/${u.repo}/commit/${u.sha}`} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-link hover:underline">View commit <Icon name="external-link" size={13} /></a>
                  {u.pr && <a href={`https://github.com/${u.repo}/pull/${u.pr}`} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-link hover:underline">Pull request #{u.pr} <Icon name="external-link" size={13} /></a>}
                </div>
              </Card>
            </li>
          ))}
        </ol>
      )}
      <Card title="How to check for updates" className="mt-8">
        <ol className="list-decimal space-y-1 ps-5 text-sm text-fg">
          <li>Look at the source’s commit history since the last check (for flags: github.com/lipis/flag-icons/commits).</li>
          <li>For changed files you ship, download them into <code>.data-downloads/</code>, review them, then copy them into <code>public/</code> or rebuild with <code>tools/geo/build.py</code>.</li>
          <li>Add an entry to <code>UPDATES</code> in <code>src/pages/legal/data.ts</code>, set <code>LAST_CHECKED</code>, and update <Link to="/legal/third-party" className="text-link hover:underline">the notices</Link> if a version or licence changed.</li>
        </ol>
      </Card>
    </>
  );
}
