import { useState } from 'react';
import { Card } from '@/components/cards/Card';
import { Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { FileManager, fileIcon, type FileEntry } from '@/plugins/filemanager/FileManager';
import { cn } from '@/utilities/cn';

const d = (ago: number) => new Date(2026, 11, 16 - ago, 11, 20);
const f = (id: string, name: string, parentId: string | null, size?: number, ago = 2, mime?: string): FileEntry => ({ id, name, parentId, type: size === undefined ? 'folder' : 'file', size, modified: d(ago), mime });
const FILES: FileEntry[] = [
  f('img', 'Product photos', null, undefined, 1),
  f('i1', 'kurta-indigo-front.jpg', 'img', 2_400_000, 1, 'image/jpeg'),
  f('i2', 'kurta-indigo-back.jpg', 'img', 2_150_000, 1, 'image/jpeg'),
  f('i3', 'diya-set.png', 'img', 3_800_000, 4, 'image/png'),
  f('diwali', 'Diwali 2026', 'img', undefined, 40),
  f('i4', 'hamper-lineup.jpg', 'diwali', 4_100_000, 40, 'image/jpeg'),
  f('mkt', 'Marketing', null, undefined, 3),
  f('m1', 'year-end-sale-banner.psd', 'mkt', 48_000_000, 3),
  f('m2', 'brand-guidelines.pdf', 'mkt', 6_200_000, 60),
  f('m3', 'launch-video.mp4', 'mkt', 182_000_000, 12, 'video/mp4'),
  f('fin', 'Finance', null, undefined, 5),
  f('f1', 'gst-returns-nov.xlsx', 'fin', 340_000, 2),
  f('f2', 'budget-2027.xlsx', 'fin', 512_000, 6),
  f('f3', 'bank-statement-nov.pdf', 'fin', 920_000, 14),
  f('ops', 'Operations', null, undefined, 8),
  f('o1', 'courier-rate-card.pdf', 'ops', 214_000, 1),
  f('o2', 'warehouse-sop.docx', 'ops', 88_000, 30),
  f('o3', 'packing-checklist.docx', 'ops', 41_000, 30),
  f('r1', 'company-profile.pdf', null, 3_100_000, 20),
  f('r2', 'notes.txt', null, 4_000, 0),
  f('r3', 'backup-dec.zip', null, 640_000_000, 1, 'application/zip'),
];
const QUOTA = 15 * 1024 ** 3;
const TYPES: { label: string; test: RegExp; tone: string }[] = [
  { label: 'Images', test: /\.(jpe?g|png|gif|webp|svg|psd)$/i, tone: 'bg-primary' },
  { label: 'Videos', test: /\.(mp4|mov|webm)$/i, tone: 'bg-danger' },
  { label: 'Documents', test: /\.(pdf|docx?|xlsx?|txt|pptx?)$/i, tone: 'bg-success' },
  { label: 'Other', test: /./, tone: 'bg-warning' },
];
const fmt = (b: number) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(1)} GB` : b >= 1024 ** 2 ? `${(b / 1024 ** 2).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default function FileManagerPage() {
  const toast = useToast();
  const [files, setFiles] = useState(FILES);
  const docs = files.filter((x) => x.type === 'file');
  // Pretend older uploads take up most of the space so the meter looks real.
  const base = 6.2 * 1024 ** 3;
  const used = base + docs.reduce((a, x) => a + (x.size ?? 0), 0);
  const byType = TYPES.map((t, i) => ({ ...t, size: docs.filter((x) => TYPES.findIndex((y) => y.test.test(x.name)) === i).reduce((a, x) => a + (x.size ?? 0), 0) + (i === 0 ? base * 0.5 : i === 1 ? base * 0.3 : i === 2 ? base * 0.15 : base * 0.05) }));
  const recent = [...docs].sort((a, b) => +b.modified - +a.modified).slice(0, 5);

  return (
    <>
      <PageHeader title="File manager" description="Upload, organise and share your files." breadcrumbs={[{ label: 'Applications' }, { label: 'File manager' }]} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <FileManager files={files} onChange={setFiles} rootLabel="My files" height={600} className="w-full min-w-0" onOpen={(x) => toast.info(`Opening ${x.name}`, 'Connect your storage to preview files.')} />
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <Card title="Storage">
            <p className="text-2xl font-semibold text-fg">{fmt(used)} <span className="text-sm font-normal text-fg-muted">of {fmt(QUOTA)}</span></p>
            <Progress value={(used / QUOTA) * 100} className="mt-3" label="Storage used" />
            <div className="mt-4 flex h-2 overflow-hidden rounded-full" aria-hidden="true">
              {byType.map((t) => <span key={t.label} className={t.tone} style={{ width: `${(t.size / used) * 100}%` }} />)}
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {byType.map((t) => (
                <li key={t.label} className="flex items-center gap-2">
                  <span className={cn('size-2.5 rounded-full', t.tone)} />
                  <span className="flex-1 text-fg">{t.label}</span>
                  <span className="tabular-nums text-fg-muted">{fmt(t.size)}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Recent files">
            <ul className="space-y-3">
              {recent.map((x) => (
                <li key={x.id} className="flex items-center gap-3 text-sm">
                  <Icon name={fileIcon(x)} size={20} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-fg">{x.name}</span>
                    <span className="text-xs text-fg-muted">{fmt(x.size ?? 0)} · {x.modified.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
