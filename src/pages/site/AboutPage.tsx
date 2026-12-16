import { Link } from 'react-router-dom';
import { Card } from '@/components/cards/Card';
import { Avatar, Timeline } from '@/components/data/Display';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';

const STATS = [
  ['2018', 'Founded in Bengaluru'],
  ['1,200+', 'Artisans we work with'],
  ['3.4 lakh', 'Orders delivered'],
  ['19,000+', 'PIN codes served'],
];
const VALUES = [
  { icon: 'heart', title: 'Makers first', text: 'Fair prices paid on time, and credit for the people who make what we sell.' },
  { icon: 'leaf', title: 'Less waste', text: 'Plastic-free packaging and courier routes planned to cut empty kilometres.' },
  { icon: 'shield-check', title: 'Straight talk', text: 'Clear prices with GST shown, honest delivery dates and easy returns.' },
];
const TEAM = [
  ['Gopi Ram', 'Chief operating officer'],
  ['Meera Iyer', 'Design lead'],
  ['Arjun Nair', 'Engineering manager'],
  ['Ishita Banerjee', 'Marketing head'],
  ['Kabir Singh', 'Sales head'],
  ['Pooja Nambiar', 'Support lead'],
];
const STORY = [
  { id: '1', title: 'A stall at a weekend market', time: '2018', description: 'We started by selling block-printed cushion covers from Jaipur in Bengaluru.', icon: 'store', tone: 'primary' as const },
  { id: '2', title: 'Online store goes live', time: '2019', description: 'UPI checkout and cash on delivery opened us up to the rest of India.', icon: 'globe', tone: 'info' as const },
  { id: '3', title: 'Our own warehouse', time: '2021', description: 'A fulfilment centre in Bhiwandi brought next-day dispatch.', icon: 'package', tone: 'success' as const },
  { id: '4', title: 'Corporate gifting', time: '2024', description: 'Branches in Gurugram and Chennai and a team for festive gifting.', icon: 'gift', tone: 'warning' as const },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader title="About us" description="Who we are, what we care about and the people behind the store." breadcrumbs={[{ label: 'Pages' }, { label: 'About us' }]} />
      <section className="overflow-hidden rounded-card bg-gradient-to-br from-primary to-accent px-6 py-12 text-on-primary sm:px-12">
        <p className="text-sm font-medium opacity-85">Your Company/Business Name</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">Handmade goods from Indian makers, delivered to your door.</h2>
        <p className="mt-4 max-w-xl opacity-90">We work directly with weavers, potters and craft collectives, so more of what you pay reaches the people who make it.</p>
      </section>
      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map(([v, l]) => (
          <div key={l} className="rounded-card border border-border bg-surface p-5">
            <dt className="text-sm text-fg-muted">{l}</dt>
            <dd className="mt-1 text-2xl font-bold text-fg">{v}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-12 text-xl font-semibold text-fg">What we stand for</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-3">
        {VALUES.map((v) => (
          <Card key={v.title}>
            <span className="grid size-11 place-items-center rounded-control bg-primary-soft text-primary-soft-fg">
              <Icon name={v.icon} size={22} />
            </span>
            <h3 className="mt-4 font-semibold text-fg">{v.title}</h3>
            <p className="mt-1 text-sm text-fg-muted">{v.text}</p>
          </Card>
        ))}
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <Card title="Our story">
          <Timeline events={STORY} />
        </Card>
        <Card title="Leadership team">
          <ul className="grid gap-5 sm:grid-cols-2">
            {TEAM.map(([n, r]) => (
              <li key={n} className="flex items-center gap-3">
                <Avatar name={n!} size="lg" />
                <span>
                  <span className="block font-medium text-fg">{n}</span>
                  <span className="text-sm text-fg-muted">{r}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-border pt-4 text-sm text-fg-muted">
            Want to join us? See open roles on <Link to="/pages/contact" className="text-link hover:underline">our contact page</Link> or write to careers@yourdomain.com.
          </p>
        </Card>
      </div>
    </>
  );
}
