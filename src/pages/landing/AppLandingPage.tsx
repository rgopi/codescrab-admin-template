import { useState } from 'react';
import { buttonClass } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { FeatureGrid, LandingFrame, LandingSection } from './kit';

const SCREENS = [
  { id: 'today', label: 'Today', icon: 'sun', title: 'Start with today', text: 'Three habits, one glance. Tick them off with your thumb.', rows: [['Morning walk', true], ['Drink water', true], ['Read ten pages', false], ['Sleep by 11', false]] },
  { id: 'week', label: 'Week', icon: 'calendar', title: 'See the whole week', text: 'Gaps are normal. The week view shows the pattern, not the pressure.', bars: [60, 80, 40, 100, 70, 90, 50] },
  { id: 'notes', label: 'Notes', icon: 'sticky-note', title: 'Leave a line for later', text: 'A short note explains why a day went well or did not.', notes: ['Walked with a friend, easier than alone.', 'Late meeting, skipped reading.', 'Slept well after a quiet evening.'] },
] as const;

function Phone({ screen }: { screen: (typeof SCREENS)[number] }) {
  return (
    <div aria-hidden="true" className="mx-auto w-64 rounded-[2.5rem] border-8 border-fg bg-page p-4 shadow-popover">
      <div className="mx-auto mb-5 h-1.5 w-16 rounded-full bg-border-strong" />
      <div className="flex h-96 flex-col">
        <p className="text-sm text-fg-muted">Wednesday</p>
        <p className="text-xl font-bold text-fg">{screen.label}</p>
        <div className="mt-4 flex-1">
          {'rows' in screen && <ul className="space-y-2.5">{screen.rows.map(([t, on]) => <li key={t} className="flex items-center gap-3 rounded-card border border-border bg-surface p-3 text-sm text-fg"><span className={cn('grid size-6 place-items-center rounded-full border', on ? 'border-primary bg-primary text-on-primary' : 'border-border-strong')}>{on && <Icon name="check" size={14} />}</span>{t}</li>)}</ul>}
          {'bars' in screen && <div className="flex h-56 items-end gap-2">{screen.bars.map((b, i) => <div key={i} className="flex h-full flex-1 flex-col justify-end gap-1 text-center text-xs text-fg-muted"><div className="rounded-md bg-primary" style={{ height: `${b * 0.85}%` }} />{'MTWTFSS'[i]}</div>)}</div>}
          {'notes' in screen && <ul className="space-y-2.5">{screen.notes.map((n) => <li key={n} className="rounded-card bg-primary-soft p-3 text-sm text-primary-soft-fg">{n}</li>)}</ul>}
        </div>
        <div className="flex justify-around border-t border-border pt-3 text-fg-subtle">{SCREENS.map((s) => <Icon key={s.id} name={s.icon} size={20} className={cn(s.id === screen.id && 'text-primary')} />)}</div>
      </div>
    </div>
  );
}

export default function AppLandingPage() {
  const toast = useToast();
  const [at, setAt] = useState(0);
  const screen = SCREENS[at]!;
  const download = (store: string) => toast.info('Demo button', `Link this to your listing in the ${store}.`);
  const stores = (
    <div className="flex flex-wrap gap-3">
      {[['iPhone store', 'smartphone'], ['Android store', 'tablet']].map(([s, icon]) => (
        <button key={s} type="button" onClick={() => download(s!)} className="flex items-center gap-3 rounded-control bg-fg px-5 py-2.5 text-start text-surface hover:opacity-90"><Icon name={icon!} size={24} /><span><span className="block text-xs">Get it for</span><span className="block font-semibold">{s!.split(' ')[0]}</span></span></button>
      ))}
    </div>
  );
  return (
    <LandingFrame
      brand={{ name: 'Little Wins', icon: 'trophy' }}
      links={[{ id: 'screens', label: 'Screens', href: '#screens' }, { id: 'why', label: 'Why it works', href: '#why' }, { id: 'get', label: 'Get the app', href: '#get' }]}
      actions={<a href="#get" className={buttonClass({ size: 'sm' })}>Get the app</a>}
      footer={[{ title: 'App', links: [['Screens', '#screens'], ['Why it works', '#why'], ['Get the app', '#get']] }, { title: 'Help', links: [['Questions', '/pages/faq'], ['Contact', '/landing/contact']] }, { title: 'Legal', links: [['License', '/legal/license']] }]}
    >
      <section className="overflow-hidden bg-primary-soft px-6 pt-16">
        <div className="mx-auto grid max-w-6xl items-end gap-12 md:grid-cols-2">
          <div className="self-center pb-16">
            <h1 className="text-4xl font-bold tracking-tight text-balance text-fg sm:text-6xl">Small habits, kept most days</h1>
            <p className="mt-5 max-w-md text-lg text-fg">Little Wins is a sample habit app. It counts the days you showed up and stays quiet about the rest.</p>
            <div className="mt-8">{stores}</div>
          </div>
          <div className="-mb-24"><Phone screen={SCREENS[0]} /></div>
        </div>
      </section>
      <LandingSection id="screens">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <Phone screen={screen} />
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Three screens, that is all</h2>
            <ul className="mt-6 space-y-2">
              {SCREENS.map((s, i) => (
                <li key={s.id}>
                  <button type="button" aria-pressed={i === at} onClick={() => setAt(i)} className={cn('flex w-full gap-4 rounded-card border p-4 text-start', i === at ? 'border-primary bg-primary-soft' : 'border-transparent hover:bg-surface-muted')}>
                    <Icon name={s.icon} size={22} className={cn('mt-0.5 shrink-0', i === at ? 'text-primary-soft-fg' : 'text-fg-subtle')} />
                    <span><span className="block font-semibold text-fg">{s.title}</span><span className={i === at ? 'text-primary-soft-fg' : 'text-fg-muted'}>{s.text}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </LandingSection>
      <LandingSection id="why" tone="muted" title="Why it works">
        <FeatureGrid items={[{ icon: 'target', title: 'Three habits at most', text: 'A short list is a list you finish.' }, { icon: 'moon', title: 'One reminder a day', text: 'You choose the time. There are no streak warnings.' }, { icon: 'wifi', title: 'Works without a network', text: 'Your days are saved on the phone first.' }]} />
      </LandingSection>
      <LandingSection id="get" center title="Start with one habit" intro="Free sample app for phones and tablets."><div className="flex justify-center">{stores}</div></LandingSection>
    </LandingFrame>
  );
}
