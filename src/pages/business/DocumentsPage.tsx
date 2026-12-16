import { useState } from 'react';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { FileManager, fileIcon, type FileEntry } from '@/plugins/filemanager/FileManager';
import { day } from './data';

const f = (id: string, name: string, parentId: string | null, size?: number, ago = 3, mime?: string): FileEntry => ({ id, name, parentId, type: size === undefined ? 'folder' : 'file', size, modified: day(-ago), mime });
const FILES: FileEntry[] = [
  f('legal', 'Legal', null, undefined, 4),
  f('l1', 'Certificate of incorporation.pdf', 'legal', 412_000, 900),
  f('l2', 'GST registration certificate.pdf', 'legal', 188_000, 600),
  f('l3', 'Trademark filing.pdf', 'legal', 1_240_000, 40),
  f('contracts', 'Contracts', 'legal', undefined, 4),
  f('c1', 'MSA - Sunrise Gifting Desk.pdf', 'contracts', 320_000, 12),
  f('c2', 'Supply agreement - Indigo Looms.pdf', 'contracts', 290_000, 30),
  f('c3', 'Office lease Bengaluru.pdf', 'contracts', 2_100_000, 210),
  f('hr', 'People', null, undefined, 2),
  f('h1', 'Employee handbook 2026.pdf', 'hr', 3_400_000, 60),
  f('h2', 'Leave policy.docx', 'hr', 52_000, 90),
  f('h3', 'Holiday list 2027.xlsx', 'hr', 18_000, 2),
  f('h4', 'Offer letter template.docx', 'hr', 41_000, 120),
  f('fin', 'Finance', null, undefined, 1),
  f('f1', 'Budget FY 2026-27.xlsx', 'fin', 210_000, 1),
  f('f2', 'Q2 board pack.pptx', 'fin', 6_800_000, 45),
  f('f3', 'GSTR-3B November.pdf', 'fin', 96_000, 5),
  f('brand', 'Brand', null, undefined, 20),
  f('b1', 'Brand guidelines.pdf', 'brand', 8_900_000, 200),
  f('b2', 'Logo pack.zip', 'brand', 14_200_000, 200),
  f('b3', 'Packaging dieline.svg', 'brand', 420_000, 20, 'image/svg+xml'),
];
const RECENT = [
  { name: 'Holiday list 2027.xlsx', who: 'Divya Menon', what: 'uploaded', when: '2 hours ago' },
  { name: 'Budget FY 2026-27.xlsx', who: 'Rohan Mehta', what: 'edited', when: 'Yesterday' },
  { name: 'GSTR-3B November.pdf', who: 'Gopi Ram', what: 'uploaded', when: '5 days ago' },
  { name: 'MSA - Sunrise Gifting Desk.pdf', who: 'Kabir Singh', what: 'shared with the client', when: '12 days ago' },
];

export default function DocumentsPage() {
  const toast = useToast();
  const [files, setFiles] = useState(FILES);
  const used = files.reduce((a, x) => a + (x.size ?? 0), 0);
  return (
    <>
      <PageHeader title="Documents" description="Company files: legal, people, finance and brand." breadcrumbs={[{ label: 'Business' }, { label: 'Documents' }]} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <FileManager files={files} onChange={setFiles} rootLabel="Company files" onOpen={(x) => toast.info(`Opening ${x.name}`, 'Connect your storage to preview files.')} height={560} className="w-full min-w-0" />
        <div className="space-y-6">
          <Card title="Recent activity">
            <ul className="space-y-4">
              {RECENT.map((r) => (
                <li key={r.name} className="flex gap-3 text-sm">
                  <Avatar name={r.who} size="sm" />
                  <div className="min-w-0">
                    <p className="text-fg">
                      <span className="font-medium">{r.who}</span> {r.what}
                    </p>
                    <p className="flex items-center gap-1 truncate text-fg-muted">
                      <Icon name={fileIcon({ type: 'file', name: r.name })} size={14} /> {r.name}
                    </p>
                    <p className="text-xs text-fg-subtle">{r.when}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Storage">
            <p className="text-2xl font-semibold text-fg tabular-nums">{(used / 1e6).toFixed(1)} MB</p>
            <p className="text-sm text-fg-muted">of 10 GB · {files.filter((x) => x.type === 'file').length} files</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="info" variant="outline">Versioning on</Badge>
              <Badge tone="success" variant="outline">Backed up daily</Badge>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
