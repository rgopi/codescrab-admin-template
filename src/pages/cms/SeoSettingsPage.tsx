import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Alert, Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useCmsPages, usePosts } from './data';
import { SearchPreview } from './shared';

interface Issue {
  id: string;
  title: string;
  path: string;
  problems: string[];
  to: string;
}
interface Redirect {
  id: string;
  from: string;
  to: string;
  type: '301' | '302';
  hits: number;
}

function General() {
  const toast = useToast();
  const [s, setS] = useState({
    siteName: 'Your Company/Business Name',
    separator: '|',
    titleTpl: '%page% | %site%',
    description: 'Shop handmade clothing, home goods and gifts from Indian makers. Free shipping over ₹999.',
    ogImage: 'https://yourdomain.com/media/og-default.jpg',
    twitter: '@yourdomain',
    canonical: 'https://yourdomain.com',
    indexable: true,
    sitemap: true,
    schema: 'Organization',
  });
  const set = (p: Partial<typeof s>) => setS((x) => ({ ...x, ...p }));
  const sample = s.titleTpl.replace('%page%', 'About us').replace('%site%', s.siteName).replace('|', s.separator);
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
      <div className="min-w-0 space-y-6">
        <Card title="Site identity">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Site name">
              <Input value={s.siteName} onChange={(e) => set({ siteName: e.target.value })} />
            </Field>
            <Field label="Title template" hint="%page% and %site% are replaced on each page">
              <Input value={s.titleTpl} onChange={(e) => set({ titleTpl: e.target.value })} />
            </Field>
            <Field label="Default meta description" className="sm:col-span-2" hint={`${s.description.length}/155 characters`}>
              <Textarea rows={2} value={s.description} onChange={(e) => set({ description: e.target.value })} />
            </Field>
            <Field label="Canonical domain">
              <Input value={s.canonical} onChange={(e) => set({ canonical: e.target.value })} />
            </Field>
            <Field label="Structured data type">
              <Select value={s.schema} onChange={(e) => set({ schema: e.target.value })}>
                <option>Organization</option>
                <option>LocalBusiness</option>
                <option>OnlineStore</option>
              </Select>
            </Field>
          </div>
        </Card>
        <Card title="Social sharing">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Default share image" hint="1200 × 630 pixels works on most networks">
              <Input value={s.ogImage} onChange={(e) => set({ ogImage: e.target.value })} />
            </Field>
            <Field label="X (Twitter) handle">
              <Input value={s.twitter} onChange={(e) => set({ twitter: e.target.value })} />
            </Field>
          </div>
        </Card>
        <Card title="Indexing">
          <div className="grid gap-4">
            <Switch checked={s.indexable} onChange={(indexable) => set({ indexable })} label="Let search engines index the site" description="Turn off for a staging site." />
            {!s.indexable && <Alert tone="warning" title="Search engines are blocked">Your pages will drop out of search results. Turn this back on before launch.</Alert>}
            <Switch checked={s.sitemap} onChange={(sitemap) => set({ sitemap })} label="Generate sitemap.xml" description="Updated whenever you publish a post or page." />
          </div>
        </Card>
        <Button icon="check" onClick={() => toast.success('SEO settings saved')}>Save settings</Button>
      </div>
      <div className="min-w-0 space-y-6">
        <Card title="Search preview">
          <SearchPreview title={sample} description={s.description} path="/about" />
        </Card>
        <Card title="Head tags">
          <CodeBlock
            language="html"
            code={`<title>${sample}</title>\n<meta name="description" content="${s.description.slice(0, 60)}…">\n<link rel="canonical" href="${s.canonical}/about">\n<meta property="og:image" content="${s.ogImage}">\n<meta name="twitter:site" content="${s.twitter}">${s.indexable ? '' : '\n<meta name="robots" content="noindex">'}`}
          />
        </Card>
      </div>
    </div>
  );
}

function Audit() {
  const posts = usePosts();
  const pages = useCmsPages();
  const issues = useMemo<Issue[]>(() => {
    const check = (title: string, desc: string, body: string) => {
      const p: string[] = [];
      if (title.length > 60) p.push('Title over 60 characters');
      if (!desc) p.push('No meta description');
      else if (desc.length < 70) p.push('Meta description too short');
      if (!/<h2/.test(body)) p.push('No sub-headings');
      if (body.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length < 300) p.push('Under 300 words');
      return p;
    };
    return [
      ...posts.map((x) => ({ id: x.id, title: x.title, path: `/blog/${x.slug}`, problems: check(x.seoTitle, x.seoDescription, x.body), to: `/cms/posts/edit?id=${x.id}` })),
      ...pages.map((x) => ({ id: x.id, title: x.title, path: `/${x.slug}`, problems: check(x.seoTitle, x.seoDescription, x.body), to: `/cms/pages/edit?id=${x.id}` })),
    ];
  }, [posts, pages]);
  const good = issues.filter((i) => i.problems.length <= 1).length;
  const score = Math.round((good / Math.max(1, issues.length)) * 60 + 30);
  const cols: DataColumn<Issue>[] = [
    { key: 'title', header: 'Page', sortable: true, cell: (r) => <span><Link to={r.to} className="font-medium text-fg hover:text-link">{r.title}</Link><span className="block text-xs text-fg-muted">{r.path}</span></span> },
    { key: 'score', header: 'Issues', align: 'end', sortable: true, accessor: (r) => r.problems.length, cell: (r) => <Badge tone={r.problems.length === 0 ? 'success' : r.problems.length < 3 ? 'warning' : 'danger'}>{r.problems.length}</Badge> },
    { key: 'problems', header: 'What to fix', accessor: (r) => r.problems.join('; '), cell: (r) => (r.problems.length ? <ul className="list-disc ps-4 text-sm">{r.problems.map((p) => <li key={p}>{p}</li>)}</ul> : <span className="text-success-soft-fg">All good</span>) },
  ];
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-fg-muted">SEO score</p>
          <p className="text-3xl font-semibold text-fg tabular-nums">{score}<span className="text-base text-fg-muted">/100</span></p>
          <Progress value={score} tone={score > 75 ? 'success' : score > 50 ? 'warning' : 'danger'} className="mt-2" />
        </Card>
        <Card>
          <p className="text-sm text-fg-muted">Pages checked</p>
          <p className="text-3xl font-semibold text-fg tabular-nums">{issues.length}</p>
          <p className="text-xs text-fg-muted">Posts and pages, including drafts</p>
        </Card>
        <Card>
          <p className="text-sm text-fg-muted">Need attention</p>
          <p className="text-3xl font-semibold text-fg tabular-nums">{issues.length - good}</p>
          <p className="text-xs text-fg-muted">Two or more issues</p>
        </Card>
      </div>
      <DataTable data={issues} columns={cols} rowKey={(r) => r.id} searchable defaultPageSize={10} exportFileName="seo-audit" />
    </div>
  );
}

function Redirects() {
  const toast = useToast();
  const [rows, setRows] = useState<Redirect[]>([
    { id: 'r1', from: '/blog/upi-payments', to: '/blog/how-to-accept-upi-payments-on-your-store', type: '301', hits: 1240 },
    { id: 'r2', from: '/refund-policy', to: '/returns', type: '301', hits: 386 },
    { id: 'r3', from: '/sale', to: '/diwali', type: '302', hits: 92 },
  ]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [type, setType] = useState<Redirect['type']>('301');
  const [err, setErr] = useState('');
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from.startsWith('/') || !(to.startsWith('/') || to.startsWith('https://'))) return setErr('Start "from" with / and "to" with / or https://');
    if (from === to) return setErr('A page cannot redirect to itself.');
    if (rows.some((r) => r.from === from)) return setErr('There is already a redirect from this address.');
    if (rows.some((r) => r.from === to && r.to === from)) return setErr('This would create a redirect loop.');
    setRows([{ id: `r${Date.now()}`, from, to, type, hits: 0 }, ...rows]);
    setFrom('');
    setTo('');
    setErr('');
    toast.success('Redirect added');
  };
  return (
    <div className="space-y-6">
      <Card title="Add a redirect">
        <form onSubmit={add} className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_1fr_8rem_auto]">
          <Field label="From" error={err || undefined}>
            <Input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="/old-address" />
          </Field>
          <Field label="To">
            <Input value={to} onChange={(e) => setTo(e.target.value)} placeholder="/new-address" />
          </Field>
          <Field label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value as Redirect['type'])}>
              <option value="301">301 permanent</option>
              <option value="302">302 temporary</option>
            </Select>
          </Field>
          <Button type="submit" icon="plus" className="md:mt-6">Add</Button>
        </form>
      </Card>
      <Card flush>
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm">
              <code className="break-all text-fg">{r.from}</code>
              <Icon name="arrow-right" size={14} className="text-fg-subtle" />
              <code className="min-w-0 flex-1 break-all text-fg">{r.to}</code>
              <Badge size="sm" tone={r.type === '301' ? 'info' : 'secondary'}>{r.type}</Badge>
              <span className="text-fg-muted">{r.hits} hits</span>
              <Button size="xs" variant="ghost" tone="danger" icon="trash" aria-label={`Delete redirect from ${r.from}`} onClick={() => setRows(rows.filter((x) => x.id !== r.id))} />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Robots() {
  const toast = useToast();
  const [text, setText] = useState('User-agent: *\nDisallow: /admin\nDisallow: /cart\nDisallow: /checkout\n\nSitemap: https://yourdomain.com/sitemap.xml');
  return (
    <Card title="robots.txt" subtitle="Tells search engines which parts of the site to skip.">
      <Textarea rows={9} value={text} onChange={(e) => setText(e.target.value)} className="font-mono text-sm" aria-label="robots.txt" />
      {/Disallow:\s*\/\s*$/m.test(text) && <Alert tone="danger" className="mt-3" title="This blocks the whole site">Remove "Disallow: /" unless this is a staging site.</Alert>}
      <Button className="mt-3" icon="check" onClick={() => toast.success('robots.txt saved')}>Save</Button>
    </Card>
  );
}

export default function SeoSettingsPage() {
  return (
    <>
      <PageHeader title="SEO settings" description="Titles, sharing, indexing, redirects and a content audit." breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'SEO settings' }]} />
      <Tabs
        tabs={[
          { id: 'general', label: 'General', icon: 'settings', content: <General /> },
          { id: 'audit', label: 'Content audit', icon: 'check-circle', content: <Audit /> },
          { id: 'redirects', label: 'Redirects', icon: 'arrow-right', content: <Redirects /> },
          { id: 'robots', label: 'robots.txt', icon: 'file-code', content: <Robots /> },
        ]}
      />
    </>
  );
}
