import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { rules, useForm, type Schema } from '@/components/forms/validation';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { GROUPS, roleById, ROLES, STATUS_TONE, userStore, useUsers, type RoleId, type User } from './data';

type Invite = { name: string; email: string; role: string; group: string; message: string };
const inviteSchema: Schema<Invite> = {
  name: [rules.required('Enter their name.')],
  email: [rules.required('Enter their work email.'), rules.email()],
  role: [rules.required('Choose a role.')],
};

function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const users = useUsers();
  const form = useForm<Invite>({ name: '', email: '', role: 'viewer', group: '', message: '' }, {
    ...inviteSchema,
    email: [...inviteSchema.email!, rules.custom<string>((v) => !users.some((u) => u.email === v.toLowerCase()), 'Someone with this email is already in the workspace.')],
  });
  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 700));
    userStore.add({
      name: v.name,
      email: v.email.toLowerCase(),
      phone: '',
      title: 'Invited member',
      department: GROUPS.find((g) => g.id === v.group)?.name.split(',')[0] ?? 'Unassigned',
      role: v.role as RoleId,
      groups: v.group ? [v.group] : [],
      status: 'Invited',
      city: '',
      joined: 'Today',
      lastActive: 'Never',
      twoFactor: false,
      presence: 'offline',
    });
    toast.success('Invitation sent', `${v.name} will get an email at ${v.email}.`);
    form.reset();
    onClose();
  });
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Invite a team member"
      description="They get an email with a link to join. The link works for 7 days."
      footer={
        <>
          <Button variant="ghost" tone="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="invite-form" icon="send" loading={form.submitting} loadingText="Sending">
            Send invitation
          </Button>
        </>
      }
    >
      <form id="invite-form" noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" required error={form.error('name')}>
          <Input {...form.bind('name')} autoFocus />
        </Field>
        <Field label="Work email" required error={form.error('email')}>
          <Input {...form.bind('email')} type="email" icon="mail" />
        </Field>
        <Field label="Role" required error={form.error('role')} hint={roleById(form.values.role as RoleId)?.description}>
          <Select {...form.bind('role')}>
            {ROLES.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Group" optional>
          <Select {...form.bind('group')}>
            <option value="">No group</option>
            {GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Personal note" optional className="sm:col-span-2">
          <Textarea {...form.bind('message')} rows={3} placeholder="Welcome to the team!" />
        </Field>
      </form>
    </Modal>
  );
}

export default function UserListPage() {
  const users = useUsers();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const [inviting, setInviting] = useState(false);

  const counts = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === 'Active').length,
      invited: users.filter((u) => u.status === 'Invited').length,
      no2fa: users.filter((u) => u.status === 'Active' && !u.twoFactor).length,
    }),
    [users],
  );

  const suspend = async (list: User[], clear?: () => void) => {
    const names = list.length === 1 ? list[0]!.name : `${list.length} users`;
    const ok = await dialogs.confirm({ title: `Suspend ${names}?`, message: 'They are signed out at once and cannot sign in until you reactivate them. Their data stays.', confirmLabel: 'Suspend', tone: 'warning' });
    if (!ok) return;
    userStore.update(list.map((u) => u.id), { status: 'Suspended', presence: 'offline' });
    clear?.();
    toast.success(`${names} suspended`);
  };
  const remove = async (list: User[], clear?: () => void) => {
    const names = list.length === 1 ? list[0]!.name : `${list.length} users`;
    const ok = await dialogs.confirm({ title: `Delete ${names}?`, message: 'This removes their access and reassigns their open tickets and orders to you. It cannot be undone.', confirmLabel: 'Delete', requireText: list.length > 1 ? 'DELETE' : undefined });
    if (!ok) return;
    userStore.remove(list.map((u) => u.id));
    clear?.();
    toast.success(`${names} deleted`);
  };

  const columns: DataColumn<User>[] = [
    {
      key: 'name',
      header: 'User',
      accessor: (u) => u.name,
      sortable: true,
      cell: (u) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={u.name} size="sm" status={u.presence} />
          <div className="min-w-0">
            <Link to={`/users/details?id=${u.id}`} onClick={(e) => e.stopPropagation()} className="block truncate font-medium text-fg hover:text-link">
              {u.name}
            </Link>
            <p className="truncate text-xs text-fg-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: 'title', header: 'Job title', accessor: (u) => u.title, sortable: true, hideable: true },
    { key: 'department', header: 'Department', accessor: (u) => u.department, sortable: true, filter: 'select', options: [...new Set(users.map((u) => u.department))].sort(), hideable: true },
    {
      key: 'role',
      header: 'Role',
      accessor: (u) => roleById(u.role).name,
      sortable: true,
      filter: 'select',
      options: ROLES.map((r) => r.name),
      cell: (u) => <Badge tone={roleById(u.role).tone}>{roleById(u.role).name}</Badge>,
    },
    { key: 'status', header: 'Status', accessor: (u) => u.status, sortable: true, filter: 'select', options: ['Active', 'Invited', 'Suspended'], cell: (u) => <Badge tone={STATUS_TONE[u.status]} dot>{u.status}</Badge> },
    {
      key: 'twoFactor',
      header: '2FA',
      accessor: (u) => (u.twoFactor ? 'On' : 'Off'),
      align: 'center',
      hideable: true,
      cell: (u) => (u.twoFactor ? <Icon name="shield-check" size={18} className="text-success" label="Two-factor on" /> : <Icon name="shield" size={18} className="text-fg-subtle" label="Two-factor off" />),
    },
    { key: 'lastActive', header: 'Last active', accessor: (u) => u.lastActive, hideable: true },
    { key: 'city', header: 'City', accessor: (u) => u.city, hideable: true, defaultHidden: true },
    { key: 'joined', header: 'Joined', accessor: (u) => u.joined, hideable: true, defaultHidden: true },
    {
      key: 'actions',
      header: 'Actions',
      align: 'end',
      exportable: false,
      cell: (u) => (
        // Stop clicks (also from the portalled menu) from opening the row.
        <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex">
        <Dropdown
          placement="bottom-end"
          items={[
            { id: 'view', label: 'View details', icon: 'user', onSelect: () => navigate(`/users/details?id=${u.id}`) },
            { id: 'reset', label: 'Send password reset', icon: 'key', onSelect: () => toast.success('Reset link sent', u.email) },
            ...(u.status === 'Invited' ? [{ id: 'resend', label: 'Resend invitation', icon: 'send', onSelect: () => toast.success('Invitation sent again', u.email) }] : []),
            u.status === 'Suspended'
              ? { id: 'activate', label: 'Reactivate', icon: 'user-check', onSelect: () => (userStore.update([u.id], { status: 'Active' }), toast.success(`${u.name} reactivated`)) }
              : { id: 'suspend', label: 'Suspend', icon: 'ban', onSelect: () => void suspend([u]) },
            { type: 'divider', id: 'd' },
            { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: () => void remove([u]) },
          ]}
          trigger={(p) => (
            <button type="button" {...p} aria-label={`Actions for ${u.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
              <Icon name="dots-vertical" size={16} />
            </button>
          )}
        />
        </span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="User management"
        description="Invite people, set their role, and suspend or remove access."
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="role" onClick={() => navigate('/users/roles')}>
              Roles
            </Button>
            <Button icon="user-plus" onClick={() => setInviting(true)}>
              Invite user
            </Button>
          </>
        }
      />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={String(counts.total)} icon="users" />
        <StatCard label="Active" value={String(counts.active)} icon="user-check" tone="success" />
        <StatCard label="Pending invitations" value={String(counts.invited)} icon="mail" tone="warning" />
        <StatCard label="Active without 2FA" value={String(counts.no2fa)} icon="shield" tone="danger" />
      </div>
      <DataTable
        title="Team members"
        data={users}
        columns={columns}
        rowKey={(u) => u.id}
        selectable
        searchable
        defaultPageSize={10}
        exportFileName="users"
        onRowClick={(u) => navigate(`/users/details?id=${u.id}`)}
        bulkActions={(rows, clear) => (
          <>
            <Button size="sm" variant="outline" tone="secondary" icon="mail" onClick={() => toast.success('Message queued', `${rows.length} recipients`)}>
              Email
            </Button>
            <Button size="sm" variant="outline" tone="warning" icon="ban" onClick={() => void suspend(rows, clear)}>
              Suspend
            </Button>
            <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => void remove(rows, clear)}>
              Delete
            </Button>
          </>
        )}
      />
      <InviteModal open={inviting} onClose={() => setInviting(false)} />
    </>
  );
}
