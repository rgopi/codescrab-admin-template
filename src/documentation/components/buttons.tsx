import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { ButtonGroup, DropdownButton, FloatingActionButton, SegmentedControl, SplitButton } from '@/components/buttons/ButtonGroup';
import { useToast } from '@/components/feedback/Toast';
import { TONES } from '@/utilities/tones';
import { jsxProps, type ComponentDoc } from '../types';

const menuItems = [
  { id: 'edit', label: 'Edit', icon: 'edit', shortcut: 'E' },
  { id: 'dup', label: 'Duplicate', icon: 'copy' },
  { id: 'arch', label: 'Archive', icon: 'archive' },
  { type: 'divider' as const, id: 'd1' },
  { id: 'del', label: 'Delete', icon: 'trash', danger: true },
];

function LoadingDemo() {
  const [busy, setBusy] = useState(false);
  return (
    <Button
      loading={busy}
      loadingText="Saving…"
      icon="save"
      onClick={() => {
        setBusy(true);
        window.setTimeout(() => setBusy(false), 1800);
      }}
    >
      Save changes
    </Button>
  );
}

function SegmentedDemo() {
  const [view, setView] = useState<'list' | 'grid' | 'board'>('list');
  return (
    <SegmentedControl
      label="View"
      value={view}
      onChange={setView}
      options={[
        { value: 'list', label: 'List', icon: 'list' },
        { value: 'grid', label: 'Grid', icon: 'grid' },
        { value: 'board', label: 'Board', icon: 'kanban' },
      ]}
    />
  );
}

function FabDemo() {
  const toast = useToast();
  return (
    <div className="relative h-56 w-full rounded-card border border-dashed border-border-strong bg-surface-muted/40">
      <p className="p-4 text-sm text-fg-muted">The button sits in the corner of its container here. By default it is fixed to the viewport.</p>
      <FloatingActionButton
        fixed={false}
        label="Create"
        actions={[
          { id: 'task', label: 'New task', icon: 'check-square', onSelect: () => toast.info('New task') },
          { id: 'mail', label: 'New message', icon: 'mail', onSelect: () => toast.info('New message') },
          { id: 'user', label: 'Invite user', icon: 'user-plus', onSelect: () => toast.info('Invite user') },
        ]}
      />
    </div>
  );
}

const btnDefaults = { tone: 'primary', variant: 'solid', size: 'md', shape: 'default', loading: false, disabled: false, block: false, icon: '', label: 'Button' };

export const buttonDocs: ComponentDoc[] = [
  {
    slug: 'button',
    name: 'Button',
    category: 'Buttons',
    icon: 'plus',
    description: 'Actions in eight tones and five styles, five sizes, four shapes, with icons, loading state and full-width option.',
    importCode: "import { Button } from '@/components/buttons/Button';",
    keywords: ['btn', 'action', 'cta', 'submit'],
    examples: [
      {
        title: 'Tones',
        render: () => (
          <div className="flex flex-wrap gap-2">
            {TONES.map((t) => (
              <Button key={t} tone={t} className="capitalize">
                {t}
              </Button>
            ))}
          </div>
        ),
        code: TONES.map((t) => `<Button tone="${t}">${t[0]!.toUpperCase() + t.slice(1)}</Button>`).join('\n'),
      },
      {
        title: 'Styles',
        description: 'Solid for the main action, outline and soft for secondary ones, ghost and link for low emphasis.',
        render: () => (
          <div className="flex flex-wrap gap-2">
            <Button variant="solid">Solid</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="soft">Soft</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="link">Link</Button>
          </div>
        ),
        code: `<Button variant="solid">Solid</Button>
<Button variant="outline">Outline</Button>
<Button variant="soft">Soft</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>`,
      },
      {
        title: 'Sizes and shapes',
        render: () => (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => (
                <Button key={s} size={s}>
                  Size {s}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button shape="default">Default</Button>
              <Button shape="rounded">Rounded</Button>
              <Button shape="pill">Pill</Button>
              <Button shape="square">Square</Button>
            </div>
          </div>
        ),
        code: `<Button size="xs">Size xs</Button>
<Button size="sm">Size sm</Button>
<Button size="lg">Size lg</Button>
<Button size="xl">Size xl</Button>

<Button shape="rounded">Rounded</Button>
<Button shape="pill">Pill</Button>
<Button shape="square">Square</Button>`,
      },
      {
        title: 'With icons',
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Button icon="plus">New project</Button>
            <Button variant="outline" iconEnd="arrow-right">
              Continue
            </Button>
            <Button tone="danger" variant="soft" icon="trash">
              Delete
            </Button>
            <Button iconOnly icon="settings" aria-label="Settings" />
            <Button iconOnly icon="heart" tone="danger" variant="ghost" shape="pill" aria-label="Like" />
          </div>
        ),
        code: `<Button icon="plus">New project</Button>
<Button variant="outline" iconEnd="arrow-right">Continue</Button>
<Button tone="danger" variant="soft" icon="trash">Delete</Button>
<Button iconOnly icon="settings" aria-label="Settings" />`,
      },
      {
        title: 'Loading and disabled',
        description: 'Click the first button. While loading the button is disabled and announces its state.',
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <LoadingDemo />
            <Button loading variant="outline">
              Loading
            </Button>
            <Button disabled>Disabled</Button>
          </div>
        ),
        code: `const [busy, setBusy] = useState(false);

<Button loading={busy} loadingText="Saving…" icon="save" onClick={save}>
  Save changes
</Button>
<Button disabled>Disabled</Button>`,
      },
      {
        title: 'Loading line',
        description: 'The label stays readable. Give progress when you know it.',
        render: () => (
          <div className="flex flex-wrap gap-2">
            <Button loading loadingStyle="line">Saving</Button>
            <Button loading loadingStyle="line" variant="outline">Loading</Button>
            <Button loading loadingStyle="line" progress={60} tone="success">Uploading</Button>
          </div>
        ),
        code: `<Button loading={busy} loadingStyle="line">Saving</Button>
<Button loading={busy} loadingStyle="line" progress={60} tone="success">Uploading</Button>`,
      },
      {
        title: 'Block',
        render: () => <Button block>Full width button</Button>,
        code: `<Button block>Full width button</Button>`,
      },
    ],
    playground: {
      controls: [
        { name: 'label', type: 'text', default: 'Button' },
        { name: 'tone', type: 'select', options: [...TONES], default: 'primary' },
        { name: 'variant', type: 'select', options: ['solid', 'outline', 'soft', 'ghost', 'link'], default: 'solid' },
        { name: 'size', type: 'select', options: ['xs', 'sm', 'md', 'lg', 'xl'], default: 'md' },
        { name: 'shape', type: 'select', options: ['default', 'rounded', 'pill', 'square'], default: 'default' },
        { name: 'icon', type: 'select', options: ['', 'plus', 'download', 'send', 'check', 'trash'], default: '' },
        { name: 'loading', type: 'boolean', default: false },
        { name: 'disabled', type: 'boolean', default: false },
        { name: 'block', type: 'boolean', default: false },
      ],
      render: (v) => (
        <Button
          tone={v.tone as never}
          variant={v.variant as never}
          size={v.size as never}
          shape={v.shape as never}
          icon={(v.icon as string) || undefined}
          loading={v.loading as boolean}
          disabled={v.disabled as boolean}
          block={v.block as boolean}
        >
          {v.label as string}
        </Button>
      ),
      code: (v) => `<Button${jsxProps(v, btnDefaults, ['label'])}>${v.label}</Button>`,
    },
    props: [
      { name: 'tone', type: "'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark'", default: "'primary'", description: 'Color from the active theme.' },
      { name: 'variant', type: "'solid' | 'outline' | 'soft' | 'ghost' | 'link'", default: "'solid'", description: 'Visual emphasis.' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'Height and padding.' },
      { name: 'shape', type: "'default' | 'rounded' | 'pill' | 'square'", default: "'default'", description: 'Corner radius. Default follows the theme radius.' },
      { name: 'icon / iconEnd', type: 'string', description: 'Icon name before or after the label.' },
      { name: 'iconOnly', type: 'boolean', default: 'false', description: 'Square icon button. Give it an aria-label.' },
      { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a spinner, disables the button and sets aria-busy.' },
      { name: 'loadingStyle', type: "'spinner' | 'line'", default: "'spinner'", description: 'A line along the bottom edge keeps the label and the width.' },
      { name: 'progress', type: 'number', description: 'From 0 to 100. The line shows the real progress.' },
      { name: 'loadingText', type: 'ReactNode', description: 'Label while loading.' },
      { name: 'block', type: 'boolean', default: 'false', description: 'Full width.' },
      { name: '...rest', type: 'ButtonHTMLAttributes', description: 'Any native button attribute. type defaults to "button".' },
    ],
    a11y: ['Renders a native <button> with type="button" by default.', 'Icon-only buttons need an aria-label.', 'Loading sets aria-busy and keeps the width stable.'],
  },
  {
    slug: 'button-group',
    name: 'Button group',
    category: 'Buttons',
    icon: 'layers',
    description: 'Joined buttons, toolbars and a segmented control for switching views.',
    importCode: "import { ButtonGroup, SegmentedControl } from '@/components/buttons/ButtonGroup';",
    keywords: ['toolbar', 'segmented', 'toggle group'],
    examples: [
      {
        title: 'Horizontal',
        render: () => (
          <ButtonGroup label="Text alignment">
            <Button variant="outline" tone="light">Left</Button>
            <Button variant="outline" tone="light">Center</Button>
            <Button variant="outline" tone="light">Right</Button>
          </ButtonGroup>
        ),
        code: `<ButtonGroup label="Text alignment">
  <Button variant="outline" tone="light">Left</Button>
  <Button variant="outline" tone="light">Center</Button>
  <Button variant="outline" tone="light">Right</Button>
</ButtonGroup>`,
      },
      {
        title: 'Vertical',
        render: () => (
          <ButtonGroup vertical label="Actions">
            <Button tone="secondary" icon="edit">Edit</Button>
            <Button tone="secondary" icon="copy">Copy</Button>
            <Button tone="secondary" icon="share">Share</Button>
          </ButtonGroup>
        ),
        code: `<ButtonGroup vertical label="Actions">
  <Button tone="secondary" icon="edit">Edit</Button>
  <Button tone="secondary" icon="copy">Copy</Button>
  <Button tone="secondary" icon="share">Share</Button>
</ButtonGroup>`,
      },
      {
        title: 'Segmented control',
        render: () => <SegmentedDemo />,
        code: `const [view, setView] = useState('list');

<SegmentedControl
  label="View"
  value={view}
  onChange={setView}
  options={[
    { value: 'list', label: 'List', icon: 'list' },
    { value: 'grid', label: 'Grid', icon: 'grid' },
    { value: 'board', label: 'Board', icon: 'kanban' },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'vertical', type: 'boolean', default: 'false', description: 'Stack the buttons.' },
      { name: 'label', type: 'string', description: 'aria-label for the group (role="group").' },
      { name: 'SegmentedControl.options', type: '{ value, label, icon? }[]', description: 'Choices; one is always selected (radiogroup).' },
    ],
  },
  {
    slug: 'dropdown-button',
    name: 'Dropdown and split button',
    category: 'Buttons',
    icon: 'chevron-down',
    description: 'A button that opens a menu, and a split button with a main action plus a menu of related ones.',
    importCode: "import { DropdownButton, SplitButton } from '@/components/buttons/ButtonGroup';",
    keywords: ['menu', 'split', 'more actions'],
    examples: [
      {
        title: 'Dropdown button',
        render: () => (
          <div className="flex flex-wrap gap-2">
            <DropdownButton items={menuItems}>Actions</DropdownButton>
            <DropdownButton items={menuItems} variant="outline" tone="light" icon="settings">
              Options
            </DropdownButton>
          </div>
        ),
        code: `const items = [
  { id: 'edit', label: 'Edit', icon: 'edit', shortcut: 'E', onSelect: edit },
  { id: 'dup', label: 'Duplicate', icon: 'copy' },
  { type: 'divider', id: 'd1' },
  { id: 'del', label: 'Delete', icon: 'trash', danger: true },
];

<DropdownButton items={items}>Actions</DropdownButton>`,
      },
      {
        title: 'Split button',
        render: () => (
          <div className="flex flex-wrap gap-2">
            <SplitButton items={menuItems} icon="save">
              Save
            </SplitButton>
            <SplitButton items={menuItems} tone="success" variant="soft">
              Publish
            </SplitButton>
          </div>
        ),
        code: `<SplitButton items={items} icon="save" onClick={save}>Save</SplitButton>`,
      },
    ],
    props: [
      { name: 'items', type: 'MenuEntry[]', description: 'Menu entries: items (label, icon, shortcut, danger, disabled, checked, onSelect), dividers and labels.' },
      { name: 'placement', type: 'Placement', default: "'bottom-start'", description: 'Menu position; it flips when there is no room.' },
      { name: '...button', type: 'ButtonProps', description: 'Everything a Button takes.' },
    ],
    a11y: ['Arrow keys, Home/End and type-ahead move through items; Escape closes and returns focus.', 'The trigger has aria-haspopup and aria-expanded.'],
  },
  {
    slug: 'floating-action-button',
    name: 'Floating action button',
    category: 'Buttons',
    icon: 'plus',
    description: 'A round primary action in the corner, optionally opening a speed-dial of actions.',
    importCode: "import { FloatingActionButton } from '@/components/buttons/ButtonGroup';",
    keywords: ['fab', 'speed dial'],
    examples: [
      {
        title: 'Speed dial',
        render: () => <FabDemo />,
        code: `<FloatingActionButton
  label="Create"
  actions={[
    { id: 'task', label: 'New task', icon: 'check-square', onSelect: newTask },
    { id: 'mail', label: 'New message', icon: 'mail', onSelect: newMessage },
  ]}
/>`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'label', type: 'string', description: 'Accessible name.' },
      { name: 'actions', type: '{ id, label, icon, onSelect }[]', description: 'Speed-dial actions. Without them the button calls onClick.' },
      { name: 'position', type: "'bottom-end' | 'bottom-start'", default: "'bottom-end'", description: 'Corner.' },
      { name: 'fixed', type: 'boolean', default: 'true', description: 'Fixed to the viewport, or absolute inside a positioned parent.' },
    ],
  },
];
