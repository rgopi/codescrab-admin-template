import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Radio, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Select } from '@/components/forms/Input';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { AccountShell, ME, Section } from './AccountShell';

const LANGUAGES = [
  ['en-IN', 'English (India)'],
  ['hi-IN', 'हिन्दी (Hindi)'],
  ['ta-IN', 'தமிழ் (Tamil)'],
  ['te-IN', 'తెలుగు (Telugu)'],
  ['kn-IN', 'ಕನ್ನಡ (Kannada)'],
  ['bn-IN', 'বাংলা (Bengali)'],
  ['mr-IN', 'मराठी (Marathi)'],
  ['ar', 'العربية (Arabic, right to left)'],
];
const ZONES = ['Asia/Kolkata', 'Asia/Dubai', 'Asia/Singapore', 'Europe/London', 'America/New_York'];
const DATE_FORMATS = ['dd/MM/yyyy', 'd MMM yyyy', 'yyyy-MM-dd', 'MM/dd/yyyy'];

export default function AccountSettingsPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const [s, setS] = useState({ language: ME.language, timezone: ME.timezone, dateFormat: 'dd/MM/yyyy', time: '12', week: 'mon', currency: 'INR', numbers: 'indian', autoTz: true, shortcuts: true, density: 'comfortable' });
  const [saved, setSaved] = useState(s);
  const dirty = JSON.stringify(s) !== JSON.stringify(saved);
  const set = <K extends keyof typeof s>(k: K, v: (typeof s)[K]) => setS((x) => ({ ...x, [k]: v }));
  const sample = new Intl.NumberFormat(s.numbers === 'indian' ? 'en-IN' : 'en-US', { style: 'currency', currency: s.currency, maximumFractionDigits: 0 }).format(1234567);

  const footer = (
    <>
      <Button variant="ghost" tone="secondary" disabled={!dirty} onClick={() => setS(saved)}>
        Discard
      </Button>
      <Button
        disabled={!dirty}
        onClick={() => {
          setSaved(s);
          toast.success('Settings saved');
        }}
      >
        Save changes
      </Button>
    </>
  );

  return (
    <AccountShell title="Account settings" description="Language, region and how the app behaves for you.">
      <Section title="Language and region" description="Used for menus, dates and numbers in emails and exports." footer={footer}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Language">
            <Select value={s.language} onChange={(e) => set('language', e.target.value)}>
              {LANGUAGES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Time zone" hint={s.autoTz ? 'Set from your browser.' : undefined}>
            <Select value={s.timezone} onChange={(e) => set('timezone', e.target.value)} disabled={s.autoTz}>
              {ZONES.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Switch checked={s.autoTz} onChange={(v) => set('autoTz', v)} label="Set time zone automatically" />
          </div>
          <Field label="Date format">
            <Select value={s.dateFormat} onChange={(e) => set('dateFormat', e.target.value)}>
              {DATE_FORMATS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </Select>
          </Field>
          <Field label="Week starts on">
            <Select value={s.week} onChange={(e) => set('week', e.target.value)}>
              <option value="mon">Monday</option>
              <option value="sun">Sunday</option>
            </Select>
          </Field>
          <Field label="Currency">
            <Select value={s.currency} onChange={(e) => set('currency', e.target.value)}>
              <option value="INR">Indian rupee (₹)</option>
              <option value="USD">US dollar ($)</option>
              <option value="AED">UAE dirham (AED)</option>
              <option value="EUR">Euro (€)</option>
            </Select>
          </Field>
          <Field label="Number grouping" hint={`Example: ${sample}`}>
            <Select value={s.numbers} onChange={(e) => set('numbers', e.target.value)}>
              <option value="indian">Lakh and crore (12,34,567)</option>
              <option value="international">Thousands (1,234,567)</option>
            </Select>
          </Field>
          <fieldset className="sm:col-span-2">
            <legend className="mb-2 text-sm font-medium text-fg">Clock</legend>
            <div className="flex gap-6">
              <Radio name="clock" label="12-hour (2:30 PM)" checked={s.time === '12'} onChange={() => set('time', '12')} />
              <Radio name="clock" label="24-hour (14:30)" checked={s.time === '24'} onChange={() => set('time', '24')} />
            </div>
          </fieldset>
        </div>
      </Section>

      <Section title="Preferences" footer={footer}>
        <div className="grid gap-4">
          <Switch checked={s.shortcuts} onChange={(v) => set('shortcuts', v)} label="Keyboard shortcuts" description="Ctrl K opens search, G then D goes to the dashboard." />
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-fg">Table density</legend>
            <div className="flex flex-wrap gap-6">
              {['compact', 'comfortable', 'spacious'].map((d) => (
                <Radio key={d} name="density" label={d[0]!.toUpperCase() + d.slice(1)} checked={s.density === d} onChange={() => set('density', d)} />
              ))}
            </div>
          </fieldset>
        </div>
      </Section>

      <Section title="Export your data" description="A ZIP with your profile, activity and files, ready in about 10 minutes.">
        <Button variant="outline" tone="secondary" icon="download" onClick={() => toast.success('Export started', `We will email ${ME.email} when it is ready.`)}>
          Request data export
        </Button>
      </Section>

      <section className="rounded-card border border-danger/40 bg-surface shadow-card">
        <div className="p-5">
          <h2 className="font-semibold text-danger-soft-fg">Danger zone</h2>
          <Alert tone="danger" variant="outline" className="mt-4">
            Deleting your account removes your profile and signs you out everywhere. Orders, invoices and tickets you created stay with the workspace, as GST rules need them for 8 years.
          </Alert>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="outline"
              tone="warning"
              icon="power"
              onClick={async () => {
                if (await dialogs.confirm({ title: 'Deactivate your account?', message: 'You can come back any time by signing in again.', confirmLabel: 'Deactivate', tone: 'warning' })) toast.info('Account deactivated', 'Demo only: nothing changed.');
              }}
            >
              Deactivate account
            </Button>
            <Button
              tone="danger"
              icon="trash"
              onClick={async () => {
                if (await dialogs.confirm({ title: 'Delete your account?', message: 'This cannot be undone. Type your username to confirm.', confirmLabel: 'Delete my account', requireText: ME.username })) toast.error('Account deleted', 'Demo only: nothing changed.');
              }}
            >
              Delete account
            </Button>
          </div>
        </div>
      </section>
    </AccountShell>
  );
}
