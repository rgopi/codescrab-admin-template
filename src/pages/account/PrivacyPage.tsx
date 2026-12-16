import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Radio, Switch } from '@/components/forms/Choice';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { AccountShell, Section } from './AccountShell';

const VISIBILITY = [
  ['everyone', 'Everyone in the workspace', 'Your name, photo, title and team are visible to all 28 members.'],
  ['team', 'Only my groups', 'People outside Leadership see your name only.'],
  ['private', 'Only administrators', 'Others see your name in comments and assignments, nothing else.'],
] as const;

export default function PrivacyPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const [visibility, setVisibility] = useState('everyone');
  const [show, setShow] = useState({ email: true, phone: false, birthday: true, status: true, readReceipts: true });
  const [cookies, setCookies] = useState({ analytics: false, personalisation: false });
  const [blocked, setBlocked] = useState(['Rahul (vendor)', 'Unknown, +91 9876XXXXXX']);

  return (
    <AccountShell title="Privacy" description="Control what others can see and how your data is used.">
      <Section title="Profile visibility">
        <fieldset className="grid gap-3">
          <legend className="sr-only">Who can see your profile</legend>
          {VISIBILITY.map(([v, label, hint]) => (
            <Radio key={v} name="visibility" checked={visibility === v} onChange={() => setVisibility(v)} label={label} description={hint} />
          ))}
        </fieldset>
      </Section>

      <Section title="What others see">
        <div className="grid gap-4">
          <Switch checked={show.email} onChange={(v) => setShow((s) => ({ ...s, email: v }))} label="Email address" />
          <Switch checked={show.phone} onChange={(v) => setShow((s) => ({ ...s, phone: v }))} label="Mobile number" />
          <Switch checked={show.birthday} onChange={(v) => setShow((s) => ({ ...s, birthday: v }))} label="Birthday (day and month)" />
          <Switch checked={show.status} onChange={(v) => setShow((s) => ({ ...s, status: v }))} label="Online status" description="When off, you also can't see when others are online." />
          <Switch checked={show.readReceipts} onChange={(v) => setShow((s) => ({ ...s, readReceipts: v }))} label="Read receipts in chat" />
        </div>
      </Section>

      <Section title="Cookies and analytics" description="Essential cookies keep you signed in and can't be turned off. We never sell your data.">
        <div className="grid gap-4">
          <Switch checked disabled onChange={() => undefined} label="Essential" description="Sign-in, security and your theme choice." />
          <Switch checked={cookies.analytics} onChange={(v) => setCookies((c) => ({ ...c, analytics: v }))} label="Product analytics" description="Anonymous usage that helps us improve features." />
          <Switch checked={cookies.personalisation} onChange={(v) => setCookies((c) => ({ ...c, personalisation: v }))} label="Personalised tips" description="Suggestions based on the pages you use most." />
        </div>
      </Section>

      <Section title="Blocked people" description="They can't message you or mention you.">
        {blocked.length ? (
          <ul className="divide-y divide-border">
            {blocked.map((b) => (
              <li key={b} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                <Avatar name={b} size="sm" />
                <span className="flex-1 text-sm text-fg">{b}</span>
                <Button
                  size="sm"
                  variant="ghost"
                  tone="secondary"
                  onClick={() => {
                    setBlocked((l) => l.filter((x) => x !== b));
                    toast.info('Unblocked', b);
                  }}
                >
                  Unblock
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-fg-muted">You haven't blocked anyone.</p>
        )}
      </Section>

      <Section title="Your data" description="Under India's Digital Personal Data Protection Act, you can ask for a copy of your data or for it to be erased.">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" tone="secondary" icon="download" onClick={() => toast.success('Request received', 'Your copy will be emailed within 7 days.')}>
            Get a copy of my data
          </Button>
          <Button
            variant="outline"
            tone="danger"
            icon="trash"
            onClick={async () => {
              if (await dialogs.confirm({ title: 'Ask to erase your personal data?', message: 'The workspace owner reviews the request. Records needed for tax law stay for the required period.', confirmLabel: 'Send request' })) toast.success('Erasure request sent');
            }}
          >
            Request erasure
          </Button>
        </div>
      </Section>
    </AccountShell>
  );
}
