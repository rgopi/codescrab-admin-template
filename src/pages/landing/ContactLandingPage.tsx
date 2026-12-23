import { useState } from 'react';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { FloatingInput, FloatingSelect, FloatingTextarea } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Icon } from '@/icons/Icon';
import { LandingFrame, LandingSection } from './kit';

export default function ContactLandingPage() {
  const [sent, setSent] = useState<string | null>(null);
  const [agree, setAgree] = useState(false);
  const [agreeError, setAgreeError] = useState(false);
  const form = useForm(
    { name: '', email: '', team: '', message: '' },
    { name: [rules.required('Enter your name.')], email: [rules.required('Enter your work email.'), rules.email()], team: [rules.required('Choose a team size.')], message: [rules.required('Tell us what you need.'), rules.minLength(10)] },
  );
  const submit = form.handleSubmit(async (v) => {
    if (!agree) return setAgreeError(true);
    await new Promise((r) => setTimeout(r, 700));
    setSent(v.name.trim().split(' ')[0]!);
    form.reset();
    setAgree(false);
  });
  return (
    <LandingFrame
      brand={{ name: 'Clearpath', icon: 'compass' }}
      links={[{ id: 'offer', label: 'What you get', href: '#offer' }, { id: 'form', label: 'Book a call', href: '#form' }]}
      actions={<a href="#form" className={buttonClass({ size: 'sm' })}>Book a call</a>}
      footer={[{ title: 'Clearpath', links: [['What you get', '#offer'], ['Book a call', '#form']] }, { title: 'Contact', links: [['hello@yourdomain.com', 'mailto:hello@yourdomain.com']] }, { title: 'More', links: [['Pricing', '/pages/pricing'], ['Questions', '/pages/faq']] }]}
    >
      <LandingSection tone="muted" className="py-12 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)]">
          <div id="offer" className="scroll-mt-24">
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">Fix your delivery delays in 30 days</h1>
            <p className="mt-5 max-w-xl text-lg text-fg-muted">Book a free 20-minute call. We look at one week of your orders and show you where the time goes.</p>
            <ul className="mt-8 space-y-5">
              {[['clock', 'A map of your delays', 'See which step holds up the most orders.'], ['clipboard-check', 'Three changes, in order', 'Start with the one that saves the most time.'], ['chart-line', 'A number to follow', 'One weekly figure tells you if it is working.']].map(([icon, t, d]) => (
                <li key={t} className="flex gap-4"><span className="grid size-11 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name={icon!} size={22} /></span><span><span className="block font-semibold">{t}</span><span className="text-fg-muted">{d}</span></span></li>
              ))}
            </ul>
            <dl className="mt-10 grid gap-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
              <div><dt className="text-fg-muted">Phone</dt><dd className="font-medium">+91 9876XXXXXX</dd></div>
              <div><dt className="text-fg-muted">Hours</dt><dd className="font-medium">Monday to Friday, 9 am to 6 pm</dd></div>
            </dl>
          </div>
          <div id="form" className="scroll-mt-24 self-start rounded-card border border-border bg-surface p-6 shadow-popover sm:p-8">
            {sent ? (
              <div role="status" className="py-10 text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-success-soft-fg"><Icon name="check" size={28} /></span>
                <h2 className="mt-4 text-xl font-semibold">Thank you, {sent}</h2>
                <p className="mt-2 text-fg-muted">This is a demo form, so nothing was sent. Connect it to your own service to receive requests.</p>
                <Button variant="outline" tone="secondary" className="mt-6" onClick={() => setSent(null)}>Fill in the form again</Button>
              </div>
            ) : (
              <form noValidate onSubmit={(e) => { setAgreeError(!agree); void submit(e); }} className="grid gap-4">
                <h2 className="text-xl font-semibold">Book your call</h2>
                <Field required error={form.error('name')}><FloatingInput label="Name" autoComplete="name" {...form.bind('name')} /></Field>
                <Field required error={form.error('email')}><FloatingInput label="Work email" type="email" autoComplete="email" {...form.bind('email')} /></Field>
                <Field required error={form.error('team')}><FloatingSelect label="Team size" options={['1 to 10', '11 to 50', '51 to 200', 'More than 200'].map((t) => ({ value: t, label: t }))} {...form.bind('team')} /></Field>
                <Field required error={form.error('message')}><FloatingTextarea label="What slows you down?" rows={4} {...form.bind('message')} /></Field>
                <div>
                  <Checkbox label="You may contact me about this request" checked={agree} onChange={(e) => { setAgree(e.target.checked); setAgreeError(false); }} />
                  {agreeError && <p role="alert" className="mt-1 text-sm text-danger-soft-fg">Tick the box to continue.</p>}
                </div>
                <Button type="submit" size="lg" block loading={form.submitting}>Request a call</Button>
                <p className="text-center text-xs text-fg-muted">Demo form. No data leaves your browser.</p>
              </form>
            )}
          </div>
        </div>
      </LandingSection>
    </LandingFrame>
  );
}
