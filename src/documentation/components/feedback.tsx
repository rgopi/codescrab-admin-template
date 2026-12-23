import { useEffect, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Alert, Badge, EmptyState, Indicator, Progress, ProgressRing, Skeleton } from '@/components/feedback/Feedback';
import { LoadingOverlay, Spinner, SPINNER_VARIANTS } from '@/components/feedback/Spinner';
import { useToast, type ToastPosition } from '@/components/feedback/Toast';
import { Icon } from '@/icons/Icon';
import { TONES } from '@/utilities/tones';
import { useDemoLoading } from '@/hooks/useDemoLoading';
import { jsxProps, type ComponentDoc } from '../types';

function ToastDemo() {
  const toast = useToast();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button tone="success" variant="soft" onClick={() => toast.success('Order shipped', 'Order #1042 is on its way to Pune.')}>
          Success
        </Button>
        <Button tone="danger" variant="soft" onClick={() => toast.error('Payment failed', 'The card was declined by the bank.')}>
          Error
        </Button>
        <Button tone="warning" variant="soft" onClick={() => toast.warning('Low stock', 'Only 3 units left of SKU-221.')}>
          Warning
        </Button>
        <Button tone="info" variant="soft" onClick={() => toast.info('New version', 'Reload to get the latest features.')}>
          Info
        </Button>
        <Button
          variant="outline"
          tone="light"
          onClick={() =>
            toast.show({ title: 'Message archived', description: 'Moved to Archive.', action: { label: 'Undo', onClick: () => toast.info('Restored') } })
          }
        >
          With action
        </Button>
        <Button variant="outline" tone="light" onClick={() => toast.show({ title: 'Stays until closed', duration: 0 })}>
          Persistent
        </Button>
      </div>
      <SegmentedControl<ToastPosition>
        label="Position"
        size="sm"
        value={toast.position}
        onChange={toast.setPosition}
        options={(['top-start', 'top-center', 'top-end', 'bottom-start', 'bottom-center', 'bottom-end'] as const).map((p) => ({ value: p, label: p }))}
      />
    </div>
  );
}

function ProgressDemo() {
  const [v, setV] = useState(35);
  useEffect(() => {
    const t = window.setInterval(() => setV((x) => (x >= 100 ? 10 : x + 5)), 700);
    return () => window.clearInterval(t);
  }, []);
  return (
    <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
      <div className="space-y-4">
        <Progress value={v} label="Uploading files" showValue />
        <Progress value={72} tone="success" size="sm" />
        <Progress value={48} tone="warning" striped animated />
        <Progress value={0} tone="info" size="xs" indeterminate label="Syncing" />
      </div>
      <div className="flex items-center gap-4">
        <ProgressRing value={v} />
        <ProgressRing value={82} tone="success" size={80} stroke={8} />
      </div>
    </div>
  );
}

function SkeletonDemo() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="space-y-4">
      <Button size="sm" variant="outline" tone="light" onClick={() => setLoading((l) => !l)}>
        {loading ? 'Show content' : 'Show skeleton'}
      </Button>
      <div className="flex max-w-md gap-4 rounded-card border border-border p-4">
        {loading ? (
          <>
            <Skeleton circle className="size-12 shrink-0" />
            <div className="flex-1 space-y-3">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton lines={3} />
            </div>
          </>
        ) : (
          <>
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-primary-soft font-semibold text-primary-soft-fg">RK</span>
            <div>
              <p className="font-medium text-fg">Rahul Kumar</p>
              <p className="mt-1 text-sm text-fg-muted">Closed 14 tickets this week and wrote two knowledge base articles on GST invoicing.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

const alertDefaults = { tone: 'info', variant: 'soft', title: 'Heads up', dismissible: false };
const badgeDefaults = { tone: 'primary', variant: 'soft', size: 'md', shape: 'pill', dot: false, label: 'Badge' };

function OverlayDemo() {
  const [loading, reload] = useDemoLoading(1500);
  return (
    <div className="w-full max-w-md space-y-3">
      <LoadingOverlay show={loading} label="Loading the report">
        <div className="rounded-card border border-border bg-surface p-5">
          <p className="font-medium text-fg">Weekly report</p>
          <p className="mt-1 text-sm text-fg-muted">1,842 orders, 6.1% more than last week.</p>
        </div>
      </LoadingOverlay>
      <Button size="sm" variant="outline" tone="secondary" onClick={reload}>Load again</Button>
    </div>
  );
}

export const feedbackDocs: ComponentDoc[] = [
  {
    slug: 'alert',
    name: 'Alert',
    category: 'Feedback',
    icon: 'alert-triangle',
    description: 'Inline messages in every tone and four styles, with title, actions and dismiss.',
    importCode: "import { Alert } from '@/components/feedback/Feedback';",
    keywords: ['callout', 'banner', 'notice', 'message'],
    examples: [
      {
        title: 'Soft',
        render: () => (
          <div className="space-y-3">
            <Alert tone="info" title="New feature">Invoices can now be sent on WhatsApp.</Alert>
            <Alert tone="success" title="Payment received">₹12,400 was credited to your account.</Alert>
            <Alert tone="warning" title="Plan limit near">You have used 90% of your storage.</Alert>
            <Alert tone="danger" title="Sync failed" dismissible>We could not reach the bank feed. Retry in a few minutes.</Alert>
          </div>
        ),
        code: `<Alert tone="info" title="New feature">Invoices can now be sent on WhatsApp.</Alert>
<Alert tone="success" title="Payment received">₹12,400 was credited.</Alert>
<Alert tone="warning" title="Plan limit near">You have used 90% of your storage.</Alert>
<Alert tone="danger" title="Sync failed" dismissible>We could not reach the bank feed.</Alert>`,
      },
      {
        title: 'Solid, outline and accent',
        render: () => (
          <div className="space-y-3">
            <Alert tone="primary" variant="solid">A solid alert for strong emphasis.</Alert>
            <Alert tone="success" variant="outline" title="Outline">Bordered on the surface color.</Alert>
            <Alert
              tone="warning"
              variant="accent"
              title="Verify your email"
              actions={
                <>
                  <Button size="sm" tone="warning">Resend link</Button>
                  <Button size="sm" variant="ghost" tone="secondary">Later</Button>
                </>
              }
            >
              We sent a link to gopi@yourdomain.com.
            </Alert>
          </div>
        ),
        code: `<Alert tone="primary" variant="solid">A solid alert.</Alert>
<Alert tone="success" variant="outline" title="Outline">Bordered.</Alert>
<Alert tone="warning" variant="accent" title="Verify your email"
  actions={<Button size="sm" tone="warning">Resend link</Button>}>
  We sent a link to gopi@yourdomain.com.
</Alert>`,
      },
    ],
    playground: {
      controls: [
        { name: 'title', type: 'text', default: 'Heads up' },
        { name: 'tone', type: 'select', options: [...TONES], default: 'info' },
        { name: 'variant', type: 'select', options: ['soft', 'solid', 'outline', 'accent'], default: 'soft' },
        { name: 'dismissible', type: 'boolean', default: false },
      ],
      render: (v) => (
        <Alert key={JSON.stringify(v)} tone={v.tone as never} variant={v.variant as never} title={v.title as string} dismissible={v.dismissible as boolean} className="w-full">
          This is what the message body looks like.
        </Alert>
      ),
      code: (v) => `<Alert${jsxProps(v, { ...alertDefaults, title: '' })}>\n  This is what the message body looks like.\n</Alert>`,
    },
    props: [
      { name: 'tone', type: 'Tone', default: "'info'", description: 'Color and default icon.' },
      { name: 'variant', type: "'soft' | 'solid' | 'outline' | 'accent'", default: "'soft'", description: 'Style.' },
      { name: 'title', type: 'ReactNode', description: 'Bold first line.' },
      { name: 'icon', type: 'string | false', description: 'Override or hide the icon.' },
      { name: 'dismissible / onDismiss', type: 'boolean / () => void', description: 'Close button.' },
      { name: 'actions', type: 'ReactNode', description: 'Buttons under the text.' },
    ],
    a11y: ['Danger and warning use role="alert"; others use role="status".'],
  },
  {
    slug: 'badge',
    name: 'Badge',
    category: 'Feedback',
    icon: 'tag',
    description: 'Status labels with dots, icons and remove buttons, and count indicators on avatars or icons.',
    importCode: "import { Badge, Indicator } from '@/components/feedback/Feedback';",
    keywords: ['tag', 'chip', 'pill', 'label', 'status', 'count'],
    examples: [
      {
        title: 'Styles',
        render: () => (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <Badge key={t} tone={t} className="capitalize">{t}</Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <Badge key={t} tone={t} variant="solid" className="capitalize">{t}</Badge>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {TONES.map((t) => (
                <Badge key={t} tone={t} variant="outline" className="capitalize">{t}</Badge>
              ))}
            </div>
          </div>
        ),
        code: `<Badge tone="success">Success</Badge>
<Badge tone="danger" variant="solid">Danger</Badge>
<Badge tone="info" variant="outline">Info</Badge>`,
      },
      {
        title: 'Dots, icons, sizes and removable',
        render: () => (
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success" dot>Paid</Badge>
            <Badge tone="warning" dot>Pending</Badge>
            <Badge tone="danger" dot>Overdue</Badge>
            <Badge tone="info" icon="truck">Shipped</Badge>
            <Badge size="sm">Small</Badge>
            <Badge size="lg" shape="rounded">Large</Badge>
            <Badge tone="secondary" onRemove={() => {}}>Mumbai</Badge>
          </div>
        ),
        code: `<Badge tone="success" dot>Paid</Badge>
<Badge tone="info" icon="truck">Shipped</Badge>
<Badge size="lg" shape="rounded">Large</Badge>
<Badge tone="secondary" onRemove={() => remove('Mumbai')}>Mumbai</Badge>`,
      },
      {
        title: 'Indicator',
        render: () => (
          <div className="flex items-center gap-6">
            <Indicator count={5}>
              <span className="grid size-10 place-items-center rounded-control bg-surface-muted text-fg"><Icon name="bell" /></span>
            </Indicator>
            <Indicator count={128} tone="primary">
              <span className="grid size-10 place-items-center rounded-control bg-surface-muted text-fg"><Icon name="mail" /></span>
            </Indicator>
            <Indicator dot tone="success">
              <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary-soft-fg">GR</span>
            </Indicator>
          </div>
        ),
        code: `<Indicator count={5}>
  <IconButton icon="bell" />
</Indicator>
<Indicator dot tone="success">
  <Avatar name="Gopi Ram" />
</Indicator>`,
      },
    ],
    playground: {
      controls: [
        { name: 'label', type: 'text', default: 'Badge' },
        { name: 'tone', type: 'select', options: [...TONES], default: 'primary' },
        { name: 'variant', type: 'select', options: ['soft', 'solid', 'outline'], default: 'soft' },
        { name: 'size', type: 'select', options: ['sm', 'md', 'lg'], default: 'md' },
        { name: 'shape', type: 'select', options: ['pill', 'rounded'], default: 'pill' },
        { name: 'dot', type: 'boolean', default: false },
      ],
      render: (v) => (
        <Badge tone={v.tone as never} variant={v.variant as never} size={v.size as never} shape={v.shape as never} dot={v.dot as boolean}>
          {v.label as string}
        </Badge>
      ),
      code: (v) => `<Badge${jsxProps(v, badgeDefaults, ['label'])}>${v.label}</Badge>`,
    },
    props: [
      { name: 'tone', type: 'Tone', default: "'primary'", description: 'Color.' },
      { name: 'variant', type: "'soft' | 'solid' | 'outline'", default: "'soft'", description: 'Style.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Size.' },
      { name: 'dot / icon', type: 'boolean / string', description: 'Leading status dot or icon.' },
      { name: 'onRemove', type: '() => void', description: 'Shows a remove button.' },
    ],
  },
  {
    slug: 'progress',
    name: 'Progress',
    category: 'Feedback',
    icon: 'activity',
    description: 'Linear bars (sizes, striped, animated, indeterminate) and circular rings.',
    importCode: "import { Progress, ProgressRing } from '@/components/feedback/Feedback';",
    keywords: ['progress bar', 'loading', 'ring', 'meter'],
    examples: [
      {
        title: 'Bars and rings',
        render: () => <ProgressDemo />,
        code: `<Progress value={35} label="Uploading files" showValue />
<Progress value={72} tone="success" size="sm" />
<Progress value={48} tone="warning" striped animated />
<Progress value={0} tone="info" size="xs" indeterminate label="Syncing" />

<ProgressRing value={35} />
<ProgressRing value={82} tone="success" size={80} stroke={8} />`,
      },
    ],
    props: [
      { name: 'value / max', type: 'number', default: '— / 100', description: 'Current value.' },
      { name: 'tone', type: 'Tone', default: "'primary'", description: 'Bar color.' },
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Bar height.' },
      { name: 'striped / animated / indeterminate', type: 'boolean', description: 'Bar styles.' },
      { name: 'label / showValue', type: 'string / boolean', description: 'Text above the bar.' },
      { name: 'hideLabel', type: 'boolean', description: 'Keep the label for screen readers only.' },
    ],
  },
  {
    slug: 'spinner',
    name: 'Spinner',
    category: 'Feedback',
    icon: 'refresh',
    description: 'Loading indicators in nine shapes, five sizes and any tone, plus an overlay for cards and pages.',
    importCode: "import { LoadingOverlay, Spinner } from '@/components/feedback/Spinner';",
    keywords: ['loader', 'loading'],
    examples: [
      {
        title: 'Ring and dots',
        render: () => (
          <div className="flex flex-wrap items-center gap-6">
            {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((s) => (
              <Spinner key={s} size={s} />
            ))}
            <Spinner variant="dots" />
            <Spinner variant="dots" tone="success" size="lg" />
            <Spinner tone="danger" />
          </div>
        ),
        code: `<Spinner size="sm" />
<Spinner size="xl" />
<Spinner variant="dots" tone="success" size="lg" />`,
      },
      {
        title: 'Shapes',
        render: () => (
          <div className="flex flex-wrap items-end gap-8">
            {SPINNER_VARIANTS.map((v) => (
              <span key={v} className="flex flex-col items-center gap-3 text-xs text-fg-muted"><span className="grid h-10 place-items-center"><Spinner variant={v} size="lg" tone="primary" label="" /></span>{v}</span>
            ))}
          </div>
        ),
        code: `<Spinner variant="dual" />
<Spinner variant="bars" />
<Spinner variant="grid" />`,
      },
      {
        title: 'Loading a card',
        description: 'The content stays in place and cannot be used until loading ends.',
        render: () => <OverlayDemo />,
        code: `<LoadingOverlay show={loading} label="Loading the report">
  <Card title="Report">…</Card>
</LoadingOverlay>`,
      },
    ],
    props: [
      { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'md'", description: 'Size.' },
      { name: 'variant', type: "'ring' | 'dual' | 'dashed' | 'dots' | 'bounce' | 'pulse' | 'bars' | 'grid' | 'square'", default: "'ring'", description: 'Style.' },
      { name: 'tone', type: 'Tone', description: 'Color; defaults to the current text color.' },
      { name: 'label', type: 'string', default: "'Loading'", description: 'Screen reader text.' },
    ],
  },
  {
    slug: 'skeleton',
    name: 'Skeleton',
    category: 'Feedback',
    icon: 'layout-top',
    description: 'Shimmering placeholders shaped like the content that is loading.',
    importCode: "import { Skeleton } from '@/components/feedback/Feedback';",
    keywords: ['placeholder', 'shimmer', 'loading'],
    examples: [
      {
        title: 'Card placeholder',
        render: () => <SkeletonDemo />,
        code: `{loading ? (
  <>
    <Skeleton circle className="size-12" />
    <Skeleton className="h-4 w-1/2" />
    <Skeleton lines={3} />
  </>
) : (
  <Content />
)}`,
      },
    ],
    props: [
      { name: 'className', type: 'string', description: 'Set width and height.' },
      { name: 'circle', type: 'boolean', description: 'Round shape.' },
      { name: 'lines', type: 'number', description: 'Several text lines; the last is shorter.' },
    ],
  },
  {
    slug: 'toast',
    name: 'Toast',
    category: 'Feedback',
    icon: 'bell',
    description: 'Short notifications that stack, pause on hover, auto-dismiss, carry actions and can sit in six positions.',
    importCode: "import { useToast } from '@/components/feedback/Toast';",
    keywords: ['notification', 'snackbar', 'message', 'notify'],
    examples: [
      {
        title: 'Try them',
        description: 'ToastProvider is already in main.tsx, so useToast works anywhere.',
        render: () => <ToastDemo />,
        code: `const toast = useToast();

toast.success('Order shipped', 'Order #1042 is on its way to Pune.');
toast.error('Payment failed', 'The card was declined.');
toast.show({
  title: 'Message archived',
  action: { label: 'Undo', onClick: restore },
  duration: 8000,
});
toast.setPosition('bottom-center');`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'show(options)', type: '{ title, description?, tone?, duration?, action? } => id', description: 'Shows a toast. duration 0 keeps it open.' },
      { name: 'success / error / warning / info', type: '(title, description?) => id', description: 'Shortcuts.' },
      { name: 'dismiss(id) / clear()', type: 'function', description: 'Close one or all.' },
      { name: 'position / setPosition', type: 'ToastPosition', default: "'top-end'", description: 'Stack position.' },
    ],
    a11y: ['The stack is a polite live region; errors use role="alert".', 'Timers pause on hover and keyboard focus.'],
  },
  {
    slug: 'empty-state',
    name: 'Empty state',
    category: 'Feedback',
    icon: 'inbox',
    description: 'Friendly message with icon and actions when a list or page has nothing to show.',
    importCode: "import { EmptyState } from '@/components/feedback/Feedback';",
    keywords: ['no data', 'zero state', 'blank'],
    examples: [
      {
        title: 'Default and compact',
        render: () => (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-card border border-border">
              <EmptyState
                title="No invoices yet"
                description="Create your first invoice and it will show up here."
                icon="receipt"
                actions={<Button icon="plus">New invoice</Button>}
              />
            </div>
            <div className="rounded-card border border-border">
              <EmptyState compact icon="search" title="No results" description="Try a different search term." />
            </div>
          </div>
        ),
        code: `<EmptyState
  icon="receipt"
  title="No invoices yet"
  description="Create your first invoice and it will show up here."
  actions={<Button icon="plus">New invoice</Button>}
/>
<EmptyState compact icon="search" title="No results" />`,
      },
    ],
    props: [
      { name: 'icon / title / description', type: 'string / ReactNode', description: 'Content.' },
      { name: 'actions', type: 'ReactNode', description: 'Buttons.' },
      { name: 'compact', type: 'boolean', description: 'Less padding, smaller icon.' },
    ],
  },
];
