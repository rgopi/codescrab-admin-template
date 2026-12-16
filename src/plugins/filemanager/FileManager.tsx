import { useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/buttons/Button';
import { Input } from '@/components/forms/Input';
import { ConfirmDialog } from '@/components/modals/Modal';
import { ContextMenu, Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { TreeView, type TreeNode } from '@/plugins/tree/TreeView';
import { cn } from '@/utilities/cn';
import { formatBytes } from '@/utilities/format';

export interface FileEntry {
  id: string;
  name: string;
  /** null for items in the root folder. */
  parentId: string | null;
  type: 'folder' | 'file';
  size?: number;
  modified: Date;
  /** For files: MIME type or extension, used for the icon. */
  mime?: string;
  /** Preview URL for images. */
  url?: string;
}

export interface FileManagerProps {
  files: FileEntry[];
  onChange: (files: FileEntry[]) => void;
  /** Called when a file is opened (double-click or Enter). */
  onOpen?: (file: FileEntry) => void;
  /** Turn picked File objects into entries (upload them first if needed). Default keeps them in memory. */
  onUpload?: (files: File[], folderId: string | null) => Promise<FileEntry[]>;
  rootLabel?: string;
  height?: number;
  className?: string;
}

type SortKey = 'name' | 'size' | 'modified';

export function fileIcon(f: Pick<FileEntry, 'type' | 'name' | 'mime'>) {
  if (f.type === 'folder') return 'folder';
  const ext = f.name.split('.').pop()?.toLowerCase() ?? '';
  const m = f.mime ?? '';
  if (m.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) return 'file-image';
  if (m.startsWith('video/') || ['mp4', 'mov', 'webm'].includes(ext)) return 'file-video';
  if (m.startsWith('audio/') || ['mp3', 'wav', 'ogg'].includes(ext)) return 'file-audio';
  if (ext === 'pdf') return 'file-pdf';
  if (['doc', 'docx'].includes(ext)) return 'file-word';
  if (['xls', 'xlsx'].includes(ext)) return 'file-excel';
  if (ext === 'csv') return 'file-csv';
  if (['zip', 'rar', '7z', 'gz'].includes(ext)) return 'file-zip';
  if (ext === 'json') return 'file-json';
  if (['ts', 'tsx', 'js', 'html', 'css', 'php'].includes(ext)) return 'file-code';
  return 'file-text';
}

const ICON_TONE: Record<string, string> = { folder: 'text-warning', 'file-image': 'text-success', 'file-pdf': 'text-danger', 'file-excel': 'text-success', 'file-word': 'text-info', 'file-video': 'text-secondary', 'file-zip': 'text-warning' };

let seq = 0;
const newId = () => `f${Date.now().toString(36)}${(seq++).toString(36)}`;

/** File manager: folder tree, breadcrumbs, grid and list views, sort, search, upload, new folder, rename, move by drag, delete, details and context menu. */
export function FileManager({ files, onChange, onOpen, onUpload, rootLabel = 'My files', height = 520, className }: FileManagerProps) {
  const [folder, setFolder] = useState<string | null>(null);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: 'name', dir: 1 });
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [renaming, setRenaming] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string[] | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const byId = useMemo(() => new Map(files.map((f) => [f.id, f])), [files]);
  const childrenOf = (id: string | null) => files.filter((f) => f.parentId === id);
  const descendants = (id: string): string[] => childrenOf(id).flatMap((c) => [c.id, ...(c.type === 'folder' ? descendants(c.id) : [])]);
  const sizeOf = (f: FileEntry): number => (f.type === 'file' ? (f.size ?? 0) : childrenOf(f.id).reduce((a, c) => a + sizeOf(c), 0));

  const trail: FileEntry[] = [];
  for (let p = folder ? byId.get(folder) : undefined; p; p = p.parentId ? byId.get(p.parentId) : undefined) trail.unshift(p);

  const q = query.trim().toLowerCase();
  const list = (q ? files.filter((f) => f.name.toLowerCase().includes(q)) : childrenOf(folder)).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    const v = sort.key === 'name' ? a.name.localeCompare(b.name, 'en-IN', { numeric: true }) : sort.key === 'size' ? sizeOf(a) - sizeOf(b) : a.modified.getTime() - b.modified.getTime();
    return v * sort.dir;
  });

  const tree = useMemo(() => {
    const build = (parent: string | null): TreeNode[] =>
      files
        .filter((f) => f.parentId === parent && f.type === 'folder')
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((f) => {
          const kids = build(f.id);
          return { id: f.id, label: f.name, icon: "folder", children: kids.length ? kids : undefined, meta: childrenOf(f.id).length || undefined };
        });
    return [{ id: '__root', label: rootLabel, icon: 'home', children: build(null) }];
  }, [files, rootLabel]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (f: FileEntry) => {
    if (f.type === 'folder') {
      setFolder(f.id);
      setQuery('');
      setSelected(new Set());
      setExpanded((e) => [...new Set([...e, '__root', ...trailIds(f.id)])]);
    } else onOpen?.(f);
  };
  const trailIds = (id: string) => {
    const out: string[] = [];
    for (let p = byId.get(id); p; p = p.parentId ? byId.get(p.parentId) : undefined) out.push(p.id);
    return out;
  };

  const uniqueName = (name: string, parent: string | null, skip?: string) => {
    const taken = new Set(childrenOf(parent).filter((f) => f.id !== skip).map((f) => f.name.toLowerCase()));
    if (!taken.has(name.toLowerCase())) return name;
    const dot = name.lastIndexOf('.');
    const [base, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
    let i = 2;
    while (taken.has(`${base} (${i})${ext}`.toLowerCase())) i++;
    return `${base} (${i})${ext}`;
  };

  const newFolder = () => {
    const f: FileEntry = { id: newId(), name: uniqueName('New folder', folder), parentId: folder, type: 'folder', modified: new Date() };
    onChange([...files, f]);
    setSelected(new Set([f.id]));
    setRenaming(f.id);
  };

  const upload = async (picked: File[]) => {
    if (!picked.length) return;
    const made = onUpload
      ? await onUpload(picked, folder)
      : picked.map((p) => ({ id: newId(), name: uniqueName(p.name, folder), parentId: folder, type: 'file' as const, size: p.size, mime: p.type, modified: new Date(), url: p.type.startsWith('image/') ? URL.createObjectURL(p) : undefined }));
    onChange([...files, ...made]);
  };

  const rename = (id: string, name: string) => {
    const f = byId.get(id);
    setRenaming(null);
    const clean = name.trim().replace(/[\\/:*?"<>|]/g, '');
    if (!f || !clean || clean === f.name) return;
    onChange(files.map((x) => (x.id === id ? { ...x, name: uniqueName(clean, f.parentId, id), modified: new Date() } : x)));
  };

  const move = (ids: string[], target: string | null) => {
    const blocked = new Set(ids.flatMap((id) => [id, ...descendants(id)]));
    if (target && blocked.has(target)) return;
    onChange(files.map((f) => (ids.includes(f.id) && f.parentId !== target ? { ...f, parentId: target, name: uniqueName(f.name, target, f.id) } : f)));
    setSelected(new Set());
  };

  const remove = (ids: string[]) => {
    const all = new Set(ids.flatMap((id) => [id, ...descendants(id)]));
    onChange(files.filter((f) => !all.has(f.id)));
    setSelected(new Set());
  };

  const click = (f: FileEntry, e: React.MouseEvent) => {
    if (e.ctrlKey || e.metaKey) {
      const n = new Set(selected);
      if (n.has(f.id)) n.delete(f.id);
      else n.add(f.id);
      setSelected(n);
    } else if (e.shiftKey && selected.size) {
      const ids = list.map((x) => x.id);
      const last = ids.indexOf([...selected].pop()!);
      const cur = ids.indexOf(f.id);
      setSelected(new Set(ids.slice(Math.min(last, cur), Math.max(last, cur) + 1)));
    } else setSelected(new Set([f.id]));
  };

  const onItemKey = (f: FileEntry) => (e: KeyboardEvent) => {
    if (renaming) return;
    if (e.key === 'Enter') open(f);
    else if (e.key === 'F2') setRenaming(f.id);
    else if (e.key === 'Delete') setConfirm(selected.size ? [...selected] : [f.id]);
    else if (e.key === ' ') {
      e.preventDefault();
      click(f, e as unknown as React.MouseEvent);
    } else if (e.key === 'Backspace' && folder) setFolder(byId.get(folder)?.parentId ?? null);
    else return;
  };

  const menuFor = (f: FileEntry): MenuEntry[] => [
    { id: 'open', label: f.type === 'folder' ? 'Open' : 'Open file', icon: f.type === 'folder' ? 'folder-open' : 'eye', onSelect: () => open(f) },
    { id: 'rename', label: 'Rename', icon: 'pencil', shortcut: 'F2', onSelect: () => setRenaming(f.id) },
    ...(f.parentId ? [{ id: 'up', label: 'Move up a folder', icon: 'arrow-up', onSelect: () => move([f.id], byId.get(f.parentId!)?.parentId ?? null) }] : []),
    { type: 'divider', id: 'd' },
    { id: 'delete', label: 'Delete', icon: 'trash', danger: true, shortcut: 'Del', onSelect: () => setConfirm(selected.has(f.id) ? [...selected] : [f.id]) },
  ];

  // Native drag and drop: move items onto folders; drop OS files to upload.
  const dragStart = (f: FileEntry) => (e: DragEvent) => {
    const ids = selected.has(f.id) ? [...selected] : [f.id];
    e.dataTransfer.setData('text/x-files', JSON.stringify(ids));
    e.dataTransfer.effectAllowed = 'move';
  };
  const dropProps = (target: string | null, key: string) => ({
    onDragOver: (e: DragEvent) => {
      if (e.dataTransfer.types.includes('text/x-files') || e.dataTransfer.types.includes('Files')) {
        e.preventDefault();
        e.stopPropagation();
        setDropTarget(key);
      }
    },
    onDragLeave: () => setDropTarget((k) => (k === key ? null : k)),
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDropTarget(null);
      const raw = e.dataTransfer.getData('text/x-files');
      if (raw) move(JSON.parse(raw) as string[], target);
      else if (e.dataTransfer.files.length) {
        const prev = folder;
        setFolder(target);
        void upload([...e.dataTransfer.files]).finally(() => setFolder(prev));
      }
    },
  });

  const single = selected.size === 1 ? byId.get([...selected][0]!) : undefined;
  const totalSize = files.filter((f) => f.type === 'file').reduce((a, f) => a + (f.size ?? 0), 0);

  const nameCell = (f: FileEntry) =>
    renaming === f.id ? (
      <input
        autoFocus
        defaultValue={f.name}
        aria-label={`Rename ${f.name}`}
        onFocus={(e) => {
          const dot = f.type === 'file' ? f.name.lastIndexOf('.') : -1;
          e.currentTarget.setSelectionRange(0, dot > 0 ? dot : f.name.length);
        }}
        onClick={(e) => e.stopPropagation()}
        onBlur={(e) => rename(f.id, e.currentTarget.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === 'Enter') rename(f.id, e.currentTarget.value);
          if (e.key === 'Escape') setRenaming(null);
        }}
        className="w-full min-w-0 rounded border border-primary bg-surface px-1 text-sm text-fg outline-none"
      />
    ) : (
      <span className="block truncate" title={f.name}>
        {f.name}
      </span>
    );

  return (
    <div className={cn('flex overflow-hidden rounded-card border border-border bg-surface', className)} style={{ height }}>
      <aside className="hidden w-56 shrink-0 flex-col border-e border-border md:flex">
        <div className="flex-1 overflow-y-auto p-2">
          <TreeView
            aria-label="Folders"
            nodes={tree}
            selected={[folder ?? '__root']}
            expanded={[...new Set(['__root', ...expanded])]}
            onExpandedChange={setExpanded}
            onSelectedChange={(ids) => {
              const id = ids[0];
              setFolder(id === '__root' || !id ? null : id);
              setQuery('');
              setSelected(new Set());
            }}
            lines={false}
          />
        </div>
        <div className="border-t border-border p-3 text-xs text-fg-muted">
          <p className="mb-1">{formatBytes(totalSize)} of 5 GB used</p>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (totalSize / 5e9) * 100)}%` }} />
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-2">
          <nav aria-label="Folder path" className="me-auto min-w-0">
            <ol className="flex flex-wrap items-center gap-1 text-sm">
              <li>
                <button type="button" onClick={() => setFolder(null)} {...dropProps(null, 'crumb-root')} className={cn('rounded px-1.5 py-0.5 font-medium hover:bg-surface-muted', !folder ? 'text-fg' : 'text-link', dropTarget === 'crumb-root' && 'bg-primary-soft')}>
                  {rootLabel}
                </button>
              </li>
              {trail.map((t, i) => (
                <li key={t.id} className="flex items-center gap-1">
                  <Icon name="chevron-right" size={14} className="text-fg-subtle rtl:rotate-180" />
                  <button type="button" aria-current={i === trail.length - 1 ? 'page' : undefined} onClick={() => setFolder(t.id)} {...dropProps(t.id, `crumb-${t.id}`)} className={cn('rounded px-1.5 py-0.5 hover:bg-surface-muted', i === trail.length - 1 ? 'font-medium text-fg' : 'text-link', dropTarget === `crumb-${t.id}` && 'bg-primary-soft')}>
                    {t.name}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <Input size="sm" icon="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all files" aria-label="Search files" className="w-44" />
          <Dropdown
            placement="bottom-end"
            items={(['name', 'size', 'modified'] as SortKey[]).map((k) => ({
              id: k,
              label: `${k[0]!.toUpperCase()}${k.slice(1)}${sort.key === k ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}`,
              checked: sort.key === k,
              onSelect: () => setSort((s) => ({ key: k, dir: s.key === k ? ((-s.dir) as 1 | -1) : 1 })),
            }))}
            trigger={(p) => <Button size="sm" variant="outline" icon="sort-ascending" aria-label="Sort" {...p} iconOnly />}
          />
          <div className="flex rounded-control border border-border p-0.5" role="group" aria-label="Layout">
            {(['grid', 'list'] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} aria-label={`${v} view`} onClick={() => setView(v)} className={cn('grid size-7 place-items-center rounded', view === v ? 'bg-surface-muted text-fg' : 'text-fg-muted hover:text-fg')}>
                <Icon name={v === 'grid' ? 'grid' : 'list'} size={16} />
              </button>
            ))}
          </div>
          <Button size="sm" variant="outline" icon="folder-plus" onClick={newFolder}>
            <span className="max-lg:hidden">New folder</span>
          </Button>
          <Button size="sm" icon="upload" onClick={() => inputRef.current?.click()}>
            <span className="max-lg:hidden">Upload</span>
          </Button>
          <input ref={inputRef} type="file" multiple hidden onChange={(e) => void upload([...(e.target.files ?? [])]).then(() => (e.target.value = ''))} />
        </div>

        {selected.size > 1 && (
          <div className="flex items-center gap-2 border-b border-border bg-primary-soft/50 px-3 py-1.5 text-sm">
            <span className="font-medium text-fg">{selected.size} selected</span>
            <Button size="sm" variant="ghost" tone="danger" icon="trash" onClick={() => setConfirm([...selected])}>
              Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>
              Clear
            </Button>
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          <div
            className={cn('min-w-0 flex-1 overflow-y-auto p-3', dropTarget === 'here' && 'bg-primary-soft/30 outline-2 -outline-offset-4 outline-dashed outline-primary')}
            onClick={(e) => e.target === e.currentTarget && setSelected(new Set())}
            {...dropProps(folder, 'here')}
          >
            {list.length === 0 ? (
              <div className="grid h-full place-items-center text-center text-sm text-fg-muted">
                <div>
                  <Icon name={q ? 'search' : 'folder-open'} size={40} className="mx-auto mb-2 text-fg-subtle" />
                  {q ? `No files match "${query}".` : 'This folder is empty. Drop files here or use Upload.'}
                </div>
              </div>
            ) : view === 'grid' ? (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2" aria-label="Files">
                {list.map((f) => {
                  const icon = fileIcon(f);
                  return (
                    <li key={f.id}>
                      <ContextMenu items={menuFor(f)}>
                        <div
                          role="button"
                          tabIndex={0}
                          aria-pressed={selected.has(f.id)}
                          aria-label={`${f.name}, ${f.type}`}
                          draggable={renaming !== f.id}
                          onDragStart={dragStart(f)}
                          {...(f.type === 'folder' ? dropProps(f.id, f.id) : {})}
                          onClick={(e) => click(f, e)}
                          onDoubleClick={() => open(f)}
                          onKeyDown={onItemKey(f)}
                          className={cn(
                            'flex cursor-default flex-col items-center gap-1.5 rounded-control border p-2 text-center text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
                            selected.has(f.id) ? 'border-primary bg-primary-soft/60' : 'border-transparent hover:bg-surface-muted',
                            dropTarget === f.id && 'border-primary bg-primary-soft',
                          )}
                        >
                          {f.url ? <img src={f.url} alt="" className="h-14 w-full rounded object-cover" /> : <Icon name={icon} size={44} className={ICON_TONE[icon] ?? 'text-fg-muted'} />}
                          <span className="w-full text-fg">{nameCell(f)}</span>
                          <span className="text-[11px] text-fg-subtle">{f.type === 'folder' ? `${childrenOf(f.id).length} items` : formatBytes(f.size ?? 0)}</span>
                        </div>
                      </ContextMenu>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-xs text-fg-muted">
                  <tr>
                    {(['name', 'size', 'modified'] as SortKey[]).map((k) => (
                      <th key={k} scope="col" aria-sort={sort.key === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'} className={cn('px-2 py-1.5 font-medium', k === 'name' ? 'text-start' : 'text-end')}>
                        <button type="button" onClick={() => setSort((s) => ({ key: k, dir: s.key === k ? ((-s.dir) as 1 | -1) : 1 }))} className="capitalize hover:text-fg">
                          {k} {sort.key === k && (sort.dir === 1 ? '↑' : '↓')}
                        </button>
                      </th>
                    ))}
                    <th scope="col">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((f) => {
                    const icon = fileIcon(f);
                    return (
                        <tr
                          key={f.id}
                          tabIndex={0}
                          aria-selected={selected.has(f.id)}
                          draggable={renaming !== f.id}
                          onDragStart={dragStart(f)}
                          {...(f.type === 'folder' ? dropProps(f.id, f.id) : {})}
                          onClick={(e) => click(f, e)}
                          onDoubleClick={() => open(f)}
                          onKeyDown={onItemKey(f)}
                          className={cn('cursor-default border-t border-border outline-none focus-visible:bg-surface-muted', selected.has(f.id) ? 'bg-primary-soft/60' : 'hover:bg-surface-muted/60', dropTarget === f.id && 'bg-primary-soft')}
                        >
                          <td className="max-w-0 px-2 py-1.5">
                            <span className="flex items-center gap-2">
                              <Icon name={icon} size={18} className={cn('shrink-0', ICON_TONE[icon] ?? 'text-fg-muted')} />
                              <span className="min-w-0 flex-1">{nameCell(f)}</span>
                            </span>
                          </td>
                          <td className="px-2 py-1.5 text-end whitespace-nowrap text-fg-muted tabular-nums">{f.type === 'folder' ? `${childrenOf(f.id).length} items` : formatBytes(f.size ?? 0)}</td>
                          <td className="px-2 py-1.5 text-end whitespace-nowrap text-fg-muted">{f.modified.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                          <td className="w-10 px-1 py-1 text-end" onClick={(e) => e.stopPropagation()}>
                            <Dropdown
                              placement="bottom-end"
                              items={menuFor(f)}
                              trigger={(p) => (
                                <button type="button" aria-label={`Actions for ${f.name}`} {...p} className="grid size-7 place-items-center rounded text-fg-muted hover:bg-surface-muted hover:text-fg">
                                  <Icon name="dots-vertical" size={16} />
                                </button>
                              )}
                            />
                          </td>
                        </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {single && (
            <aside aria-label="Details" className="hidden w-60 shrink-0 overflow-y-auto border-s border-border p-4 xl:block">
              <div className="mb-3 grid h-28 place-items-center rounded-control bg-surface-muted">
                {single.url ? <img src={single.url} alt={single.name} className="max-h-full max-w-full rounded" /> : <Icon name={fileIcon(single)} size={56} className={ICON_TONE[fileIcon(single)] ?? 'text-fg-muted'} />}
              </div>
              <p className="font-medium break-words text-fg">{single.name}</p>
              <dl className="mt-3 space-y-2 text-xs">
                {[
                  ['Type', single.type === 'folder' ? 'Folder' : (single.mime ?? single.name.split('.').pop()?.toUpperCase() ?? 'File')],
                  ['Size', formatBytes(sizeOf(single))],
                  ['Modified', single.modified.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })],
                  ['Location', ['', ...trailIds(single.parentId ?? '').reverse().map((id) => byId.get(id)?.name)].join(' / ') || '/'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-fg-subtle">{k}</dt>
                    <dd className="text-fg">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" icon="pencil" onClick={() => setRenaming(single.id)}>
                  Rename
                </Button>
                <Button size="sm" variant="outline" tone="danger" icon="trash" iconOnly aria-label="Delete" onClick={() => setConfirm([single.id])} />
              </div>
            </aside>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          if (confirm) remove(confirm);
          setConfirm(null);
        }}
        title={confirm && confirm.length > 1 ? `Delete ${confirm.length} items?` : `Delete "${confirm ? byId.get(confirm[0]!)?.name : ''}"?`}
        message="Folders are deleted with everything inside them. This cannot be undone."
        confirmLabel="Delete"
      />
    </div>
  );
}
