import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { DEPARTMENTS, EMPLOYEES, TEAMS } from './data';

type Team = (typeof TEAMS)[number];
const blank: Team = { id: '', name: '', department: 'Engineering', lead: 'Gopi Ram', focus: '', members: [] };

export default function TeamsPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const [teams, setTeams] = useState(TEAMS);
  const [edit, setEdit] = useState<Team | null>(null);
  const [err, setErr] = useState('');
  const [q, setQ] = useState('');
  const byId = (id: string) => EMPLOYEES.find((e) => e.id === id)!;

  const save = () => {
    if (!edit) return;
    if (!edit.name.trim()) return setErr('Enter a team name.');
    if (teams.some((t) => t.name.toLowerCase() === edit.name.trim().toLowerCase() && t.id !== edit.id)) return setErr('A team with this name exists.');
    if (!edit.members.length) return setErr('Add at least one member.');
    const t = { ...edit, id: edit.id || `t${Date.now()}` };
    setTeams((l) => (l.some((x) => x.id === t.id) ? l.map((x) => (x.id === t.id ? t : x)) : [...l, t]));
    setEdit(null);
    toast.success(edit.id ? 'Team updated' : 'Team created', t.name);
  };
  const people = EMPLOYEES.filter((e) => !q || e.name.toLowerCase().includes(q.toLowerCase()) || e.department.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Teams"
        description="Cross-functional groups and who is in them."
        breadcrumbs={[{ label: 'Applications' }, { label: 'Team and profiles' }, { label: 'Teams' }]}
        actions={
          <>
            <Link to="/users/profiles" className={buttonClass({ variant: 'outline', tone: 'secondary' })}>Profile layouts</Link>
            <Button icon="plus" onClick={() => { setErr(''); setEdit(blank); }}>New team</Button>
          </>
        }
      />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {teams.map((t) => (
          <Card
            key={t.id}
            title={t.name}
            subtitle={t.department}
            actions={
              <Dropdown
                placement="bottom-end"
                items={[
                  { id: 'e', label: 'Edit', icon: 'edit', onSelect: () => { setErr(''); setEdit(t); } },
                  { id: 'd', label: 'Delete', icon: 'trash', danger: true, onSelect: async () => { if (await dialogs.confirm({ title: `Delete ${t.name}?`, message: 'Members stay in the company; only the team is removed.', confirmLabel: 'Delete' })) { setTeams((l) => l.filter((x) => x.id !== t.id)); toast.success('Team deleted'); } } },
                ]}
                trigger={(p) => (
                  <button type="button" {...p} aria-label={`Actions for ${t.name}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                    <Icon name="dots-vertical" size={16} />
                  </button>
                )}
              />
            }
          >
            <p className="text-sm text-fg-muted">{t.focus}</p>
            <p className="mt-4 flex items-center gap-2 text-sm">
              <Avatar name={t.lead} size="sm" />
              <span>
                <span className="block font-medium text-fg">{t.lead}</span>
                <span className="text-xs text-fg-muted">Team lead</span>
              </span>
            </p>
            <ul className="mt-4 space-y-2 border-t border-border pt-4">
              {t.members.map(byId).map((m) => (
                <li key={m.id} className="flex items-center gap-2 text-sm">
                  <Avatar name={m.name} size="xs" />
                  <Link to={`/users/profiles?style=social&person=${m.id}`} className="min-w-0 flex-1 truncate text-fg hover:text-link hover:underline">{m.name}</Link>
                  <span className="truncate text-xs text-fg-muted">{m.title}</span>
                </li>
              ))}
            </ul>
            <Badge tone="secondary" variant="outline" className="mt-4">{t.members.length} members</Badge>
          </Card>
        ))}
      </div>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        size="lg"
        title={edit?.id ? `Edit ${edit.name}` : 'New team'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Team name" required error={err && !edit.name.trim() ? err : undefined}>
              <Input autoFocus value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
            </Field>
            <Field label="Department">
              <Select value={edit.department} onChange={(e) => setEdit({ ...edit, department: e.target.value })}>
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </Select>
            </Field>
            <Field label="Focus" className="sm:col-span-2">
              <Input value={edit.focus} onChange={(e) => setEdit({ ...edit, focus: e.target.value })} />
            </Field>
            <Field label="Team lead">
              <Select value={edit.lead} onChange={(e) => setEdit({ ...edit, lead: e.target.value })}>
                {EMPLOYEES.map((e) => <option key={e.id}>{e.name}</option>)}
              </Select>
            </Field>
            <Field label={`Members (${edit.members.length})`} error={err && edit.name.trim() ? err : undefined} className="sm:col-span-2">
              <Input icon="search" aria-label="Filter people" placeholder="Filter by name or department" value={q} onChange={(e) => setQ(e.target.value)} />
              <div className="mt-2 grid max-h-56 gap-1 overflow-y-auto rounded-control border border-border p-2 sm:grid-cols-2">
                {people.map((p) => (
                  <Checkbox
                    key={p.id}
                    label={p.name}
                    description={p.department}
                    checked={edit.members.includes(p.id)}
                    onChange={(e) => setEdit({ ...edit, members: e.target.checked ? [...edit.members, p.id] : edit.members.filter((x) => x !== p.id) })}
                  />
                ))}
              </div>
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
