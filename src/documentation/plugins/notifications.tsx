import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast, type ToastPosition } from '@/components/feedback/Toast';
import { NotificationCenter, type NotificationItem } from '@/plugins/notifications/NotificationCenter';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import type { ComponentDoc } from '../types';

const ago = (mins: number) => new Date(Date.now() - mins * 60_000);

function CenterDemo() {
  const toast = useToast();
  const [items, setItems] = useState<NotificationItem[]>([
    { id: 'a', title: 'New order #ORD-20491', body: 'Rahul Verma placed an order for ₹12,480.', date: ago(2), icon: 'shopping-cart', tone: 'primary', category: 'orders' },
    { id: 'b', title: 'Priya Nair mentioned you', body: '"@you can you check the GST on this invoice?"', date: ago(25), actor: 'Priya Nair', category: 'mentions', actions: [{ label: 'Reply', primary: true, onClick: () => toast.info('Reply box opened') }, { label: 'View', onClick: () => toast.info('Opening the invoice') }] },
    { id: 'c', title: 'Low stock alert', body: 'Wireless Mouse M220 has 4 units left.', date: ago(90), icon: 'package', tone: 'warning', category: 'system' },
    { id: 'd', title: 'Leave request from Arjun Mehta', body: '3 days, 22–24 Dec.', date: ago(60 * 20), actor: 'Arjun Mehta', category: 'mentions', actions: [{ label: 'Approve', primary: true, onClick: () => toast.success('Leave approved') }, { label: 'Decline', onClick: () => toast.warning('Leave declined') }] },
    { id: 'e', title: 'Payment received', body: 'Invoice INV-1042 was paid by Sunrise Gifting Desk.', date: ago(60 * 30), icon: 'credit-card', tone: 'success', read: true, category: 'orders' },
    { id: 'f', title: 'Backup completed', body: 'Nightly backup finished in 4 min.', date: ago(60 * 24 * 4), icon: 'check-circle', tone: 'info', read: true, category: 'system' },
  ]);
  return (
    <NotificationCenter
      items={items}
      onChange={setItems}
      onOpen={(n) => toast.info(n.title)}
      categories={[
        { id: 'mentions', label: 'Mentions' },
        { id: 'orders', label: 'Orders' },
        { id: 'system', label: 'System' },
      ]}
      maxHeight={420}
      className="w-full max-w-lg"
    />
  );
}

function DialogDemo() {
  const dialogs = useDialogs();
  const toast = useToast();
  return (
    <div className="flex flex-wrap gap-2">
      <Button
        tone="danger"
        variant="outline"
        icon="trash"
        onClick={async () => {
          if (await dialogs.confirm({ title: 'Delete 3 invoices?', message: 'This cannot be undone.', confirmLabel: 'Delete' })) toast.success('Deleted 3 invoices');
          else toast.info('Kept the invoices');
        }}
      >
        Confirm
      </Button>
      <Button
        tone="danger"
        icon="alert-triangle"
        onClick={async () => {
          const ok = await dialogs.confirm({ title: 'Delete the workspace?', message: 'All projects, files and members are removed.', requireText: 'codescrab', confirmLabel: 'Delete workspace' });
          toast.show({ title: ok ? 'Workspace deleted (demo)' : 'Cancelled', tone: ok ? 'danger' : 'default' });
        }}
      >
        Type to confirm
      </Button>
      <Button
        variant="outline"
        icon="pencil"
        onClick={async () => {
          const name = await dialogs.prompt({ title: 'Rename report', label: 'Report name', defaultValue: 'Q3 sales', validate: (v) => (v.trim().length < 3 ? 'Use at least 3 characters.' : undefined) });
          if (name !== null) toast.success(`Renamed to "${name}"`);
        }}
      >
        Prompt
      </Button>
      <Button
        variant="outline"
        icon="info"
        onClick={async () => {
          await dialogs.alert({ title: 'Session expires soon', message: 'You will be signed out in 2 minutes.', tone: 'warning' });
          toast.info('Alert closed');
        }}
      >
        Alert
      </Button>
      <Button
        variant="ghost"
        onClick={() => {
          void dialogs.alert({ title: 'First in queue' });
          void dialogs.alert({ title: 'Second in queue', message: 'Dialogs wait their turn.' });
        }}
      >
        Queue two
      </Button>
    </div>
  );
}

const POSITIONS: ToastPosition[] = ['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end'];

function ToastDemo() {
  const toast = useToast();
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button tone="success" variant="soft" onClick={() => toast.success('Saved', 'Your changes are live.')}>
          Success
        </Button>
        <Button tone="danger" variant="soft" onClick={() => toast.error('Upload failed', 'The file is over 10 MB.')}>
          Error
        </Button>
        <Button tone="warning" variant="soft" onClick={() => toast.warning('Low balance', 'Wallet is below ₹500.')}>
          Warning
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const id = toast.show({ title: 'Archived 12 messages', action: { label: 'Undo', onClick: () => toast.info('Restored') }, duration: 8000 });
            return id;
          }}
        >
          With undo
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            const id = toast.show({ title: 'Exporting report…', duration: 0 });
            setTimeout(() => {
              toast.dismiss(id);
              toast.success('Export ready', 'orders-dec-2026.csv');
            }, 1500);
          }}
        >
          Progress then done
        </Button>
        <Button variant="ghost" onClick={toast.clear}>
          Clear all
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-fg-muted">
        Position:
        {POSITIONS.map((p) => (
          <Button key={p} size="sm" variant={toast.position === p ? 'solid' : 'outline'} onClick={() => toast.setPosition(p)}>
            {p}
          </Button>
        ))}
      </div>
    </div>
  );
}

export const notificationPluginDocs: ComponentDoc[] = [
  {
    slug: 'notification-center',
    name: 'Notification center',
    category: 'Notifications and dialogs',
    icon: 'bell',
    description: 'Notification panel with All, Unread and custom category tabs, day groups, relative times, inline actions (approve, reply), mark read or unread, mark all, dismiss and clear read.',
    importCode: "import { NotificationCenter } from '@/plugins/notifications/NotificationCenter';",
    source: 'src/plugins/notifications/NotificationCenter.tsx',
    keywords: ['notifications', 'inbox', 'alerts', 'activity', 'bell'],
    examples: [{ title: 'Inbox with categories and actions', render: () => <CenterDemo />, noHtml: true, code: `<NotificationCenter items={items} onChange={setItems} onOpen={open} categories={[{ id: 'mentions', label: 'Mentions' }]} />` }],
    props: [
      { name: 'items / onChange', type: 'NotificationItem[]', description: '{ id, title, body?, date, icon?, tone?, read?, category?, actor?, actions? }' },
      { name: 'onOpen', type: '(item) => void', description: 'Click on a notification (also marks it read).' },
      { name: 'categories', type: '{ id, label }[]', description: 'Extra tabs that filter by item.category.' },
      { name: 'title / maxHeight', type: 'string / number', default: "'Notifications' / 480", description: 'Heading and list height.' },
    ],
    api: [{ name: 'relativeTime(date, now?)', type: 'string', description: '"5 minutes ago", "yesterday", then a date.' }],
    a11y: ['Tabs use role="tablist" with counts.', 'Unread items carry a hidden "Unread:" prefix; the unread count is announced politely.', 'Row actions have names that include the notification title and stay visible on touch screens.'],
  },
  {
    slug: 'dialog-manager',
    name: 'Dialog manager',
    category: 'Notifications and dialogs',
    icon: 'chat',
    description: 'Promise-based confirm, prompt and alert dialogs from anywhere with await dialogs.confirm({...}). Supports type-to-confirm for destructive actions, validation in prompts and a queue so dialogs never stack.',
    importCode: "import { useDialogs } from '@/plugins/overlays/DialogManager';",
    source: 'src/plugins/overlays/DialogManager.tsx',
    keywords: ['confirm', 'prompt', 'alert', 'modal manager', 'are you sure'],
    examples: [
      {
        title: 'Confirm, prompt and alert',
        render: () => <DialogDemo />,
        noHtml: true,
        code: `const dialogs = useDialogs();

if (await dialogs.confirm({ title: 'Delete 3 invoices?', confirmLabel: 'Delete' })) remove();
const name = await dialogs.prompt({ title: 'Rename', label: 'Name', validate: (v) => v ? undefined : 'Required' });
await dialogs.alert({ title: 'Session expires soon', tone: 'warning' });`,
      },
    ],
    props: [
      { name: 'confirm(options)', type: 'Promise<boolean>', description: 'title, message, confirmLabel, cancelLabel, tone (default danger), requireText, icon, dismissible, backdrop. With onConfirm the dialog stays open while your work runs and shows an error if it fails.' },
      { name: 'prompt(options)', type: 'Promise<string | null>', description: 'title, message, label, defaultValue, placeholder, confirmLabel, validate.' },
      { name: 'alert(options)', type: 'Promise<void>', description: 'title, message, tone, okLabel, icon, dismissible, backdrop. Resolves when closed.' },
    ],
    api: [{ name: '<DialogProvider>', type: 'component', description: 'Already wraps the app in src/main.tsx.' }],
    a11y: ['Built on Modal: focus trap, Escape to cancel, focus returns to the opener.', 'Enter submits; prompt errors are linked with aria-describedby.', 'The confirm button stays off until the required text is typed.'],
  },
  {
    slug: 'toast-manager',
    name: 'Toast manager',
    category: 'Notifications and dialogs',
    icon: 'bell-ring',
    description: 'App-wide toast queue: tones, six positions, undo actions, persistent toasts you update in code, pause on hover and a maximum stack size.',
    importCode: "import { useToast } from '@/components/feedback/Toast';",
    source: 'src/components/feedback/Toast.tsx',
    keywords: ['toast', 'snackbar', 'flash message', 'growl'],
    examples: [
      {
        title: 'Toasts',
        render: () => <ToastDemo />,
        noHtml: true,
        code: `const toast = useToast();
toast.success('Saved', 'Your changes are live.');
toast.show({ title: 'Archived', action: { label: 'Undo', onClick: restore } });
const id = toast.show({ title: 'Exporting…', duration: 0 });
toast.dismiss(id);
toast.setPosition('bottom-center');`,
      },
    ],
    props: [
      { name: 'show(options)', type: 'number', description: 'title, description, tone, duration (0 = stay), action. Returns an id.' },
      { name: 'success / error / warning / info', type: '(title, description?) => number', description: 'Shortcuts.' },
      { name: 'dismiss(id) / clear()', type: 'void', description: 'Remove one or all.' },
      { name: 'position / setPosition', type: 'ToastPosition', default: "'top-end'", description: 'Where the stack shows.' },
    ],
    a11y: ['Errors use role="alert"; other toasts are polite status messages.', 'Timers pause on hover and focus so there is time to read and act.'],
  },
];
