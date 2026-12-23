import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Avatar } from '@/components/data/Display';
import { Progress, ProgressRing, Skeleton } from '@/components/feedback/Feedback';
import { LoadingOverlay, Spinner, SPINNER_VARIANTS, type SpinnerSize, type SpinnerVariant } from '@/components/feedback/Spinner';
import { Field } from '@/components/forms/Field';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import type { Tone } from '@/utilities/tones';

const NAMES: Record<SpinnerVariant, string> = { ring: 'Ring', dual: 'Double ring', dashed: 'Dashed ring', dots: 'Fading dots', bounce: 'Bouncing dots', pulse: 'Pulse', bars: 'Bars', grid: 'Square grid', square: 'Flipping square' };
const COLORS: Tone[] = ['primary', 'secondary', 'success', 'danger', 'warning', 'info'];
const SIZES: { value: SpinnerSize; label: string }[] = [{ value: 'sm', label: 'Small' }, { value: 'md', label: 'Medium' }, { value: 'lg', label: 'Large' }, { value: 'xl', label: 'Extra large' }];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);

export default function LoadersPage() {
  const [variant, setVariant] = useState<SpinnerVariant>('ring');
  const [tone, setTone] = useState<Tone>('primary');
  const [size, setSize] = useState<SpinnerSize>('lg');
  const [full, setFull] = useState(false);
  const [card, setCard] = useState(false);
  const [skeleton, setSkeleton] = useState(true);
  const [upload, setUpload] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  // Simulated loads end on their own; Stop ends them early.
  useEffect(() => {
    if (!full) return;
    const t = setTimeout(() => setFull(false), 4000);
    return () => clearTimeout(t);
  }, [full]);
  useEffect(() => {
    if (!card) return;
    const t = setTimeout(() => setCard(false), 4000);
    return () => clearTimeout(t);
  }, [card]);
  useEffect(() => {
    if (!saving) return;
    const t = setTimeout(() => setSaving(false), 2000);
    return () => clearTimeout(t);
  }, [saving]);
  useEffect(() => {
    if (upload === null || upload >= 100) return;
    const t = setTimeout(() => setUpload(Math.min(100, upload + 4)), 120);
    return () => clearTimeout(t);
  }, [upload]);

  return (
    <>
      <PageHeader title="Spinners and loaders" description="Loading indicators for buttons, cards, lists and whole pages." breadcrumbs={[{ label: 'Feedback and content' }, { label: 'Spinners and loaders' }]} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Preview" subtitle="Pick a type, colour and size." className="lg:col-span-2">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="grid content-start gap-4 sm:grid-cols-2">
              <Field label="Type">
                <Select value={variant} onChange={(e) => setVariant(e.target.value as SpinnerVariant)} options={SPINNER_VARIANTS.map((v) => ({ value: v, label: NAMES[v] }))} />
              </Field>
              <Field label="Colour">
                <Select value={tone} onChange={(e) => setTone(e.target.value as Tone)} options={COLORS.map((t) => ({ value: t, label: cap(t) }))} />
              </Field>
              <div className="sm:col-span-2">
                <SegmentedControl label="Size" value={size} onChange={setSize} options={SIZES} />
              </div>
              <CodeBlock className="sm:col-span-2" code={`<Spinner variant="${variant}" tone="${tone}" size="${size}" label="Loading orders" />`} />
            </div>
            <div className="grid min-h-48 place-items-center rounded-card border border-border bg-surface-muted">
              <Spinner variant={variant} tone={tone} size={size} label="Preview: loading" />
            </div>
          </div>
        </Card>

        <Card title="Every type" className="lg:col-span-2">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-9">
            {SPINNER_VARIANTS.map((v) => (
              <li key={v} className="grid justify-items-center gap-3 text-center">
                <span className="grid h-14 place-items-center"><Spinner variant={v} tone="primary" size="lg" label={`${NAMES[v]} loading`} /></span>
                <span className="text-xs text-fg-muted">{NAMES[v]}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Colours" subtitle="Theme tones, so they change with the theme.">
          <ul className="grid grid-cols-3 gap-5">
            {COLORS.map((t, i) => (
              <li key={t} className="grid justify-items-center gap-2 text-xs text-fg-muted">
                <span className="flex h-9 items-center"><Spinner tone={t} size="lg" variant={SPINNER_VARIANTS[i % 3]} label={`${t} loading`} /></span>
                {cap(t)}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Sizes">
          <ul className="grid gap-5">
            {(['ring', 'dots', 'bars'] as const).map((v) => (
              <li key={v} className="flex h-12 items-center gap-8">
                {SIZES.map((s) => <Spinner key={s.value} variant={v} size={s.value} tone="primary" label={`${s.label} loading`} />)}
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Linear" subtitle="Moving bar when the time is unknown, filled bar when it is known.">
          <div className="space-y-5">
            <Progress value={0} indeterminate label="Loading, time unknown" size="sm" />
            <Progress value={60} striped animated tone="info" label="Import" showValue />
            <div className="flex flex-wrap items-center gap-4">
              <ProgressRing value={upload ?? 0} tone={upload === 100 ? 'success' : 'primary'} label="Sample upload"><span className="text-xs font-semibold text-fg">{upload ?? 0}%</span></ProgressRing>
              <div>
                <p className="text-sm text-fg" role="status">{upload === null ? 'Ready to start' : upload === 100 ? 'Sample upload finished' : 'Uploading a sample file'}</p>
                <div className="mt-2 flex gap-2">
                  <Button size="sm" onClick={() => setUpload(0)}>{upload === null ? 'Start' : 'Restart'}</Button>
                  <Button size="sm" variant="outline" tone="secondary" disabled={upload === null || upload === 100} onClick={() => setUpload(null)}>Stop</Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
        <Card title="Buttons" subtitle="The button keeps its width and cannot be pressed twice.">
          <div className="flex flex-wrap gap-3">
            <Button loading={saving} onClick={() => setSaving(true)}>Save changes</Button>
            <Button loading={saving} variant="outline" tone="secondary" onClick={() => setSaving(true)}>Sync now</Button>
            <Button loading={saving} variant="soft" tone="success" onClick={() => setSaving(true)}>Publish</Button>
          </div>
          <p className="mt-4 flex items-center gap-2 text-sm text-fg-muted"><Spinner size="sm" variant="dots" label="" /> Inline text: checking the pin code</p>
        </Card>

        <Card title="Skeleton" subtitle="Shows the shape of the content before it arrives." actions={<Button size="sm" variant="outline" tone="secondary" onClick={() => setSkeleton(!skeleton)}>{skeleton ? 'Show content' : 'Show skeleton'}</Button>}>
          <div aria-busy={skeleton}>
            {skeleton && <span role="status" className="sr-only">Loading team</span>}
            {['Meera Iyer', 'Rohan Mehta', 'Ananya Rao'].map((n) => (
              <div key={n} className="flex h-16 items-center gap-3">
                {skeleton ? <Skeleton circle className="size-10 shrink-0" /> : <Avatar name={n} />}
                <div className="flex-1">
                  {skeleton ? <Skeleton lines={2} /> : <><p className="text-sm font-medium text-fg">{n}</p><p className="text-xs text-fg-muted">Joined the project this week</p></>}
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card
          title="Card overlay"
          subtitle="Covers one card and leaves the rest of the page usable."
          actions={<Button size="sm" variant="outline" tone="secondary" onClick={() => setCard(!card)}>{card ? 'Stop' : 'Load again'}</Button>}
        >
          <div className="relative -m-2 rounded-control p-2" aria-busy={card}>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              {[['Orders today', '184'], ['Returns', '6'], ['Average basket', '₹1,240'], ['Visitors', '3,920']].map(([k, v]) => (
                <div key={k}><dt className="text-fg-muted">{k}</dt><dd className="text-xl font-semibold text-fg">{v}</dd></div>
              ))}
            </dl>
            <LoadingOverlay show={card} variant={variant} tone={tone} label="Refreshing sample figures" />
          </div>
        </Card>
        <Card title="Full-page overlay" subtitle="For steps that must finish before anything else." className="lg:col-span-2">
          <div className="flex flex-wrap items-center gap-4">
            <Button onClick={() => setFull(true)}>Show for 4 seconds</Button>
            <p className="text-sm text-fg-muted">Uses the type and colour from the preview. Props are in the <Link to="/ui/components/spinner" className="text-link hover:underline">spinner docs</Link>.</p>
          </div>
        </Card>
      </div>
      <LoadingOverlay fullPage show={full} variant={variant} tone={tone} size="xl" label="Preparing your workspace">
        <Button size="sm" variant="outline" tone="secondary" autoFocus onClick={() => setFull(false)}>Stop</Button>
      </LoadingOverlay>
    </>
  );
}
