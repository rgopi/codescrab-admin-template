import { useState } from 'react';
import { Input } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { EventCalendar, type CalendarEventItem } from '@/plugins/calendar/EventCalendar';
import { moveItem, useDnd } from '@/plugins/dragdrop/useDnd';
import { FileManager, type FileEntry } from '@/plugins/filemanager/FileManager';
import { KanbanBoard, type KanbanCard, type KanbanColumn } from '@/plugins/kanban/KanbanBoard';
import { TreeView, type TreeNode } from '@/plugins/tree/TreeView';
import { useToast } from '@/components/feedback/Toast';
import { cn } from '@/utilities/cn';
import type { ComponentDoc } from '../types';

/* ---------------- Drag and drop ---------------- */

const TASKS = ['Review GST invoices', 'Reply to Meera about the refund', 'Approve leave requests', 'Update the price list', 'Prepare Monday stand-up notes'];

function SortableDemo() {
  const [cols, setCols] = useState<Record<string, string[]>>({ list: TASKS, chips: ['Mumbai', 'Delhi', 'Chennai', 'Kolkata', 'Pune'] });
  const dnd = useDnd({
    onMove: (from, to) => setCols((c) => moveItem(c, from, to)),
    sizes: { list: cols.list!.length, chips: cols.chips!.length },
    itemLabel: (id) => id,
    containerLabel: (c) => (c === 'list' ? 'Priority list' : 'City order'),
    orientation: (c) => (c === 'chips' ? 'horizontal' : 'vertical'),
  });
  const view = dnd.arrange(cols, (x) => x);
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <dnd.Announcer />
      <div>
        <p className="mb-2 text-sm font-medium text-fg">Priority list</p>
        <div {...dnd.container('list')} role="list" className="space-y-2">
          {view.list!.map((t) => {
            const p = dnd.item(t, { container: 'list', index: cols.list!.indexOf(t) }, { handle: true });
            return (
              <div key={t} {...p} className={cn('flex items-center gap-2 rounded-control border border-border bg-surface p-2.5 text-sm text-fg outline-none focus-visible:ring-3 focus-visible:ring-ring/40', p['data-dragging'] && 'border-dashed border-primary opacity-50')}>
                <span {...dnd.itemHandle(t, { container: 'list', index: cols.list!.indexOf(t) })} className="grid size-6 place-items-center rounded text-fg-subtle hover:bg-surface-muted">
                  <Icon name="dots-vertical" size={16} />
                </span>
                {t}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-fg">Horizontal</p>
        <div {...dnd.container('chips')} role="list" className="flex flex-wrap gap-2">
          {view.chips!.map((t) => {
            const p = dnd.item(t, { container: 'chips', index: cols.chips!.indexOf(t) });
            return (
              <div key={t} {...p} className={cn('cursor-grab rounded-full border border-border bg-surface px-3 py-1.5 text-sm text-fg outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40', p['data-dragging'] && 'border-dashed border-primary opacity-50')}>
                {t}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- Kanban ---------------- */

const day = (n: number) => new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate() + n);
const COLUMNS: KanbanColumn[] = [
  { id: 'todo', title: 'To do', tone: 'secondary' },
  { id: 'doing', title: 'In progress', tone: 'info', limit: 3 },
  { id: 'review', title: 'Review', tone: 'warning' },
  { id: 'done', title: 'Done', tone: 'success' },
];
const CARDS: Record<string, KanbanCard[]> = {
  todo: [
    { id: 'k1', title: 'Design the GST invoice template', labels: [{ text: 'Design', tone: 'info' }], priority: 'high', due: day(3), assignees: ['Ananya Iyer', 'Kabir Singh'], comments: 4 },
    { id: 'k2', title: 'Add UPI QR on checkout', description: 'Show a QR code and the UPI ID with a copy button.', labels: [{ text: 'Payments', tone: 'success' }], priority: 'urgent', due: day(-1), assignees: ['Rohan Das'] },
    { id: 'k3', title: 'Write onboarding emails', priority: 'low', assignees: ['Meera Joshi'], attachments: 2 },
  ],
  doing: [
    { id: 'k4', title: 'Hindi and Tamil translations', labels: [{ text: 'i18n', tone: 'primary' }], priority: 'medium', checklist: [5, 8], assignees: ['Arjun Nair', 'Kavya Menon'] },
    { id: 'k5', title: 'Fix date picker on Safari', labels: [{ text: 'Bug', tone: 'danger' }], priority: 'high', due: day(1), comments: 7, assignees: ['Aditya Kulkarni'] },
  ],
  review: [{ id: 'k6', title: 'Dashboard performance audit', checklist: [6, 6], attachments: 1, assignees: ['Diya Sharma'] }],
  done: [{ id: 'k7', title: 'Set up the dark theme tokens', labels: [{ text: 'Design', tone: 'info' }], assignees: ['Ishita Banerjee'] }],
};

function KanbanDemo() {
  const [cards, setCards] = useState(CARDS);
  const [open, setOpen] = useState<KanbanCard | null>(null);
  return (
    <div className="w-full">
      <KanbanBoard
        columns={COLUMNS}
        cards={cards}
        onChange={setCards}
        onCardClick={setOpen}
        onAddCard={(col, title) => setCards((c) => ({ ...c, [col]: [...(c[col] ?? []), { id: `k${Date.now()}`, title }] }))}
      />
      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title}>
        <p className="text-sm text-fg-muted">{open?.description ?? 'No description yet.'}</p>
      </Modal>
    </div>
  );
}

/* ---------------- Tree ---------------- */

const ORG: TreeNode[] = [
  {
    id: 'india',
    label: 'India operations',
    icon: 'building',
    children: [
      {
        id: 'west',
        label: 'West',
        children: [
          { id: 'mum', label: 'Mumbai office', icon: 'map-pin', meta: 42 },
          { id: 'pune', label: 'Pune office', icon: 'map-pin', meta: 18 },
          { id: 'ahd', label: 'Ahmedabad office', icon: 'map-pin', meta: 11 },
        ],
      },
      {
        id: 'south',
        label: 'South',
        children: [
          { id: 'blr', label: 'Bengaluru office', icon: 'map-pin', meta: 64 },
          { id: 'chn', label: 'Chennai office', icon: 'map-pin', meta: 23 },
          { id: 'hyd', label: 'Hyderabad office', icon: 'map-pin', meta: 30 },
        ],
      },
      { id: 'north', label: 'North', children: [{ id: 'del', label: 'Delhi office', icon: 'map-pin', meta: 37 }, { id: 'jai', label: 'Jaipur office', icon: 'map-pin', meta: 9, disabled: true }] },
      { id: 'remote', label: 'Remote teams (loads on open)', hasChildren: true },
    ],
  },
];

function TreeDemo() {
  const [filter, setFilter] = useState('');
  const [checked, setChecked] = useState<string[]>(['mum', 'pune']);
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <div>
        <Input size="sm" icon="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter offices" aria-label="Filter offices" className="mb-2" />
        <div className="rounded-card border border-border p-2">
          <TreeView
            aria-label="Offices"
            nodes={ORG}
            filter={filter}
            defaultExpanded={['india', 'west']}
            loadChildren={() => new Promise((r) => setTimeout(() => r([{ id: 'r1', label: 'Design guild', icon: 'users' }, { id: 'r2', label: 'Support (night shift)', icon: 'users' }]), 700))}
          />
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-fg">With checkboxes</p>
        <div className="rounded-card border border-border p-2">
          <TreeView aria-label="Offices with checkboxes" nodes={ORG} checkable checked={checked} onCheckedChange={setChecked} selection="none" defaultExpanded={['india', 'west', 'south']} />
        </div>
        <p className="mt-2 text-xs text-fg-muted">Checked: {checked.join(', ') || 'none'}</p>
      </div>
    </div>
  );
}

/* ---------------- Event calendar ---------------- */

const at = (d: number, h: number, m = 0) => {
  const x = day(d);
  x.setHours(h, m);
  return x;
};
const EVENTS: CalendarEventItem[] = [
  { id: 'e1', title: 'Sprint planning', start: at(0, 10), end: at(0, 11, 30), tone: 'primary', location: 'Room Ganga' },
  { id: 'e2', title: 'Design review', start: at(0, 11), end: at(0, 12), tone: 'info' },
  { id: 'e3', title: 'GST filing due', start: day(2), end: day(2), allDay: true, tone: 'danger' },
  { id: 'e4', title: 'Customer call: Tata Steel', start: at(1, 15), end: at(1, 16), tone: 'success', location: 'Google Meet' },
  { id: 'e5', title: 'Diwali offsite', start: day(5), end: day(7), allDay: true, tone: 'warning', location: 'Udaipur' },
  { id: 'e6', title: 'Payroll run', start: at(-2, 9), end: at(-2, 10), tone: 'secondary' },
  { id: 'e7', title: 'Investor update', start: at(3, 17), end: at(3, 18), tone: 'primary' },
  { id: 'e8', title: 'Team lunch', start: at(1, 13), end: at(1, 14), tone: 'success' },
];

function CalendarDemo() {
  const [events, setEvents] = useState(EVENTS);
  const toast = useToast();
  return (
    <EventCalendar
      events={events}
      onEventChange={(ev) => {
        setEvents((list) => list.map((e) => (e.id === ev.id ? ev : e)));
        toast.success(`Moved "${ev.title}"`);
      }}
      onEventClick={(ev) => toast.info(ev.title)}
      onSlotClick={(start, allDay) => {
        const title = 'New event';
        const end = allDay ? start : new Date(start.getTime() + 60 * 60_000);
        setEvents((l) => [...l, { id: `n${Date.now()}`, title, start, end, allDay, tone: 'info' }]);
      }}
      className="w-full"
    />
  );
}

/* ---------------- File manager ---------------- */

const d = (n: number) => day(-n);
const FILES: FileEntry[] = [
  { id: 'docs', name: 'Documents', parentId: null, type: 'folder', modified: d(2) },
  { id: 'inv', name: 'Invoices', parentId: 'docs', type: 'folder', modified: d(1) },
  { id: 'i1', name: 'INV-2026-0412.pdf', parentId: 'inv', type: 'file', size: 182_000, modified: d(1) },
  { id: 'i2', name: 'INV-2026-0413.pdf', parentId: 'inv', type: 'file', size: 176_500, modified: d(1) },
  { id: 'gst', name: 'GST returns Q2.xlsx', parentId: 'docs', type: 'file', size: 64_200, modified: d(6) },
  { id: 'pol', name: 'Leave policy.docx', parentId: 'docs', type: 'file', size: 38_100, modified: d(20) },
  { id: 'media', name: 'Media', parentId: null, type: 'folder', modified: d(3) },
  { id: 'logo', name: 'logo.png', parentId: 'media', type: 'file', size: 24_000, mime: 'image/png', modified: d(3), url: '/logo.png' },
  { id: 'promo', name: 'Diwali promo.mp4', parentId: 'media', type: 'file', size: 48_500_000, modified: d(9) },
  { id: 'code', name: 'Source', parentId: null, type: 'folder', modified: d(0) },
  { id: 'app', name: 'App.tsx', parentId: 'code', type: 'file', size: 4_200, modified: d(0) },
  { id: 'cfg', name: 'settings.json', parentId: 'code', type: 'file', size: 900, modified: d(0) },
  { id: 'bk', name: 'backup-2026-11.zip', parentId: null, type: 'file', size: 820_000_000, modified: d(30) },
  { id: 'csv', name: 'customers.csv', parentId: null, type: 'file', size: 112_000, modified: d(4) },
];

function FileDemo() {
  const [files, setFiles] = useState(FILES);
  const toast = useToast();
  return <FileManager files={files} onChange={setFiles} onOpen={(f) => toast.info(`Open ${f.name}`)} className="w-full" />;
}

export const boardPluginDocs: ComponentDoc[] = [
  {
    slug: 'drag-and-drop',
    name: 'Drag and drop',
    category: 'Boards and trees',
    icon: 'arrows-move',
    description: 'useDnd hook for sortable lists and boards: mouse, pen and touch with a floating ghost, keyboard moves, drag handles, horizontal and vertical lists, drop rules and screen reader announcements.',
    importCode: "import { useDnd, moveItem } from '@/plugins/dragdrop/useDnd';",
    source: 'src/plugins/dragdrop/useDnd.tsx',
    keywords: ['dnd', 'sortable', 'reorder', 'drag handle', 'draggable'],
    examples: [
      {
        title: 'Sortable lists',
        description: 'Drag by the handle (left) or the whole chip (right). With the keyboard: Tab to an item, Space to pick up, arrows to move, Space to drop, Escape to cancel.',
        render: () => <SortableDemo />,
        noHtml: true,
        code: `const [cols, setCols] = useState({ list: tasks });
const dnd = useDnd({
  onMove: (from, to) => setCols((c) => moveItem(c, from, to)),
  sizes: { list: cols.list.length },
});
const view = dnd.arrange(cols, (t) => t.id); // live preview while dragging

<dnd.Announcer />
<div {...dnd.container('list')} role="list">
  {view.list.map((t) => (
    <div key={t.id} {...dnd.item(t.id, { container: 'list', index: cols.list.indexOf(t) })}>{t.title}</div>
  ))}
</div>`,
      },
    ],
    props: [
      { name: 'onMove', type: '(from, to, id) => void', description: 'Called on drop with { container, index } locations. moveItem() applies it.' },
      { name: 'sizes', type: 'Record<string, number>', description: 'Item count per container (keyboard bounds).' },
      { name: 'containers', type: 'string[]', description: 'Order of containers for moving across with the keyboard.' },
      { name: 'orientation', type: "(container) => 'vertical' | 'horizontal'", default: "'vertical'", description: 'List direction.' },
      { name: 'canDrop', type: '(id, to) => boolean', description: 'Refuse targets, e.g. a full column.' },
      { name: 'itemLabel / containerLabel', type: '(id) => string', description: 'Names used in announcements.' },
    ],
    api: [
      { name: 'dnd.container(name)', type: 'props', description: 'Spread on the list element.' },
      { name: 'dnd.item(id, location, { handle? })', type: 'props', description: 'Spread on each item; sets tabIndex, roles and handlers.' },
      { name: 'dnd.itemHandle(id, location)', type: 'props', description: 'Spread on a grip inside the item (touch friendly).' },
      { name: 'dnd.arrange(cols, getId)', type: 'cols', description: 'Containers with the dragged item at its target.' },
      { name: 'dnd.state / dnd.Announcer', type: '…', description: 'Current drag, and the live region to render once.' },
      { name: 'moveItem(cols, from, to)', type: 'cols', description: 'Immutable move helper.' },
    ],
    a11y: ['Every item is focusable and announces how to move it.', 'Space picks up and drops, arrows move, Escape cancels; focus stays on the moved item.', 'Each pick-up, move and drop is announced in an assertive live region.'],
  },
  {
    slug: 'kanban-board',
    name: 'Kanban board',
    category: 'Boards and trees',
    icon: 'kanban',
    description: 'Board with columns and cards: drag between columns, WIP limits, inline add, labels, priority, due dates (overdue in red), checklist progress, comments, attachments and assignees.',
    importCode: "import { KanbanBoard } from '@/plugins/kanban/KanbanBoard';",
    source: 'src/plugins/kanban/KanbanBoard.tsx',
    keywords: ['kanban', 'board', 'tasks', 'trello', 'scrum', 'wip'],
    examples: [
      {
        title: 'Project board',
        description: '"In progress" has a limit of 3. Use Left and Right while a card is picked up to change column.',
        render: () => <KanbanDemo />,
        noHtml: true,
        code: `<KanbanBoard
  columns={[{ id: 'todo', title: 'To do' }, { id: 'doing', title: 'In progress', limit: 3 }, ...]}
  cards={cards}
  onChange={setCards}
  onCardClick={(card) => openCard(card)}
  onAddCard={(column, title) => addCard(column, title)}
/>`,
      },
    ],
    props: [
      { name: 'columns', type: '{ id, title, tone?, limit? }[]', description: 'Columns; limit is a WIP limit.' },
      { name: 'cards / onChange', type: 'Record<columnId, KanbanCard[]>', description: 'Cards by column.' },
      { name: 'onCardClick / onAddCard', type: 'functions', description: 'Open a card; add a card from the column footer.' },
      { name: 'renderCard', type: '(card) => ReactNode', description: 'Custom card body.' },
      { name: 'columnWidth', type: 'number', default: '288', description: 'Column width in px.' },
    ],
    api: [{ name: 'KanbanCard', type: 'type', description: '{ id, title, description?, labels?, assignees?, due?, priority?, comments?, attachments?, checklist? }' }],
    a11y: ['Columns are labelled regions with card counts.', 'Cards use the same keyboard moves as the drag and drop hook.', 'Overdue dates use text weight as well as colour.'],
  },
  {
    slug: 'tree-view',
    name: 'Tree view',
    category: 'Boards and trees',
    icon: 'folder-tree',
    description: 'Hierarchy with expand and collapse, single or multiple selection, cascading tri-state checkboxes, filter with highlighting, lazy-loaded children and full ARIA tree keyboard support.',
    importCode: "import { TreeView } from '@/plugins/tree/TreeView';",
    source: 'src/plugins/tree/TreeView.tsx',
    keywords: ['tree', 'hierarchy', 'folders', 'nested', 'org chart', 'checkbox tree'],
    examples: [
      {
        title: 'Filter, lazy loading and checkboxes',
        render: () => <TreeDemo />,
        noHtml: true,
        code: `<TreeView aria-label="Offices" nodes={nodes} filter={text} loadChildren={(node) => api.children(node.id)} />
<TreeView aria-label="Offices" nodes={nodes} checkable checked={ids} onCheckedChange={setIds} selection="none" />`,
      },
    ],
    props: [
      { name: 'nodes', type: 'TreeNode[]', description: '{ id, label, icon?, children?, hasChildren?, disabled?, meta? }' },
      { name: 'selection / selected / onSelectedChange', type: "'none' | 'single' | 'multiple'", default: "'single'", description: 'Ctrl+click adds in multiple mode.' },
      { name: 'checkable / checked / onCheckedChange', type: 'boolean / string[]', description: 'Leaf ids; parents show mixed state.' },
      { name: 'expanded / defaultExpanded / onExpandedChange', type: 'string[]', description: 'Controlled or uncontrolled expansion.' },
      { name: 'filter', type: 'string', description: 'Shows matches with their ancestors.' },
      { name: 'loadChildren', type: '(node) => Promise<TreeNode[]>', description: 'Lazy children for nodes with hasChildren.' },
      { name: 'onOpen / lines', type: '(node) => void / boolean', description: 'Open a leaf; guide lines.' },
    ],
    a11y: ['role="tree" with treeitems carrying aria-level, aria-setsize, aria-posinset, aria-expanded, aria-selected and aria-checked.', 'Arrows move and expand, Home/End jump, * expands siblings, typing jumps to a matching label, Space checks.', 'Loading branches are marked aria-busy.'],
  },
  {
    slug: 'event-calendar',
    name: 'Event calendar',
    category: 'Boards and trees',
    icon: 'calendar-days',
    description: 'Full calendar with month, week, day and agenda views, drag to reschedule, click to add, all-day and multi-day events, overlapping event lanes and a current time line.',
    importCode: "import { EventCalendar } from '@/plugins/calendar/EventCalendar';",
    source: 'src/plugins/calendar/EventCalendar.tsx',
    keywords: ['full calendar', 'schedule', 'events', 'agenda', 'week view', 'scheduler'],
    examples: [
      {
        title: 'Team calendar',
        description: 'Drag events to another day or time. Click an empty day or slot to add one.',
        render: () => <CalendarDemo />,
        noHtml: true,
        code: `<EventCalendar
  events={events}
  onEventChange={(ev) => save(ev)}
  onEventClick={(ev) => open(ev)}
  onSlotClick={(start, allDay) => create(start, allDay)}
/>`,
      },
    ],
    props: [
      { name: 'events', type: 'CalendarEventItem[]', description: '{ id, title, start, end, allDay?, tone?, location?, description? }' },
      { name: 'onEventChange', type: '(event) => void', description: 'After a drag. Leave out to disable dragging.' },
      { name: 'onEventClick / onSlotClick', type: 'functions', description: 'Open an event; create one at a day or time.' },
      { name: 'view / defaultView / onViewChange', type: "'month' | 'week' | 'day' | 'agenda'", default: "'month'", description: 'Current view.' },
      { name: 'date / defaultDate / onDateChange', type: 'Date', description: 'Visible period.' },
      { name: 'weekStartsOn / hours / locale / maxPerDay', type: '…', default: "1 / [7, 21] / 'en-IN' / 3", description: 'Week start, visible hours, formatting and month cell limit.' },
    ],
    a11y: ['The month view is a grid of labelled cells with event counts.', 'Events are buttons; the title of the period is announced when it changes.', 'Dragging is a mouse shortcut: keyboard users reschedule through onEventClick (for example an edit dialog).'],
  },
  {
    slug: 'file-manager',
    name: 'File manager',
    category: 'Boards and trees',
    icon: 'folder-open',
    description: 'Folder tree, breadcrumbs, grid and list views, sorting, search, upload (button or drop from your computer), new folder, rename, move by dragging onto folders, delete with confirmation and a details panel.',
    importCode: "import { FileManager } from '@/plugins/filemanager/FileManager';",
    source: 'src/plugins/filemanager/FileManager.tsx',
    keywords: ['files', 'folders', 'explorer', 'upload', 'media library', 'documents'],
    examples: [
      {
        title: 'Files',
        description: 'Double-click folders, right-click for actions (grid), F2 to rename, Delete to remove, drag items onto a folder or breadcrumb to move them.',
        render: () => <FileDemo />,
        noHtml: true,
        code: `<FileManager
  files={files}
  onChange={setFiles}
  onOpen={(file) => preview(file)}
  onUpload={async (picked, folderId) => api.upload(picked, folderId)}
/>`,
      },
    ],
    props: [
      { name: 'files / onChange', type: 'FileEntry[]', description: 'Flat list: { id, name, parentId, type, size?, modified, mime?, url? }.' },
      { name: 'onOpen', type: '(file) => void', description: 'Open or preview a file.' },
      { name: 'onUpload', type: '(files, folderId) => Promise<FileEntry[]>', description: 'Upload and return entries. Default keeps files in memory.' },
      { name: 'rootLabel / height', type: 'string / number', default: "'My files' / 520", description: 'Root name and height.' },
    ],
    api: [{ name: 'fileIcon(entry)', type: 'string', description: 'Icon name for a file type (pdf, image, sheet, archive...).' }],
    a11y: ['Grid items are toggle buttons with aria-pressed; list rows carry aria-selected.', 'Enter opens, F2 renames, Delete removes, Backspace goes up a folder.', 'Breadcrumbs mark the current folder with aria-current="page".'],
  },
];
