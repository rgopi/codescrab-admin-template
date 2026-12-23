import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Avatar } from '@/components/data/Display';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { cn } from '@/utilities/cn';
import { LandingFrame, LandingSection } from './kit';

const pic = (id: string) => SAMPLE_IMAGES.find((i) => i.id === id)!;
const WORK = [
  { id: 'w1', title: 'A calmer booking flow', client: 'Hill resort', type: 'Web', img: 'hills-green', wide: true },
  { id: 'w2', title: 'Packaging for a tea label', client: 'Tea co-operative', type: 'Brand', img: 'pattern-warm' },
  { id: 'w3', title: 'Festival campaign', client: 'City museum', type: 'Campaign', img: 'pattern-dots' },
  { id: 'w4', title: 'Harbour ferry website', client: 'Ferry service', type: 'Web', img: 'sea-noon', wide: true },
  { id: 'w5', title: 'Signs for a co-working space', client: 'Office group', type: 'Brand', img: 'city-day', wide: true },
  { id: 'w6', title: 'Evening concert series', client: 'Music trust', type: 'Campaign', img: 'sea-dusk' },
];
const SERVICES = [
  ['Brand', 'Name, mark, type and colour, with a guide your team can follow.'],
  ['Websites', 'Fast pages that are easy to edit, built and tested with real people.'],
  ['Campaigns', 'One clear idea carried through print, film and social posts.'],
  ['Care', 'A monthly plan for updates, small fixes and measured improvements.'],
] as const;
const STEPS = [['Listen', 'Two weeks of interviews, visits and reading.'], ['Sketch', 'Three directions, rough on purpose, reviewed together.'], ['Make', 'One direction, built in short rounds you can try.'], ['Hand over', 'Files, a guide and training for your team.']] as const;
type Kind = 'All' | 'Web' | 'Brand' | 'Campaign';

export default function AgencyLandingPage() {
  const [kind, setKind] = useState<Kind>('All');
  const shown = WORK.filter((w) => kind === 'All' || w.type === kind);
  return (
    <LandingFrame
      brand={{ name: 'Studio Neem', icon: 'leaf' }}
      links={[{ id: 'work', label: 'Work', href: '#work' }, { id: 'services', label: 'Services', href: '#services' }, { id: 'process', label: 'Process', href: '#process' }, { id: 'people', label: 'People', href: '#people' }]}
      actions={<Link to="/landing/contact" className={buttonClass({ size: 'sm', variant: 'outline', tone: 'secondary' })}>Start a project</Link>}
      footer={[{ title: 'Studio', links: [['Work', '#work'], ['Services', '#services'], ['People', '#people']] }, { title: 'More', links: [['About', '/pages/about'], ['Questions', '/pages/faq'], ['Contact', '/landing/contact']] }, { title: 'Visit', links: [['12 Sample Street, Bengaluru', '/landing/contact']] }]}
    >
      <section className="px-6 pt-20 pb-14 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          <h1 className="max-w-4xl text-5xl font-bold tracking-tight text-balance sm:text-7xl">We design things people keep using.</h1>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
            <p className="max-w-lg text-lg text-fg-muted">Studio Neem is an imaginary design team of eight. We work with shops, museums and public services on brands, websites and campaigns.</p>
            <a href="#work" className={buttonClass({ size: 'lg' })}>See the work</a>
          </div>
        </div>
      </section>
      <img src={pic('hills-dawn').src} alt={pic('hills-dawn').alt} className="h-64 w-full object-cover sm:h-96" />
      <LandingSection id="work" title="Selected work">
        <div className="-mt-4 mb-8 max-w-full overflow-x-auto"><SegmentedControl<Kind> label="Type of work" value={kind} onChange={setKind} options={(['All', 'Web', 'Brand', 'Campaign'] as const).map((k) => ({ value: k, label: k }))} /></div>
        <ul className="grid gap-x-6 gap-y-10 md:grid-cols-6">
          {shown.map((w) => (
            <li key={w.id} className={cn(kind !== 'All' ? 'md:col-span-3' : w.wide ? 'md:col-span-4' : 'md:col-span-2')}>
              <img src={pic(w.img).src} alt={pic(w.img).alt} loading="lazy" className="h-64 w-full rounded-card object-cover sm:h-80" />
              <h3 className="mt-3 text-lg font-semibold">{w.title}</h3>
              <p className="text-fg-muted">{w.client}, {w.type.toLowerCase()}</p>
            </li>
          ))}
        </ul>
      </LandingSection>
      <LandingSection id="services" tone="muted" title="What we do">
        <dl className="divide-y divide-border border-y border-border">
          {SERVICES.map(([t, d]) => <div key={t} className="grid gap-2 py-6 sm:grid-cols-[14rem_minmax(0,1fr)]"><dt className="text-xl font-semibold">{t}</dt><dd className="max-w-xl text-fg-muted">{d}</dd></div>)}
        </dl>
      </LandingSection>
      <LandingSection id="process" title="How a project runs">
        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => <li key={t} className="border-t-2 border-primary pt-4"><p className="text-sm text-fg-muted">Step {i + 1}</p><h3 className="mt-1 text-lg font-semibold">{t}</h3><p className="mt-1 text-fg-muted">{d}</p></li>)}
        </ol>
      </LandingSection>
      <LandingSection id="people" tone="muted" title="The people">
        <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[['Meera Iyer', 'Design director'], ['Arjun Nair', 'Developer'], ['Ishita Banerjee', 'Writer'], ['Kabir Singh', 'Project lead']].map(([n, r]) => <li key={n} className="flex items-center gap-4"><Avatar name={n!} size="xl" /><span><span className="block font-semibold">{n}</span><span className="text-fg-muted">{r}</span></span></li>)}
        </ul>
      </LandingSection>
      <LandingSection tone="primary">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <h2 className="max-w-xl text-3xl font-bold text-balance sm:text-4xl">Have something to make? Tell us about it.</h2>
          <Link to="/landing/contact" className="rounded-control bg-surface px-6 py-3 font-semibold text-fg hover:bg-surface-muted">Start a project</Link>
        </div>
      </LandingSection>
    </LandingFrame>
  );
}
