import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar, AvatarGroup, Timeline } from '@/components/data/Display';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { AccountShell, ME } from './AccountShell';

const SKILLS = ['Operations', 'Supply chain', 'GST compliance', 'Team leadership', 'Vendor management', 'Customer experience', 'SQL', 'Excel'];

const PROJECTS = [
  { name: 'Diwali sale readiness', progress: 100, team: ['Rohan Mehta', 'Karan Patel', 'Sana Ali'], status: 'Done', tone: 'success' as const },
  { name: 'New warehouse, Hosur', progress: 64, team: ['Nikhil Jain', 'Deepak Yadav'], status: 'On track', tone: 'primary' as const },
  { name: 'WhatsApp support launch', progress: 38, team: ['Sana Ali', 'Divya Krishnan', 'Kavya Reddy', 'Ajay Pandey'], status: 'At risk', tone: 'warning' as const },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  return (
    <AccountShell
      title="My profile"
      description="How you appear to your team."
      actions={
        <Button icon="edit" onClick={() => navigate('/account/profile/edit')}>
          Edit profile
        </Button>
      }
    >
      <Card flush>
        <div className="h-28 rounded-t-card bg-gradient-to-r from-primary via-info to-success opacity-90 sm:h-36" />
        <div className="flex flex-wrap items-end gap-4 px-5 pb-5">
          <Avatar name={ME.name} size="xl" status="online" className="-mt-10 rounded-full ring-4 ring-surface" />
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-xl font-bold text-fg">
              {ME.name}
              <Icon name="verified-badge" size={20} className="text-primary" label="Verified" />
            </h2>
            <p className="text-sm text-fg-muted">
              {ME.title} at {ME.company}
            </p>
          </div>
          <div className="flex gap-6 text-center">
            {[
              ['248', 'Tasks done'],
              ['12', 'Projects'],
              ['4.9', 'Team rating'],
            ].map(([v, l]) => (
              <div key={l}>
                <p className="text-lg font-bold text-fg">{v}</p>
                <p className="text-xs text-fg-muted">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Card title="About">
            <p className="text-sm text-fg-muted">{ME.bio}</p>
            <ul className="mt-4 grid gap-2.5 text-sm">
              {[
                ['mail', ME.email],
                ['phone', ME.phone],
                ['map-pin', ME.city],
                ['globe', ME.website.replace('https://', '')],
                ['calendar', `Joined ${ME.joined}`],
              ].map(([icon, text]) => (
                <li key={icon} className="flex items-center gap-2.5 text-fg">
                  <Icon name={icon!} size={16} className="shrink-0 text-fg-subtle" />
                  <span className="truncate">{text}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Skills">
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((s) => (
                <Badge key={s} tone="secondary">
                  {s}
                </Badge>
              ))}
            </div>
          </Card>
          <Card title="Profile completeness">
            <Progress value={85} showValue label="Profile completeness" tone="success" />
            <p className="mt-3 text-sm text-fg-muted">Add a backup phone number to reach 100%.</p>
          </Card>
        </div>

        <Card flush className="min-w-0">
          <Tabs
            className="px-4 pt-2"
            tabs={[
              {
                id: 'activity',
                label: 'Activity',
                content: (
                  <div className="p-5">
                    <Timeline
                      events={[
                        { id: '1', title: 'Approved the Hosur warehouse lease', time: 'Today, 11:20 AM', icon: 'file-check', tone: 'success', description: 'Lease for 42,000 sq ft, 5 years. Shared with Finance.' },
                        { id: '2', title: 'Commented on "Delivery partner SLA review"', time: 'Yesterday, 6:05 PM', icon: 'comment', tone: 'info', description: 'Can we add a penalty for missed same-day slots in Bengaluru?' },
                        { id: '3', title: 'Closed 18 support escalations', time: 'Monday', icon: 'check-circle', tone: 'primary' },
                        { id: '4', title: 'Completed the Diwali sale readiness project', time: '2 November', icon: 'trophy', tone: 'warning' },
                      ]}
                    />
                  </div>
                ),
              },
              {
                id: 'projects',
                label: 'Projects',
                badge: PROJECTS.length,
                content: (
                  <ul className="divide-y divide-border">
                    {PROJECTS.map((p) => (
                      <li key={p.name} className="grid gap-3 p-5 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-center">
                        <div>
                          <p className="font-medium text-fg">{p.name}</p>
                          <Badge tone={p.tone} size="sm" className="mt-1">
                            {p.status}
                          </Badge>
                        </div>
                        <Progress value={p.progress} showValue size="sm" tone={p.tone} label={`${p.name} progress`} />
                        <AvatarGroup people={p.team.map((name) => ({ name }))} size="xs" max={3} />
                      </li>
                    ))}
                  </ul>
                ),
              },
              {
                id: 'team',
                label: 'Team',
                content: (
                  <ul className="grid gap-3 p-5 sm:grid-cols-2">
                    {['Rohan Mehta', 'Vikram Singh', 'Neha Gupta', 'Lakshmi Menon', 'Sana Ali', 'Karan Patel'].map((n) => (
                      <li key={n} className="flex items-center gap-3 rounded-control border border-border p-3">
                        <Avatar name={n} size="sm" />
                        <span className="text-sm font-medium text-fg">{n}</span>
                      </li>
                    ))}
                  </ul>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </AccountShell>
  );
}
