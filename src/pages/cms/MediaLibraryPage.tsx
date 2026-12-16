import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CopyButton } from '@/components/data/CodeBlock';
import { EmptyState, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { FileInput } from '@/components/forms/Upload';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { FileManager, type FileEntry } from '@/plugins/filemanager/FileManager';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { COVERS } from './data';

type Kind = 'image' | 'video' | 'document' | 'audio';
interface Media {
  id: string;
  name: string;
  kind: Kind;
  size: number;
  width?: number;
  height?: number;
  uploaded: string;
  by: string;
  alt: string;
  caption: string;
  usedIn: number;
  tone: number;
}
const KIND_ICON: Record<Kind, string> = { image: 'image', video: 'video', document: 'file-text', audio: 'music' };
const SEED: [string, Kind, number][] = [
  ['diwali-banner.jpg', 'image', 412000], ['winter-sale-hero.png', 'image', 908000], ['kurta-indigo-front.jpg', 'image', 256000], ['kurta-indigo-back.jpg', 'image', 241000],
  ['team-offsite-goa.jpg', 'image', 1820000], ['logo-dark.svg', 'image', 6200], ['logo-light.svg', 'image', 6100], ['product-demo.mp4', 'video', 24800000],
  ['founder-interview.mp4', 'video', 61200000], ['size-chart.pdf', 'document', 182000], ['return-policy.pdf', 'document', 96000], ['podcast-ep12.mp3', 'audio', 18400000],
  ['spice-shop-kochi.jpg', 'image', 712000], ['upi-checkout-flow.png', 'image', 338000], ['gst-guide.pdf', 'document', 420000], ['newsletter-header.png', 'image', 192000],
];
const INITIAL: Media[] = SEED.map(([name, kind, size], i) => ({
  id: `m${i + 1}`,
  name,
  kind,
  size,
  width: kind === 'image' ? [1920, 1600, 1200, 800][i % 4] : undefined,
  height: kind === 'image' ? [1080, 900, 1500, 800][i % 4] : undefined,
  uploaded: `${(i * 2) % 27 + 1} ${i < 8 ? 'Dec' : 'Nov'} 2026`,
  by: ['Gopi Ram', 'Meera Iyer', 'Arjun Nair'][i % 3]!,
  alt: kind === 'image' ? name.replace(/\.[a-z]+$/, '').replace(/-/g, ' ') : '',
  caption: '',
  usedIn: (i * 3) % 5,
  tone: i % COVERS.length,
}));
const size = (b: number) => (b >= 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);
const QUOTA = 2e9;

function Thumb({ m, className }: { m: Media; className?: string }) {
  return (
    <span className={cn('grid place-items-center bg-gradient-to-br text-white', m.kind === 'image' ? COVERS[m.tone] : 'from-surface-muted to-surface-muted text-fg-muted', className)}>
      <Icon name={KIND_ICON[m.kind]} size={28} className={m.kind === 'image' ? 'opacity-80' : ''} />
    </span>
  );
}

function Library() {
  const toast = useToast();
  const dialogs = useDialogs();
  const [items, setItems] = useState(INITIAL);
  const [kind, setKind] = useState<'all' | Kind>('all');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const [sel, setSel] = useState<string | null>(INITIAL[0]!.id);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const l = items.filter((m) => (kind === 'all' || m.kind === kind) && (!t || m.name.includes(t) || m.alt.toLowerCase().includes(t)));
    return sort === 'size' ? [...l].sort((a, b) => b.size - a.size) : sort === 'name' ? [...l].sort((a, b) => a.name.localeCompare(b.name)) : l;
  }, [items, kind, q, sort]);
  const cur = items.find((m) => m.id === sel);
  const used = items.reduce((a, m) => a + m.size, 0);
  const patch = (p: Partial<Media>) => setItems((l) => l.map((m) => (m.id === sel ? { ...m, ...p } : m)));

  const upload = (files: File[]) => {
    const tooBig = files.filter((f) => f.size > 50e6);
    if (tooBig.length) toast.error('Some files are too large', `${tooBig.map((f) => f.name).join(', ')} is over 50 MB.`);
    const ok = files.filter((f) => f.size <= 50e6);
    const added: Media[] = ok.map((f, i) => ({
      id: `u${Date.now()}${i}`,
      name: f.name.toLowerCase().replace(/\s+/g, '-'),
      kind: f.type.startsWith('image') ? 'image' : f.type.startsWith('video') ? 'video' : f.type.startsWith('audio') ? 'audio' : 'document',
      size: f.size,
      uploaded: 'Just now',
      by: 'Gopi Ram',
      alt: '',
      caption: '',
      usedIn: 0,
      tone: i % COVERS.length,
    }));
    if (added.length) {
      setItems((l) => [...added, ...l]);
      setSel(added[0]!.id);
      toast.success(`${added.length} file${added.length > 1 ? 's' : ''} uploaded`);
    }
  };
  const remove = async () => {
    if (!cur) return;
    if (!(await dialogs.confirm({ title: `Delete ${cur.name}?`, message: cur.usedIn ? `It is used in ${cur.usedIn} posts or pages, which will show a broken image.` : 'This cannot be undone.', confirmLabel: 'Delete' }))) return;
    setItems((l) => l.filter((m) => m.id !== cur.id));
    setSel(null);
    toast.success('File deleted');
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="overflow-x-auto">
          <SegmentedControl
            label="Type"
            value={kind}
            onChange={setKind}
            options={[
              { value: 'all', label: 'All' },
              { value: 'image', label: 'Images' },
              { value: 'video', label: 'Videos' },
              { value: 'document', label: 'Documents' },
              { value: 'audio', label: 'Audio' },
            ]}
          />
        </span>
        <Input aria-label="Search media" icon="search" placeholder="Search by name or alt text" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="w-40">
          <option value="new">Newest</option>
          <option value="name">Name</option>
          <option value="size">Largest</option>
        </Select>
        <FileInput multiple accept="image/*,video/*,audio/*,.pdf" buttonLabel="Upload" onFiles={upload} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {list.length === 0 ? (
          <EmptyState icon="image" title="No files match" description="Try another type or search." />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" aria-label="Media files">
            {list.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={sel === m.id}
                  onClick={() => setSel(m.id)}
                  className={cn('group w-full overflow-hidden rounded-card border bg-surface text-start', sel === m.id ? 'border-primary ring-2 ring-primary' : 'border-border hover:border-border-strong')}
                >
                  <Thumb m={m} className="aspect-[4/3] w-full" />
                  <span className="block truncate px-2.5 pt-2 text-xs font-medium text-fg">{m.name}</span>
                  <span className="block px-2.5 pb-2 text-xs text-fg-muted">{size(m.size)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="space-y-4">
          {cur ? (
            <Card title="File details" flush>
              <Thumb m={cur} className="aspect-video w-full" />
              <div className="space-y-4 p-4">
                <div className="text-sm">
                  <p className="break-all font-medium text-fg">{cur.name}</p>
                  <p className="text-fg-muted">
                    {size(cur.size)} {cur.width && `· ${cur.width} × ${cur.height}`} · {cur.uploaded} by {cur.by}
                  </p>
                  <p className="text-fg-muted">{cur.usedIn ? `Used in ${cur.usedIn} posts or pages` : 'Not used yet'}</p>
                </div>
                <Field label="File address">
                  <div className="flex items-center gap-1">
                    <Input readOnly value={`https://yourdomain.com/media/${cur.name}`} className="flex-1" />
                    <CopyButton text={`https://yourdomain.com/media/${cur.name}`} label="Copy address" />
                  </div>
                </Field>
                {cur.kind === 'image' && (
                  <Field label="Alt text" hint={cur.alt ? 'Describes the image for screen readers and search engines.' : 'Missing: add a short description.'}>
                    <Input value={cur.alt} onChange={(e) => patch({ alt: e.target.value })} invalid={!cur.alt} />
                  </Field>
                )}
                <Field label="Caption" optional>
                  <Textarea rows={2} value={cur.caption} onChange={(e) => patch({ caption: e.target.value })} />
                </Field>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => toast.success('Details saved')}>
                    Save
                  </Button>
                  <Button size="sm" variant="ghost" tone="danger" icon="trash" onClick={() => void remove()}>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <EmptyState compact icon="mouse-pointer" title="Select a file" description="Its details show here." />
          )}
          <Card>
            <Progress value={used} max={QUOTA} label="Storage" />
            <p className="mt-1 text-xs text-fg-muted">
              {size(used)} of 2 GB used · {items.length} files
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}

const d = (n: number) => new Date(2026, 11, 16 - n);
const FOLDERS: FileEntry[] = [
  { id: 'blog', name: 'Blog', parentId: null, type: 'folder', modified: d(1) },
  { id: 'b1', name: 'diwali-banner.jpg', parentId: 'blog', type: 'file', size: 412000, mime: 'image/jpeg', modified: d(2) },
  { id: 'b2', name: 'spice-shop-kochi.jpg', parentId: 'blog', type: 'file', size: 712000, mime: 'image/jpeg', modified: d(9) },
  { id: 'pages', name: 'Pages', parentId: null, type: 'folder', modified: d(3) },
  { id: 'p1', name: 'return-policy.pdf', parentId: 'pages', type: 'file', size: 96000, modified: d(12) },
  { id: 'brand', name: 'Brand', parentId: null, type: 'folder', modified: d(30) },
  { id: 'l1', name: 'logo-dark.svg', parentId: 'brand', type: 'file', size: 6200, mime: 'image/svg+xml', modified: d(30) },
  { id: 'l2', name: 'logo-light.svg', parentId: 'brand', type: 'file', size: 6100, mime: 'image/svg+xml', modified: d(30) },
  { id: 'v', name: 'Videos', parentId: null, type: 'folder', modified: d(5) },
  { id: 'v1', name: 'product-demo.mp4', parentId: 'v', type: 'file', size: 24800000, mime: 'video/mp4', modified: d(5) },
];

export default function MediaLibraryPage() {
  const [files, setFiles] = useState(FOLDERS);
  return (
    <>
      <PageHeader title="Media library" description="Images, videos and documents used across the blog and pages." breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Media library' }]} />
      <Tabs
        tabs={[
          { id: 'grid', label: 'Library', icon: 'image', content: <Library /> },
          { id: 'folders', label: 'Folders', icon: 'folder', content: <FileManager files={files} onChange={setFiles} rootLabel="Media" className="w-full" /> },
        ]}
      />
    </>
  );
}
