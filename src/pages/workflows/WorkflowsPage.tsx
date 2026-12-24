import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { formatDate } from '@/utilities/format';
import { newId, useStore } from '@/utilities/store';
import { blankWorkflow, cloneSteps, countSteps, STATUS_TONE, validateWorkflow, workflows, type Workflow, type WorkflowStatus } from './data';

const TABS = ['All', 'Active', 'Draft', 'Paused', 'Archived'] as const;

export default function WorkflowsPage() {
  const list = useStore(workflows);
  const navigate = useNavigate();
  const dialogs = useDialogs();
  const toast = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');
  const [query, setQuery] = useState('');
  const inTab = (w: Workflow, t: string) => (t === 'All' ? w.status !== 'Archived' : w.status === t);
  const shown = list.filter((w) => inTab(w, tab) && `${w.name} ${w.description}`.toLowerCase().includes(query.trim().toLowerCase()));
  const patch = (id: string, p: Partial<Workflow>) => workflows.set((l) => l.map((w) => (w.id === id ? { ...w, ...p, updated: new Date().toISOString() } : w)));
  const required = (v: string) => (v.trim() ? undefined : 'Enter a name.');

  const create = async () => {
    const name = await dialogs.prompt({ title: 'New workflow', label: 'Name', placeholder: 'Refund request', confirmLabel: 'Create', validate: required });
    if (!name) return;
    const w = blankWorkflow(name.trim());
    workflows.set((l) => [w, ...l]);
    navigate(`/workflows/${w.id}`);
  };
  const rename = async (w: Workflow) => {
    const name = await dialogs.prompt({ title: 'Rename workflow', label: 'Name', defaultValue: w.name, validate: required });
    if (name) patch(w.id, { name: name.trim() });
  };
  const setStatus = (w: Workflow, status: WorkflowStatus) => {
    const n = status === 'Active' ? validateWorkflow(w).length : 0;
    if (n) return toast.warning('This workflow is not ready', `Open it to fix ${n} ${n === 1 ? 'problem' : 'problems'}.`);
    patch(w.id, { status });
  };
  const remove = async (w: Workflow) => {
    if (await dialogs.confirm({ title: `Delete "${w.name}"?`, message: 'Its steps are deleted too. This cannot be undone.', confirmLabel: 'Delete' })) workflows.set((l) => l.filter((x) => x.id !== w.id));
  };
  return (
    <>
      <PageHeader title="Workflow studio" description="Plan what happens after an event, step by step. Runs are simulated in this browser." actions={<Button icon="plus" onClick={() => void create()}>New workflow</Button>} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <FilterPills label="Status" value={tab} onChange={setTab} options={TABS.map((t) => ({ value: t, label: t, count: list.filter((w) => inTab(w, t)).length }))} />
        <Input type="search" icon="search" placeholder="Search workflows" aria-label="Search workflows" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:w-64" />
      </div>
      {shown.length ? (
        <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {shown.map((w) => (
            <li key={w.id}>
              <Card className="h-full" hoverable>
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name="workflow" size={20} /></span>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-semibold text-fg"><Link to={`/workflows/${w.id}`} className="hover:text-link hover:underline">{w.name}</Link></h2>
                    <p className="mt-1 text-sm text-fg-muted">{w.description || 'No description yet.'}</p>
                  </div>
                  <Dropdown
                    placement="bottom-end"
                    trigger={(p) => <Button {...p} size="sm" variant="ghost" tone="secondary" icon="dots-vertical" iconOnly aria-label={`Actions for ${w.name}`} />}
                    items={[
                      { id: 'open', label: 'Open', icon: 'pencil', onSelect: () => navigate(`/workflows/${w.id}`) },
                      { id: 'rename', label: 'Rename', icon: 'type', onSelect: () => void rename(w) },
                      { id: 'copy', label: 'Duplicate', icon: 'copy', onSelect: () => workflows.set((l) => [{ ...w, id: newId('w'), name: `${w.name} (copy)`, status: 'Draft', updated: new Date().toISOString(), steps: cloneSteps(w.steps) }, ...l]) },
                      { id: 'status', label: 'Change status', icon: 'flag', children: (['Active', 'Paused', 'Draft'] as const).map((s) => ({ id: s, label: s, checked: w.status === s, onSelect: () => setStatus(w, s) })) },
                      w.status === 'Archived' ? { id: 'restore', label: 'Restore as draft', icon: 'undo', onSelect: () => patch(w.id, { status: 'Draft' }) } : { id: 'archive', label: 'Archive', icon: 'archive', onSelect: () => patch(w.id, { status: 'Archived' }) },
                      { type: 'divider', id: 'line' },
                      { id: 'delete', label: 'Delete', icon: 'trash', danger: true, onSelect: () => void remove(w) },
                    ]}
                  />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-fg-muted">
                  <Badge tone={STATUS_TONE[w.status]} dot>{w.status}</Badge>
                  <span>{countSteps(w.steps)} {countSteps(w.steps) === 1 ? 'step' : 'steps'}</span>
                  <span>{w.owner}</span>
                  <span>Changed {formatDate(w.updated)}</span>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon="workflow" title={query ? 'Nothing matches your search' : 'No workflows here'} description={query ? 'Try another word.' : 'Workflows with this status show up here.'} actions={!query && <Button onClick={() => void create()}>New workflow</Button>} />
      )}
    </>
  );
}
