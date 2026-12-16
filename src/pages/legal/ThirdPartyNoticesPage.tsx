import { useState } from 'react';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Badge } from '@/components/feedback/Feedback';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { MIT, THIRD_PARTY, type Kind } from './data';

const KINDS: ('All' | Kind)[] = ['All', 'Runtime library', 'Bundled data', 'Build tool'];

/** Every third-party library and dataset, with its copyright notice and full licence text. */
export default function ThirdPartyNoticesPage() {
  const [kind, setKind] = useState<'All' | Kind>('All');
  const [q, setQ] = useState('');
  const t = q.trim().toLowerCase();
  const list = THIRD_PARTY.filter((x) => (kind === 'All' || x.kind === kind) && (!t || `${x.name} ${x.licence} ${x.usedFor}`.toLowerCase().includes(t)));
  return (
    <>
      <PageHeader title="Third-party notices" description="Copyright notices and licences for the libraries and data that ship with CodeScrab Admin. The same list is in THIRD_PARTY_NOTICES.md." breadcrumbs={[{ label: 'Legal', to: '/legal/license' }, { label: 'Third-party notices' }]} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-1 overflow-x-auto" role="group" aria-label="Type">
          {KINDS.map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn('whitespace-nowrap rounded-full border px-3 py-1 text-sm', kind === k ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg hover:border-border-strong')}>
              {k} <span className="opacity-70">{k === 'All' ? THIRD_PARTY.length : THIRD_PARTY.filter((x) => x.kind === k).length}</span>
            </button>
          ))}
        </div>
        <Input icon="search" aria-label="Search notices" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
      </div>
      <div className="grid gap-4">
        {list.map((x) => (
          <Card key={x.id} title={<span className="flex flex-wrap items-center gap-2">{x.name} <span className="text-sm font-normal text-fg-muted">{x.version}</span></span>} actions={<Badge tone="success" variant="outline">{x.licence}</Badge>}>
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[8rem_minmax(0,1fr)]">
              <dt className="text-fg-muted">Type</dt><dd className="text-fg">{x.kind}</dd>
              <dt className="text-fg-muted">Used for</dt><dd className="text-fg">{x.usedFor}</dd>
              <dt className="text-fg-muted">In this project</dt><dd className="break-words font-mono text-xs text-fg">{x.usedIn}</dd>
              <dt className="text-fg-muted">Copyright</dt><dd className="whitespace-pre-line text-fg">{x.copyright}</dd>
              <dt className="text-fg-muted">Source</dt>
              <dd><a href={x.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 break-all text-link hover:underline">{x.url} <Icon name="external-link" size={13} /></a></dd>
            </dl>
            {x.licence === 'MIT' && (
              <details className="mt-4 group">
                <summary className="cursor-pointer text-sm font-medium text-link">Show licence text</summary>
                <CodeBlock code={x.text ?? MIT(x.copyright)} className="mt-2" maxHeight="20rem" />
              </details>
            )}
            {x.licence === 'Apache-2.0' && <p className="mt-4 text-sm text-fg-muted">Licensed under the Apache License 2.0, https://www.apache.org/licenses/LICENSE-2.0. Used only to build the project; it is not part of the shipped files.</p>}
            {x.licence === 'Public domain' && <p className="mt-4 text-sm text-fg-muted">No licence text is required. Credit line used: “Made with Natural Earth.”</p>}
          </Card>
        ))}
        {list.length === 0 && <p className="text-sm text-fg-muted">Nothing matches.</p>}
      </div>
    </>
  );
}
