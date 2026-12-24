import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Drawer } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { OrgChart } from '@/plugins/orgchart/OrgChart';
import { addPerson, changeManager, findPerson, flattenOrg, pathTo, removePerson, teamSize } from '@/plugins/orgchart/tree';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { newId, useStore } from '@/utilities/store';
import { InfoList } from '../ecommerce/shared';
import { orgTree } from './data';

export default function OrgChartPage() {
  const root = useStore(orgTree);
  const toast = useToast();
  const dialogs = useDialogs();
  const [search, setSearch] = useState('');
  const [zoom, setZoom] = useState(1);
  const [id, setId] = useState<string | null>(null);
  const person = id ? findPerson(root, id) : undefined;
  const people = flattenOrg(root);
  const manager = person && findPerson(root, pathTo(root, person.id).at(-2) ?? '');
  const below = person ? new Set(flattenOrg(person).map((n) => n.id)) : new Set<string>();
  const found = search.trim() ? people.filter((n) => `${n.name} ${n.title} ${n.department ?? ''}`.toLowerCase().includes(search.trim().toLowerCase())).length : 0;
  return (
    <>
      <PageHeader title="Organization chart" description="Who reports to whom. Select a person to change their manager or add someone to their team." />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input icon="search" aria-label="Find a person" placeholder="Find a person, job or department" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full sm:w-80" />
        <p role="status" className="text-sm text-fg-muted">{search.trim() ? `${found} found` : `${people.length} people`}</p>
        <div className="ms-auto flex items-center gap-1">
          <Button variant="outline" size="sm" icon="zoom-out" iconOnly aria-label="Smaller" disabled={zoom <= 0.5} onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))} />
          <span className="w-12 text-center text-sm tabular-nums">{Math.round(zoom * 100)}%</span>
          <Button variant="outline" size="sm" icon="zoom-in" iconOnly aria-label="Larger" disabled={zoom >= 1.5} onClick={() => setZoom((z) => Math.min(1.5, z + 0.25))} />
        </div>
      </div>
      <OrgChart root={root} search={search} zoom={zoom} openLevels={2} selected={id} onSelect={(n) => setId(n.id)} className="h-[36rem]" />
      <Drawer open={!!person} onClose={() => setId(null)} title={person?.name ?? ''}>
        {person && (
          <div className="grid gap-5">
            <Avatar name={person.name} size="xl" />
            <InfoList items={[['Job', person.title], ['Department', person.department ?? 'None'], ['Direct reports', person.children?.length ?? 0], ['Whole team', teamSize(person)]]} />
            {manager && (
              <Field label="Reports to">
                <Select value={manager.id} onChange={(e) => { orgTree.set((t) => changeManager(t, person.id, e.target.value)); toast.success('Manager changed', `${person.name} now reports to ${findPerson(root, e.target.value)?.name}.`); }}>
                  {people.filter((n) => !below.has(n.id)).map((n) => <option key={n.id} value={n.id}>{n.name}, {n.title}</option>)}
                </Select>
              </Field>
            )}
            <Button variant="outline" icon="user-plus" onClick={async () => {
              const name = await dialogs.prompt({ title: `Add someone under ${person.name}`, label: 'Name', confirmLabel: 'Add', validate: (v) => (v.trim() ? undefined : 'Enter a name.') });
              if (name) orgTree.set((t) => addPerson(t, person.id, { id: newId('o'), name: name.trim(), title: 'New joiner', department: person.department }));
            }}>Add to the team</Button>
            {manager && (
              <Button variant="ghost" tone="danger" icon="trash" onClick={async () => {
                if (!(await dialogs.confirm({ title: `Remove ${person.name}?`, message: person.children?.length ? `Their direct reports will report to ${manager.name}.` : 'They are only removed from the chart.', confirmLabel: 'Remove' }))) return;
                orgTree.set((t) => removePerson(t, person.id));
                setId(null);
              }}>Remove from the chart</Button>
            )}
          </div>
        )}
      </Drawer>
    </>
  );
}
