import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { copyText } from '@/components/data/CodeBlock';
import { Avatar, AvatarGroup, Timeline } from '@/components/data/Display';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { cn } from '@/utilities/cn';
import { EMPLOYEES, TEAMS, useProjects, type Employee } from '../business/data';

const STYLES = [
  ['social', 'Social', 'Wide cover, overlapping avatar and tabs'],
  ['centered', 'Centred', 'One calm column in the middle'],
  ['side', 'Left avatar', 'Identity on the left, details on the right'],
  ['gradient', 'Gradient', 'Theme colours instead of a photo'],
  ['minimal', 'Minimal', 'No cover, only the essentials'],
  ['team', 'Team cards', 'The simple card used for team members'],
] as const;
type Style = (typeof STYLES)[number][0];

const SKILLS: Record<string, string[]> = {
  Engineering: ['TypeScript', 'React', 'API design', 'Testing'],
  Design: ['Interface design', 'Prototyping', 'Illustration', 'Design systems'],
  Marketing: ['Campaigns', 'Copywriting', 'SEO', 'Analytics'],
  Sales: ['Negotiation', 'Account planning', 'CRM', 'Presentations'],
  Operations: ['Supply chain', 'Vendor management', 'Planning', 'Quality'],
  Finance: ['Budgeting', 'GST compliance', 'Forecasting', 'Reporting'],
  People: ['Hiring', 'Onboarding', 'Coaching', 'Policy'],
  Support: ['Customer care', 'Troubleshooting', 'Writing', 'Training'],
};
const FOCUS: Record<string, string> = { Engineering: 'reliable software', Design: 'clear, friendly interfaces', Marketing: 'honest campaigns', Sales: 'long-term customers', Operations: 'smooth deliveries', Finance: 'numbers people can trust', People: 'a workplace people enjoy', Support: 'fast, kind answers' };
const bio = (p: Employee) => `${p.title} in ${p.department}. I care about ${FOCUS[p.department]} and small teams that finish what they start.`;
const handle = (p: Employee) => p.name.toLowerCase().replace(/[^a-z]+/g, '-');
const cover = (p: Employee) => SAMPLE_IMAGES.filter((i) => i.width > i.height)[Number(p.id.slice(1)) % 4]!;

export default function ProfileLayoutsPage() {
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const projects = useProjects();
  const style = (STYLES.find(([id]) => id === params.get('style'))?.[0] ?? 'social') as Style;
  const person = EMPLOYEES.find((e) => e.id === params.get('person')) ?? EMPLOYEES[1]!;
  const [following, setFollowing] = useState<string[]>([]);
  const [compose, setCompose] = useState<Employee | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const go = (next: { style?: Style; person?: string }) => setParams({ style, person: person.id, ...next }, { replace: true });

  const follows = following.includes(person.id);
  const actions = (p: Employee, size: 'sm' | 'md' = 'md') => (
    <>
      <Button size={size} icon={following.includes(p.id) ? 'check' : 'plus'} variant={following.includes(p.id) ? 'soft' : 'solid'} aria-pressed={following.includes(p.id)} onClick={() => setFollowing((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))}>
        {following.includes(p.id) ? 'Following' : 'Follow'}
      </Button>
      <Button size={size} variant="outline" tone="secondary" icon="mail" onClick={() => { setError(''); setMessage(''); setCompose(p); }}>Message</Button>
    </>
  );
  const links = (p: Employee, className?: string) => (
    <ul className={cn('flex gap-1.5', className)} aria-label="Links">
      {([['globe', 'website', `https://yourdomain.com/people/${handle(p)}`], ['briefcase', 'portfolio', `https://yourdomain.com/work/${handle(p)}`], ['link', 'profile link', `https://yourdomain.com/in/${handle(p)}`]] as const).map(([icon, label, url]) => (
        <li key={label}>
          {/* Placeholder addresses, so the demo copies them instead of opening them. */}
          <button type="button" aria-label={`Copy ${label}`} title={url} onClick={async () => { await copyText(url); toast.success('Link copied', url); }} className="grid size-9 place-items-center rounded-full border border-border bg-surface text-fg-muted hover:border-primary hover:text-link">
            <Icon name={icon} size={16} />
          </button>
        </li>
      ))}
    </ul>
  );
  const contact = (p: Employee) => (
    <ul className="grid gap-2.5 text-sm text-fg">
      {[['mail', p.email], ['phone', p.phone], ['map-pin', p.location === 'Remote' ? 'Works remotely' : `${p.location}, India`], ['calendar', `Joined ${p.joined}`]].map(([icon, text]) => (
        <li key={icon} className="flex items-center gap-2.5"><Icon name={icon!} size={16} className="shrink-0 text-fg-subtle" /><span className="min-w-0 break-words">{text}</span></li>
      ))}
    </ul>
  );
  const skills = (p: Employee, className?: string) => <div className={cn('flex flex-wrap gap-2', className)}>{SKILLS[p.department]!.map((s) => <Badge key={s} tone="secondary">{s}</Badge>)}</div>;
  const mates = EMPLOYEES.filter((e) => e.department === person.department && e.id !== person.id);
  const work = projects.filter((p) => p.team.includes(person.id) || p.manager === person.name);
  const stats = [['Projects', work.length], ['Teams', TEAMS.filter((t) => t.members.includes(person.id)).length], ['Colleagues', mates.length]] as const;

  const about = (
    <div className="grid gap-6 md:grid-cols-2">
      <div><h3 className="font-semibold text-fg">About</h3><p className="mt-2 text-sm text-fg-muted">{bio(person)}</p><h3 className="mt-5 mb-2 font-semibold text-fg">Skills</h3>{skills(person)}</div>
      <div><h3 className="mb-3 font-semibold text-fg">Contact</h3>{contact(person)}</div>
    </div>
  );
  const activity = (
    <Timeline
      events={[
        { id: '1', title: `Commented on ${work[0]?.name ?? 'the weekly plan'}`, time: 'Today, 10:40 am', icon: 'comment', tone: 'info', description: 'Shared two options and a short note on cost.' },
        { id: '2', title: 'Finished the monthly checklist', time: 'Yesterday', icon: 'check-circle', tone: 'success' },
        { id: '3', title: `Joined a ${person.department.toLowerCase()} workshop`, time: 'Last week', icon: 'users', tone: 'primary' },
      ]}
    />
  );
  const projectList = work.length ? (
    <ul className="divide-y divide-border">
      {work.map((p) => (
        <li key={p.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_12rem] sm:items-center">
          <span className="text-sm font-medium text-fg">{p.name}<span className="block text-xs font-normal text-fg-muted">{p.status}</span></span>
          <Progress value={p.progress} size="sm" showValue hideLabel label={`${p.name} progress`} />
        </li>
      ))}
    </ul>
  ) : <p className="text-sm text-fg-muted">No projects right now.</p>;
  const tabs = (
    <Tabs
      key={person.id}
      tabs={[
        { id: 'about', label: 'About', icon: 'user', content: <div className="pt-5">{about}</div> },
        { id: 'activity', label: 'Activity', icon: 'activity', content: <div className="pt-5">{activity}</div> },
        { id: 'projects', label: 'Projects', icon: 'briefcase', badge: work.length, content: <div className="pt-5">{projectList}</div> },
        { id: 'colleagues', label: 'Colleagues', icon: 'users', content: <ul className="grid gap-3 pt-5 sm:grid-cols-2">{mates.map((m) => <li key={m.id}><button type="button" onClick={() => go({ person: m.id })} className="flex w-full items-center gap-3 rounded-control border border-border p-3 text-start hover:border-primary"><Avatar name={m.name} size="sm" /><span className="min-w-0"><span className="block truncate text-sm font-medium text-fg">{m.name}</span><span className="block truncate text-xs text-fg-muted">{m.title}</span></span></button></li>)}</ul> },
      ]}
    />
  );
  const name = (cls = 'text-2xl') => <h2 className={cn('font-bold text-fg', cls)}>{person.name}</h2>;
  const role = <p className="text-fg-muted">{person.title}, {person.department}</p>;
  const img = cover(person);

  const views: Record<Style, ReactNode> = {
    social: (
      <Card flush>
        <img src={img.src} alt="" className="h-40 w-full rounded-t-card object-cover sm:h-56 lg:h-64" />
        <div className="px-5 pb-5 sm:px-8">
          <div className="flex flex-wrap items-end gap-x-5 gap-y-4">
            <Avatar name={person.name} size="2xl" status="online" className="relative -mt-14 rounded-full ring-4 ring-surface" />
            <div className="min-w-48 flex-1 pt-3">{name()}{role}</div>
            <div className="flex flex-wrap items-center gap-2 pt-3">{actions(person)}</div>
          </div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <dl className="flex gap-8">{stats.map(([k, v]) => <div key={k}><dd className="text-xl font-bold text-fg">{v}</dd><dt className="text-xs text-fg-muted">{k}</dt></div>)}</dl>
            {links(person)}
          </div>
          <div className="mt-4">{tabs}</div>
        </div>
      </Card>
    ),
    centered: (
      <div className="mx-auto max-w-2xl">
        <Card>
          <div className="flex flex-col items-center py-4 text-center">
            <Avatar name={person.name} size="2xl" />
            <div className="mt-4">{name()}{role}</div>
            <p className="mt-4 max-w-md text-sm text-fg-muted">{bio(person)}</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">{actions(person)}</div>
            {links(person, 'mt-4')}
            <dl className="mt-6 grid w-full grid-cols-3 divide-x divide-border border-y border-border py-4 rtl:divide-x-reverse">{stats.map(([k, v]) => <div key={k}><dd className="text-xl font-bold text-fg">{v}</dd><dt className="text-xs text-fg-muted">{k}</dt></div>)}</dl>
            {skills(person, 'mt-6 justify-center')}
            <div className="mt-6 text-start">{contact(person)}</div>
          </div>
        </Card>
      </div>
    ),
    side: (
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <Card className="self-start">
          <Avatar name={person.name} size="2xl" shape="rounded" />
          <div className="mt-4">{name('text-xl')}{role}</div>
          <div className="mt-4 flex flex-wrap gap-2">{actions(person, 'sm')}</div>
          <div className="mt-5 border-t border-border pt-5">{contact(person)}</div>
          {links(person, 'mt-5')}
        </Card>
        <div className="grid min-w-0 content-start gap-6">
          <Card title="About"><p className="text-sm text-fg-muted">{bio(person)}</p>{skills(person, 'mt-4')}</Card>
          <Card title="Projects">{projectList}</Card>
          <Card title="Recent activity">{activity}</Card>
        </div>
      </div>
    ),
    gradient: (
      <Card flush>
        <div className="rounded-t-card bg-gradient-to-br from-primary-soft via-info-soft to-success-soft px-5 py-10 sm:px-8 sm:py-14">
          <div className="flex flex-wrap items-center gap-6">
            <Avatar name={person.name} size="2xl" className="rounded-full ring-4 ring-surface" />
            <div className="min-w-48 flex-1">{name('text-3xl')}<p className="text-fg">{person.title}, {person.department}</p><p className="mt-2 max-w-lg text-sm text-fg">{bio(person)}</p></div>
            <div className="flex flex-wrap gap-2">{actions(person)}</div>
          </div>
        </div>
        <div className="p-5 sm:px-8">{tabs}</div>
      </Card>
    ),
    minimal: (
      <div className="mx-auto max-w-2xl py-4">
        <div className="flex items-center gap-4"><Avatar name={person.name} size="xl" /><div className="min-w-0 flex-1">{name('text-xl')}{role}</div></div>
        <p className="mt-6 text-lg text-fg">{bio(person)}</p>
        <div className="mt-6 border-t border-border pt-6">{contact(person)}</div>
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-6">{actions(person, 'sm')}{links(person, 'ms-auto')}</div>
      </div>
    ),
    team: (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {[person, ...mates].map((p) => (
          <Card key={p.id}>
            <div className="flex flex-col items-center text-center">
              <Avatar name={p.name} size="xl" />
              <h2 className="mt-3 font-semibold text-fg">{p.name}</h2>
              <p className="text-sm text-fg-muted">{p.title}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-fg-muted"><Icon name="map-pin" size={12} />{p.location}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">{actions(p, 'sm')}</div>
              <Button size="sm" variant="link" className="mt-2" onClick={() => go({ style: 'social', person: p.id })}>Open profile</Button>
            </div>
          </Card>
        ))}
      </div>
    ),
  };

  return (
    <>
      <PageHeader title="Profile layouts" description="Six ways to show a person, from a full cover to plain text. The people are fictional." breadcrumbs={[{ label: 'Applications' }, { label: 'Team and profiles' }, { label: 'Profile layouts' }]} />
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <Field label="Person" className="w-full sm:w-64">
          <Select value={person.id} onChange={(e) => go({ person: e.target.value })} options={EMPLOYEES.map((e) => ({ value: e.id, label: `${e.name}, ${e.department}` }))} />
        </Field>
        <AvatarGroup people={mates.map((m) => ({ name: m.name }))} max={4} />
        <p className="text-sm text-fg-muted sm:ms-auto">{follows ? `You follow ${person.name}.` : ''} Groups of people are on the <Link to="/business/teams" className="text-link hover:underline">Teams page</Link>.</p>
      </div>
      <div role="group" aria-label="Profile layout" className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {STYLES.map(([id, label, hint]) => (
          <button key={id} type="button" aria-pressed={style === id} onClick={() => go({ style: id })} className={cn('rounded-card border p-3 text-start', style === id ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-primary')}>
            <span className={cn('block text-sm font-medium', style === id ? 'text-primary-soft-fg' : 'text-fg')}>{label}</span>
            <span className={cn('mt-0.5 block text-xs', style === id ? 'text-primary-soft-fg' : 'text-fg-muted')}>{hint}</span>
          </button>
        ))}
      </div>
      {views[style]}

      <Modal
        open={!!compose}
        onClose={() => setCompose(null)}
        title={`Message ${compose?.name ?? ''}`}
        description="Demo form. No message is sent."
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setCompose(null)}>Cancel</Button>
            <Button icon="send" onClick={() => { if (!message.trim()) return setError('Write a message.'); toast.success('Demo message accepted', `Connect your mail service to deliver it to ${compose!.name}.`); setCompose(null); }}>Send</Button>
          </>
        }
      >
        <Field label="Message" required error={error || undefined}>
          <Textarea rows={4} value={message} onChange={(e) => { setMessage(e.target.value); setError(''); }} />
        </Field>
      </Modal>
    </>
  );
}
