import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { useToast } from '@/components/feedback/Toast';
import { ConfirmDialog, Drawer, Modal, type ModalSize } from '@/components/modals/Modal';
import { ContextMenu, Dropdown } from '@/components/overlays/Menu';
import { Popover, Tooltip } from '@/components/overlays/Tooltip';
import { Icon } from '@/icons/Icon';
import type { ComponentDoc } from '../types';

function CloseDemo() {
  const [open, setOpen] = useState<'any' | 'button' | 'plain' | null>(null);
  const close = () => setOpen(null);
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" tone="secondary" onClick={() => setOpen('any')}>Close any way</Button>
      <Button variant="outline" tone="secondary" onClick={() => setOpen('button')}>Backdrop does not close</Button>
      <Button variant="outline" tone="secondary" onClick={() => setOpen('plain')}>Opens near the top</Button>
      <Modal open={open !== null} onClose={close} title="Closing a modal" dismissible={open !== 'button'} position={open === 'plain' ? 'top' : 'center'} footer={<Button onClick={close}>Done</Button>}>
        <p className="text-sm text-fg-muted">{open === 'button' ? 'Use the close button, Done or Escape. A click outside does nothing, so typed text is safe.' : 'Use the close button, Done, Escape, or click outside.'}</p>
      </Modal>
    </div>
  );
}

function ModalDemo() {
  const [size, setSize] = useState<ModalSize | null>(null);
  const [form, setForm] = useState(false);
  return (
    <div className="flex flex-wrap gap-2">
      {(['sm', 'md', 'lg', 'xl', 'full'] as const).map((s) => (
        <Button key={s} variant="outline" tone="light" onClick={() => setSize(s)}>
          Size {s}
        </Button>
      ))}
      <Button icon="user-plus" onClick={() => setForm(true)}>
        Form modal
      </Button>
      <Modal
        open={size !== null}
        onClose={() => setSize(null)}
        size={size ?? 'md'}
        title={`Modal size ${size ?? ''}`}
        description="Press Escape or click outside to close."
        footer={<Button onClick={() => setSize(null)}>Got it</Button>}
      >
        <p className="text-sm text-fg-muted">
          Focus is kept inside the dialog while it is open and returns to the button that opened it when it closes. The page behind does not scroll.
        </p>
      </Modal>
      <Modal
        open={form}
        onClose={() => setForm(false)}
        title="Invite a teammate"
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setForm(false)}>
              Cancel
            </Button>
            <Button onClick={() => setForm(false)}>Send invite</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Email" required>
            <Input type="email" icon="mail" placeholder="name@yourdomain.com" data-autofocus />
          </Field>
          <Field label="Role">
            <Select options={[{ value: 'admin', label: 'Admin' }, { value: 'editor', label: 'Editor' }, { value: 'viewer', label: 'Viewer' }]} defaultValue="editor" />
          </Field>
        </div>
      </Modal>
    </div>
  );
}

function ConfirmDemo() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Button tone="danger" icon="trash" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <ConfirmDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 900));
          toast.success('Project deleted');
        }}
        title="Delete this project?"
        message="All tasks and files in Website Revamp will be removed. This cannot be undone."
        confirmLabel="Delete"
      />
    </>
  );
}

function DrawerDemo() {
  const [side, setSide] = useState<'start' | 'end' | 'top' | 'bottom' | null>(null);
  return (
    <div className="flex flex-wrap gap-2">
      {(['start', 'end', 'top', 'bottom'] as const).map((s) => (
        <Button key={s} variant="outline" tone="light" onClick={() => setSide(s)}>
          From {s}
        </Button>
      ))}
      <Drawer
        open={side !== null}
        onClose={() => setSide(null)}
        side={side ?? 'end'}
        title="Filters"
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setSide(null)}>
              Clear
            </Button>
            <Button onClick={() => setSide(null)}>Apply</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Status">
            <Select options={[{ value: 'all', label: 'All' }, { value: 'paid', label: 'Paid' }, { value: 'due', label: 'Due' }]} />
          </Field>
          <Field label="Customer">
            <Input icon="search" placeholder="Search customers" />
          </Field>
        </div>
      </Drawer>
    </div>
  );
}

const menu = [
  { type: 'label' as const, id: 'l', label: 'Signed in as Gopi' },
  { id: 'profile', label: 'Profile', icon: 'user' },
  { id: 'settings', label: 'Settings', icon: 'settings', shortcut: 'Ctrl ,' },
  { id: 'compact', label: 'Compact view', checked: true },
  { type: 'divider' as const, id: 'd' },
  { id: 'logout', label: 'Sign out', icon: 'log-out', danger: true },
];

export const overlayDocs: ComponentDoc[] = [
  {
    slug: 'modal',
    name: 'Modal',
    category: 'Overlays',
    icon: 'maximize',
    description: 'Dialogs in five sizes with header, body, footer, focus trap, scroll lock and animations, plus a confirm dialog.',
    importCode: "import { Modal, ConfirmDialog } from '@/components/modals/Modal';",
    keywords: ['dialog', 'popup', 'lightbox', 'confirm'],
    examples: [
      {
        title: 'Sizes and a form',
        render: () => <ModalDemo />,
        code: `const [open, setOpen] = useState(false);

<Button onClick={() => setOpen(true)}>Invite</Button>
<Modal
  open={open}
  onClose={() => setOpen(false)}
  title="Invite a teammate"
  size="md"
  footer={<Button onClick={send}>Send invite</Button>}
>
  <Field label="Email"><Input data-autofocus /></Field>
</Modal>`,
        noHtml: true,
      },
      {
        title: 'Ways to close',
        render: () => <CloseDemo />,
        code: `<Modal open={open} onClose={close} title="Edit note" dismissible={false}>…</Modal>
<Modal open={open} onClose={close} title="Notice" position="top">…</Modal>`,
        noHtml: true,
      },
      {
        title: 'Confirm dialog',
        render: () => <ConfirmDemo />,
        code: `<ConfirmDialog
  open={open}
  onClose={() => setOpen(false)}
  onConfirm={deleteProject}
  title="Delete this project?"
  message="This cannot be undone."
  confirmLabel="Delete"
/>`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'open / onClose', type: 'boolean / () => void', description: 'Controlled visibility.' },
      { name: 'title / description', type: 'ReactNode', description: 'Header; linked with aria-labelledby/-describedby.' },
      { name: 'footer', type: 'ReactNode', description: 'Action buttons.' },
      { name: 'size', type: "'sm' | 'md' | 'lg' | 'xl' | 'full'", default: "'md'", description: 'Width.' },
      { name: 'backdrop', type: "'blur' | 'dim' | 'transparent' | false", default: "'blur'", description: 'What covers the page. false keeps it visible and ignores clicks outside.' },
      { name: 'position', type: "'center' | 'top'", default: "'center'", description: 'Vertical placement.' },
      { name: 'dismissible', type: 'boolean', default: 'true', description: 'Backdrop click and Escape close it.' },
      { name: 'scrollBody', type: 'boolean', default: 'true', description: 'Long content scrolls inside.' },
    ],
    a11y: ['role="dialog" with aria-modal.', 'Focus moves to the first field (or [data-autofocus]) and is trapped; it returns to the trigger on close.'],
  },
  {
    slug: 'drawer',
    name: 'Drawer',
    category: 'Overlays',
    icon: 'layout-sidebar',
    description: 'Off-canvas panel from any edge, following the text direction for start and end.',
    importCode: "import { Drawer } from '@/components/modals/Modal';",
    keywords: ['offcanvas', 'side panel', 'sheet'],
    examples: [
      {
        title: 'Four edges',
        render: () => <DrawerDemo />,
        code: `<Drawer open={open} onClose={() => setOpen(false)} side="end" title="Filters"
  footer={<Button onClick={apply}>Apply</Button>}>
  …
</Drawer>`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'side', type: "'start' | 'end' | 'top' | 'bottom'", default: "'end'", description: 'Edge.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Width or height.' },
      { name: 'title / footer', type: 'ReactNode', description: 'Header and footer.' },
    ],
  },
  {
    slug: 'tooltip',
    name: 'Tooltip',
    category: 'Overlays',
    icon: 'help',
    description: 'Short hints on hover and focus, in four placements that flip to stay on screen.',
    importCode: "import { Tooltip } from '@/components/overlays/Tooltip';",
    keywords: ['hint', 'title'],
    examples: [
      {
        title: 'Placements and tones',
        render: () => (
          <div className="flex flex-wrap gap-2 py-6">
            <Tooltip content="Shown above" placement="top">
              <Button variant="outline" tone="light">Top</Button>
            </Tooltip>
            <Tooltip content="Shown below" placement="bottom">
              <Button variant="outline" tone="light">Bottom</Button>
            </Tooltip>
            <Tooltip content="On the left" placement="left">
              <Button variant="outline" tone="light">Left</Button>
            </Tooltip>
            <Tooltip content="On the right" placement="right">
              <Button variant="outline" tone="light">Right</Button>
            </Tooltip>
            <Tooltip content="Light tooltip" tone="light">
              <Button variant="outline" tone="light">Light</Button>
            </Tooltip>
            <Tooltip content="Brand tooltip" tone="primary">
              <Button iconOnly icon="info" variant="ghost" aria-label="More information" />
            </Tooltip>
          </div>
        ),
        code: `<Tooltip content="Shown above" placement="top">
  <Button>Top</Button>
</Tooltip>
<Tooltip content="Brand tooltip" tone="primary">
  <Button iconOnly icon="info" aria-label="More information" />
</Tooltip>`,
      },
    ],
    props: [
      { name: 'content', type: 'ReactNode', description: 'Tooltip text.' },
      { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right' (+ -start/-end)", default: "'top'", description: 'Preferred side; flips when needed.' },
      { name: 'delay', type: 'number', default: '300', description: 'Milliseconds before showing.' },
      { name: 'tone', type: "'inverse' | 'light' | 'primary'", default: "'inverse'", description: 'Style.' },
    ],
    a11y: ['Shows on keyboard focus too, linked via aria-describedby; Escape hides it.'],
  },
  {
    slug: 'popover',
    name: 'Popover',
    category: 'Overlays',
    icon: 'chat',
    description: 'Rich floating panel with title and content, opened by click or hover.',
    importCode: "import { Popover } from '@/components/overlays/Tooltip';",
    keywords: ['popup', 'floating panel'],
    examples: [
      {
        title: 'Click and hover',
        render: () => (
          <div className="flex flex-wrap gap-2">
            <Popover
              title="Share report"
              content={(close) => (
                <div className="space-y-3">
                  <p>Anyone with the link can view this report.</p>
                  <Input aria-label="Share link" readOnly value="https://yourdomain.com/r/q3" />
                  <Button size="sm" block onClick={close} icon="copy">
                    Copy link
                  </Button>
                </div>
              )}
            >
              <Button icon="share">Share</Button>
            </Popover>
            <Popover trigger="hover" placement="top" content="Popovers can also open on hover and stay open while the pointer is over them.">
              <Button variant="outline" tone="light">Hover me</Button>
            </Popover>
          </div>
        ),
        code: `<Popover
  title="Share report"
  content={(close) => <Button onClick={close}>Copy link</Button>}
>
  <Button icon="share">Share</Button>
</Popover>

<Popover trigger="hover" content="Opens on hover.">
  <Button>Hover me</Button>
</Popover>`,
      },
    ],
    props: [
      { name: 'title', type: 'ReactNode', description: 'Header with close button.' },
      { name: 'content', type: 'ReactNode | (close) => ReactNode', description: 'Body.' },
      { name: 'trigger', type: "'click' | 'hover'", default: "'click'", description: 'How it opens.' },
      { name: 'placement', type: 'Placement', default: "'bottom'", description: 'Preferred side.' },
    ],
  },
  {
    slug: 'dropdown-menu',
    name: 'Dropdown and context menu',
    category: 'Overlays',
    icon: 'dots-vertical',
    description: 'Menus with icons, shortcuts, labels, dividers, checked and danger items; also on right-click.',
    importCode: "import { Dropdown, ContextMenu } from '@/components/overlays/Menu';",
    keywords: ['menu', 'right click', 'context'],
    examples: [
      {
        title: 'Custom trigger',
        render: () => (
          <Dropdown
            items={menu}
            trigger={(props, open) => (
              <button {...props} className="flex items-center gap-2 rounded-control border border-border px-3 py-2 text-sm text-fg hover:bg-surface-muted">
                <span className="grid size-7 place-items-center rounded-full bg-primary-soft text-xs font-semibold text-primary-soft-fg">GR</span>
                Gopi
                <Icon name="chevron-down" size={16} className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
              </button>
            )}
          />
        ),
        code: `<Dropdown
  items={items}
  trigger={(props, open) => (
    <button {...props}>Gopi <Icon name="chevron-down" /></button>
  )}
/>`,
      },
      {
        title: 'Context menu',
        description: 'Right-click the area, or focus it and press Shift+F10.',
        render: () => (
          <ContextMenu items={menu} className="grid h-32 place-items-center rounded-card border border-dashed border-border-strong text-sm text-fg-muted">
            Right-click here
          </ContextMenu>
        ),
        code: `<ContextMenu items={items}>
  Right-click here
</ContextMenu>`,
      },
    ],
    props: [
      { name: 'items', type: 'MenuEntry[]', description: 'Items, labels and dividers. An item with children opens a submenu, and on phones it slides to the next level.' },
      { name: 'trigger', type: '(props, open) => ReactNode', description: 'Spread props onto your trigger element.' },
      { name: 'placement', type: 'Placement', default: "'bottom-start'", description: 'Menu position.' },
    ],
    a11y: ['Full keyboard support with roving focus and type-ahead.'],
  },
];
