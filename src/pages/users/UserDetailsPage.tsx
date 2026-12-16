import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar, Timeline } from '@/components/data/Display';
import { Alert, Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Select } from '@/components/forms/Input';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { GROUPS, roleById, ROLES, STATUS_TONE, userStore, usePermissions, useUsers, type RoleId } from './data';
import { PermissionMatrix } from './PermissionMatrix';

const SESSIONS = [
  { id: 's1', device: 'Chrome on Windows 11', icon: 'laptop', place: 'Bengaluru, India', ip: '49.207.xx.xx', when: 'Active now', current: true },
  { id: 's2', device: 'CodeScrab app on Android', icon: 'smartphone', place: 'Bengaluru, India', ip: '106.51.xx.xx', when: '2 hours ago' },
  { id: 's3', device: 'Safari on iPad', icon: 'tablet', place: 'Mysuru, India', ip: '117.192.xx.xx', when: '4 days ago' },
];

export default function UserDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const users = useUsers();
  const permissions = usePermissions();
  const user = users.find((u) => u.id === params.get('id')) ?? users[0];

  if (!user)
    return <EmptyState icon="user-x" title="User not found" description="They may have been deleted." actions={<Button onClick={() => navigate('/users/list')}>Back to users</Button>} />;

  const role = roleById(user.role);
  const info: [string, string, React.ReactNode][] = [
    ['mail', 'Email', <a href={`mailto:${user.email}`} className="text-link hover:underline">{user.email}</a>],
    ['phone', 'Mobile', user.phone || '—'],
    ['briefcase', 'Job title', user.title],
    ['building', 'Department', user.department],
    ['map-pin', 'City', user.city || '—'],
    ['calendar', 'Joined', user.joined],
    ['clock', 'Last active', user.lastActive],
  ];

  const toggleSuspend = async () => {
    if (user.status === 'Suspended') {
      userStore.update([user.id], { status: 'Active' });
      return toast.success(`${user.name} reactivated`);
    }
    if (await dialogs.confirm({ title: `Suspend ${user.name}?`, message: 'They are signed out everywhere and cannot sign in until you reactivate them.', confirmLabel: 'Suspend', tone: 'warning' })) {
      userStore.update([user.id], { status: 'Suspended', presence: 'offline' });
      toast.success(`${user.name} suspended`);
    }
  };

  return (
    <>
      <PageHeader
        title={user.name}
        description={`${user.title} · ${user.department}`}
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Users', to: '/users/list' }, { label: user.name }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="key" onClick={() => toast.success('Password reset link sent', user.email)}>
              Reset password
            </Button>
            <Button variant="outline" tone={user.status === 'Suspended' ? 'success' : 'warning'} icon={user.status === 'Suspended' ? 'user-check' : 'ban'} onClick={() => void toggleSuspend()}>
              {user.status === 'Suspended' ? 'Reactivate' : 'Suspend'}
            </Button>
          </>
        }
      />

      {user.status === 'Invited' && (
        <Alert tone="warning" className="mb-6" title="Invitation not accepted yet" actions={<Button size="sm" variant="outline" tone="warning" onClick={() => toast.success('Invitation sent again', user.email)}>Resend</Button>}>
          The link in their email expires 7 days after it was sent.
        </Alert>
      )}

      <div className="grid gap-6 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <div className="grid content-start gap-6">
          <Card>
            <div className="flex flex-col items-center text-center">
              <Avatar name={user.name} size="xl" status={user.presence} />
              <h2 className="mt-3 text-lg font-semibold text-fg">{user.name}</h2>
              <p className="text-sm text-fg-muted">{user.email}</p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <Badge tone={role.tone}>{role.name}</Badge>
                <Badge tone={STATUS_TONE[user.status]} dot>
                  {user.status}
                </Badge>
              </div>
            </div>
            <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm">
              {info.map(([icon, label, value]) => (
                <div key={label} className="flex gap-3">
                  <Icon name={icon} size={17} className="mt-0.5 shrink-0 text-fg-subtle" />
                  <dt className="sr-only">{label}</dt>
                  <dd className="min-w-0 break-words text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <Card title="Access">
            <div className="grid gap-4">
              <label className="grid gap-1.5 text-sm">
                <span className="font-medium text-fg">Role</span>
                <Select
                  value={user.role}
                  disabled={user.id === 'u001'}
                  onChange={(e) => {
                    userStore.update([user.id], { role: e.target.value as RoleId });
                    toast.success('Role changed', `${user.name} is now ${roleById(e.target.value as RoleId).name}.`);
                  }}
                >
                  {ROLES.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Select>
                {user.id === 'u001' && <span className="text-xs text-fg-muted">The workspace owner is always an Administrator.</span>}
              </label>
              <Switch
                checked={user.twoFactor}
                onChange={(on) => {
                  userStore.update([user.id], { twoFactor: on });
                  toast.info(on ? 'Two-factor required' : 'Two-factor requirement removed', on ? `${user.name} sets it up at next sign-in.` : undefined);
                }}
                label="Require two-factor sign-in"
                description="Recommended for every role that can edit."
              />
            </div>
          </Card>
        </div>

        <Card flush className="min-w-0">
          <Tabs
            className="px-4 pt-2"
            panelClassName="p-0"
            tabs={[
              {
                id: 'activity',
                label: 'Activity',
                icon: 'activity',
                content: (
                  <div className="p-5">
                    <Timeline
                      events={[
                        { id: 'a1', title: 'Exported the December orders report', time: 'Today, 10:42 AM', icon: 'download', tone: 'info' },
                        { id: 'a2', title: 'Refunded order #CS-48213 (₹2,499)', time: 'Today, 9:15 AM', icon: 'refund', tone: 'warning' },
                        { id: 'a3', title: 'Signed in from a new device: Safari on iPad', time: 'Friday, 7:02 PM', icon: 'tablet', tone: 'danger', description: 'Mysuru, India' },
                        { id: 'a4', title: 'Updated 14 products in Kitchen and dining', time: 'Thursday, 3:30 PM', icon: 'edit', tone: 'primary' },
                        { id: 'a5', title: `Joined ${user.groups.length ? GROUPS.find((g) => g.id === user.groups[0])?.name : 'the workspace'}`, time: user.joined, icon: 'user-plus', tone: 'success' },
                      ]}
                    />
                  </div>
                ),
              },
              {
                id: 'permissions',
                label: 'Permissions',
                icon: 'shield',
                content: (
                  <>
                    <p className="border-b border-border px-5 py-3 text-sm text-fg-muted">
                      From the <b className="text-fg">{role.name}</b> role. <Link to="/users/roles" className="text-link hover:underline">Edit role permissions</Link>
                    </p>
                    <PermissionMatrix caption={`Effective permissions for ${user.name}`} value={permissions[user.role]} />
                  </>
                ),
              },
              {
                id: 'groups',
                label: 'Groups',
                icon: 'users',
                badge: user.groups.length,
                content: (
                  <ul className="divide-y divide-border">
                    {GROUPS.map((g) => {
                      const on = user.groups.includes(g.id);
                      return (
                        <li key={g.id} className="flex items-center justify-between gap-3 px-5 py-3">
                          <span className="min-w-0">
                            <span className="block font-medium text-fg">{g.name}</span>
                            <span className="block truncate text-xs text-fg-muted">{g.description}</span>
                          </span>
                          <Switch
                            checked={on}
                            aria-label={`Member of ${g.name}`}
                            onChange={(v) => userStore.update([user.id], { groups: v ? [...user.groups, g.id] : user.groups.filter((x) => x !== g.id) })}
                          />
                        </li>
                      );
                    })}
                  </ul>
                ),
              },
              {
                id: 'sessions',
                label: 'Sessions',
                icon: 'monitor',
                content: (
                  <ul className="divide-y divide-border">
                    {user.status === 'Active' ? (
                      SESSIONS.map((s) => (
                        <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-muted text-fg-muted">
                            <Icon name={s.icon} size={20} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium text-fg">{s.device}</span>
                            <span className="block text-xs text-fg-muted">
                              {s.place} · {s.ip} · {s.when}
                            </span>
                          </span>
                          {s.current ? <Badge tone="success">Current</Badge> : <Button size="sm" variant="ghost" tone="danger" onClick={() => toast.success('Session signed out', s.device)}>Sign out</Button>}
                        </li>
                      ))
                    ) : (
                      <li className="p-5">
                        <EmptyState compact icon="monitor" title="No active sessions" description={user.status === 'Invited' ? 'They have not signed in yet.' : 'Suspended users are signed out everywhere.'} />
                      </li>
                    )}
                  </ul>
                ),
              },
            ]}
          />
        </Card>
      </div>
    </>
  );
}
