import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { roleById, useUsers } from './data';

export default function UserDirectoryPage() {
  const users = useUsers();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [dept, setDept] = useState('');
  const [view, setView] = useState('grid');
  const departments = useMemo(() => [...new Set(users.map((u) => u.department))].sort(), [users]);
  const q = query.trim().toLowerCase();
  const list = users.filter((u) => u.status !== 'Suspended' && (!dept || u.department === dept) && (!q || [u.name, u.title, u.city, u.email].some((x) => x.toLowerCase().includes(q))));

  return (
    <>
      <PageHeader title="Team directory" description="Find colleagues by name, role, team or city." />
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Input value={query} onChange={(e) => setQuery(e.target.value)} icon="search" placeholder="Search people" aria-label="Search people" className="w-full sm:w-72" />
        <Select value={dept} onChange={(e) => setDept(e.target.value)} aria-label="Department" className="w-full sm:w-52">
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </Select>
        <span className="text-sm text-fg-muted" aria-live="polite">
          {list.length} {list.length === 1 ? 'person' : 'people'}
        </span>
        <span className="ms-auto">
        <SegmentedControl
          label="Layout"
          value={view}
          onChange={setView}
          options={[
            { value: 'grid', label: 'Cards', icon: 'grid' },
            { value: 'list', label: 'List', icon: 'list' },
          ]}
        />
        </span>
      </div>

      {!list.length ? (
        <EmptyState icon="search" title="No one found" description="Try another name or clear the department filter." />
      ) : view === 'grid' ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((u) => (
            <li key={u.id} className="flex flex-col items-center rounded-card border border-border bg-surface p-5 text-center shadow-card">
              <Avatar name={u.name} size="lg" status={u.presence} />
              <Link to={`/users/details?id=${u.id}`} className="mt-3 font-semibold text-fg hover:text-link">
                {u.name}
              </Link>
              <p className="text-sm text-fg-muted">{u.title}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                <Badge tone="secondary" size="sm">
                  {u.department}
                </Badge>
                {u.status === 'Invited' && (
                  <Badge tone="warning" size="sm">
                    Invited
                  </Badge>
                )}
              </div>
              {u.city && (
                <p className="mt-3 flex items-center gap-1 text-xs text-fg-muted">
                  <Icon name="map-pin" size={13} />
                  {u.city}
                </p>
              )}
              <div className="mt-4 grid w-full grid-cols-2 gap-2 border-t border-border pt-4">
                <a href={`mailto:${u.email}`} className="flex items-center justify-center gap-1.5 rounded-control py-1.5 text-sm text-fg-muted hover:bg-surface-muted hover:text-fg">
                  <Icon name="mail" size={15} />
                  Email
                </a>
                <button type="button" onClick={() => toast.info(`Chat with ${u.name}`, 'Chat opens in the Communication module.')} className="flex items-center justify-center gap-1.5 rounded-control py-1.5 text-sm text-fg-muted hover:bg-surface-muted hover:text-fg">
                  <Icon name="chat" size={15} />
                  Chat
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="divide-y divide-border rounded-card border border-border bg-surface shadow-card">
          {list.map((u) => (
            <li key={u.id} className="flex items-center gap-3 px-4 py-3">
              <Avatar name={u.name} size="sm" status={u.presence} />
              <span className="min-w-0 flex-1">
                <Link to={`/users/details?id=${u.id}`} className="block truncate font-medium text-fg hover:text-link">
                  {u.name}
                </Link>
                <span className="block truncate text-xs text-fg-muted">
                  {u.title} · {u.department}
                </span>
              </span>
              <span className="hidden text-sm text-fg-muted md:block">{roleById(u.role).name}</span>
              <span className="hidden w-32 text-sm text-fg-muted lg:block">{u.city}</span>
              <a href={`mailto:${u.email}`} aria-label={`Email ${u.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                <Icon name="mail" size={16} />
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
