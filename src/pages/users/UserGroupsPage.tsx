import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar, AvatarGroup } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { softStatic } from '@/utilities/tones';
import { GROUPS, roleById, userStore, useUsers, type Group } from './data';

export default function UserGroupsPage() {
  const users = useUsers();
  const toast = useToast();
  const dialogs = useDialogs();
  const [groups, setGroups] = useState<Group[]>(GROUPS);
  const [selected, setSelected] = useState(GROUPS[1]!.id);
  const [query, setQuery] = useState('');
  const group = groups.find((g) => g.id === selected);
  const members = users.filter((u) => u.groups.includes(selected));
  const candidates = users.filter((u) => !u.groups.includes(selected) && u.name.toLowerCase().includes(query.toLowerCase())).slice(0, 5);

  const create = async () => {
    const name = await dialogs.prompt({
      title: 'Create a group',
      message: 'Groups make it easy to assign work and send messages to many people at once.',
      label: 'Group name',
      placeholder: 'e.g. Sales, South',
      confirmLabel: 'Create group',
      validate: (v) => (v.trim().length < 3 ? 'Use at least 3 characters.' : groups.some((g) => g.name.toLowerCase() === v.trim().toLowerCase()) ? 'A group with this name already exists.' : undefined),
    });
    if (!name) return;
    const id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    setGroups((g) => [...g, { id, name: name.trim(), description: 'New group', icon: 'users', tone: 'primary' }]);
    setSelected(id);
    toast.success('Group created', name);
  };

  return (
    <>
      <PageHeader
        title="User groups"
        description="Organise people by team, region or shift."
        actions={
          <Button icon="users-plus" onClick={() => void create()}>
            New group
          </Button>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid content-start gap-4 sm:grid-cols-2 2xl:grid-cols-3">
          {groups.map((g) => {
            const list = users.filter((u) => u.groups.includes(g.id));
            const active = g.id === selected;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelected(g.id)}
                aria-pressed={active}
                className={cn('flex flex-col rounded-card border bg-surface p-5 text-start shadow-card transition', active ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-border-strong')}
              >
                <span className="flex items-start justify-between gap-3">
                  <span className={cn('grid size-11 place-items-center rounded-xl', softStatic[g.tone])}>
                    <Icon name={g.icon} size={22} />
                  </span>
                  <Badge tone="secondary" size="sm">
                    {list.length} {list.length === 1 ? 'member' : 'members'}
                  </Badge>
                </span>
                <span className="mt-4 font-semibold text-fg">{g.name}</span>
                <span className="mt-1 text-sm text-fg-muted">{g.description}</span>
                <span className="mt-4">{list.length ? <AvatarGroup people={list.map((u) => ({ name: u.name }))} max={5} size="sm" /> : <span className="text-xs text-fg-subtle">No members yet</span>}</span>
              </button>
            );
          })}
        </div>

        {group && (
          <Card title={group.name} subtitle={`${members.length} ${members.length === 1 ? 'member' : 'members'}`} flush className="h-fit xl:sticky xl:top-20">
            <div className="border-b border-border p-4">
              <label htmlFor="add-member" className="text-sm font-medium text-fg">
                Add people
              </label>
              <Input id="add-member" value={query} onChange={(e) => setQuery(e.target.value)} icon="search" placeholder="Search by name" className="mt-1.5" />
              {query && (
                <ul className="mt-2 grid gap-1">
                  {candidates.length ? (
                    candidates.map((u) => (
                      <li key={u.id} className="flex items-center gap-2 rounded-control p-1.5 hover:bg-surface-muted">
                        <Avatar name={u.name} size="xs" />
                        <span className="min-w-0 flex-1 truncate text-sm text-fg">{u.name}</span>
                        <Button
                          size="xs"
                          variant="soft"
                          icon="plus"
                          onClick={() => {
                            userStore.update([u.id], { groups: [...u.groups, group.id] });
                            toast.success(`${u.name} added`, group.name);
                          }}
                        >
                          Add
                        </Button>
                      </li>
                    ))
                  ) : (
                    <li className="p-1.5 text-sm text-fg-muted">No one else matches “{query}”.</li>
                  )}
                </ul>
              )}
            </div>
            {members.length ? (
              <ul className="max-h-[28rem] divide-y divide-border overflow-y-auto">
                {members.map((u) => (
                  <li key={u.id} className="flex items-center gap-3 px-4 py-3">
                    <Avatar name={u.name} size="sm" status={u.presence} />
                    <span className="min-w-0 flex-1">
                      <Link to={`/users/details?id=${u.id}`} className="block truncate text-sm font-medium text-fg hover:text-link">
                        {u.name}
                      </Link>
                      <span className="block truncate text-xs text-fg-muted">{roleById(u.role).name}</span>
                    </span>
                    <Button
                      size="sm"
                      variant="ghost"
                      tone="secondary"
                      iconOnly
                      icon="user-minus"
                      aria-label={`Remove ${u.name} from ${group.name}`}
                      onClick={() => {
                        userStore.update([u.id], { groups: u.groups.filter((x) => x !== group.id) });
                        toast.info(`${u.name} removed`, group.name);
                      }}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4">
                <EmptyState compact icon="users" title="No members" description="Search above to add people to this group." />
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
