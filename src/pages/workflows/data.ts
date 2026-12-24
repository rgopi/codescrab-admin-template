/** Workflows: steps with branches, checks, a simulated run and sample data. Nothing here calls another system. */
import { countRules, describeFilter, emptyFilter, matchesFilter, normalizeFilter, type FilterField, type FilterGroup } from '@/plugins/filters/filter';
import { createStore, newId, readArray } from '@/utilities/store';
import type { Tone } from '@/utilities/tones';

export type StepType = 'trigger' | 'action' | 'condition' | 'approval' | 'notification' | 'delay' | 'end';
export interface Step {
  id: string;
  type: StepType;
  name: string;
  /** Values of the fields listed in STEP_KINDS. */
  config: Record<string, string>;
  /** Condition only. */
  when?: FilterGroup;
  /** Conditions and approvals: steps for "yes" (or approved) and "no" (or rejected). */
  yes?: Step[];
  no?: Step[];
}
export type WorkflowStatus = 'Draft' | 'Active' | 'Paused' | 'Archived';
export interface Workflow {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  owner: string;
  updated: string;
  fields: FilterField[];
  steps: Step[];
}
export const STATUS_TONE: Record<WorkflowStatus, Tone> = { Draft: 'secondary', Active: 'success', Paused: 'warning', Archived: 'dark' };

interface ConfigField { key: string; label: string; options?: string[]; number?: boolean; optional?: boolean }
export const STEP_KINDS: Record<StepType, { label: string; icon: string; tone: 'primary' | 'success' | 'warning' | 'info' | 'secondary' | 'danger'; fields: ConfigField[] }> = {
  trigger: { label: 'Trigger', icon: 'zap', tone: 'success', fields: [{ key: 'event', label: 'Starts when', options: ['A form is sent', 'An order is placed', 'A record changes', 'On a schedule', 'Started by hand'] }] },
  action: { label: 'Action', icon: 'check-square', tone: 'primary', fields: [{ key: 'do', label: 'What to do', options: ['Create a task', 'Update a record', 'Add a tag', 'Make an invoice'] }, { key: 'details', label: 'Details' }] },
  condition: { label: 'Condition', icon: 'git-fork', tone: 'warning', fields: [] },
  approval: { label: 'Approval', icon: 'user-check', tone: 'info', fields: [{ key: 'approver', label: 'Who approves', options: ['Team lead', 'Finance head', 'HR manager', 'Owner'] }] },
  notification: { label: 'Notification', icon: 'bell', tone: 'info', fields: [{ key: 'channel', label: 'Send by', options: ['Email', 'SMS', 'In the app'] }, { key: 'to', label: 'To' }, { key: 'message', label: 'Message' }] },
  delay: { label: 'Wait', icon: 'hourglass', tone: 'secondary', fields: [{ key: 'amount', label: 'How long', number: true }, { key: 'unit', label: 'Unit', options: ['minutes', 'hours', 'days'] }] },
  end: { label: 'End', icon: 'stop-circle', tone: 'danger', fields: [{ key: 'result', label: 'Result', optional: true }] },
};
export const branches = (s: Step) => s.type === 'condition' || s.type === 'approval';
export const branchLabel = (s: Step, side: 'yes' | 'no') => (s.type === 'approval' ? (side === 'yes' ? 'Approved' : 'Rejected') : side === 'yes' ? 'Yes' : 'No');

export function newStep(type: StepType, config: Record<string, string> = {}, extra: Partial<Step> = {}): Step {
  return { id: newId('s'), type, name: STEP_KINDS[type].label, config, ...(type === 'condition' && { when: emptyFilter() }), ...(type === 'condition' || type === 'approval' ? { yes: [], no: [] } : {}), ...extra };
}
export const countSteps = (steps: Step[]): number => steps.reduce((n, s) => n + 1 + countSteps(s.yes ?? []) + countSteps(s.no ?? []), 0);
export function findStep(steps: Step[], id: string): Step | undefined {
  for (const s of steps) {
    const hit = s.id === id ? s : findStep([...(s.yes ?? []), ...(s.no ?? [])], id);
    if (hit) return hit;
  }
  return undefined;
}

/** Where a list of steps lives: "root", or a step id and its branch. */
export type ListKey = 'root' | `${string}:yes` | `${string}:no`;
/** Runs `fn` on one list and returns the changed tree. */
export function editList(steps: Step[], key: ListKey, fn: (list: Step[]) => Step[]): Step[] {
  if (key === 'root') return fn(steps);
  const cut = key.lastIndexOf(':');
  const id = key.slice(0, cut);
  const side = key.slice(cut + 1) as 'yes' | 'no';
  return steps.map((s) => (s.id === id ? { ...s, [side]: fn(s[side] ?? []) } : branches(s) ? { ...s, yes: editList(s.yes ?? [], key, fn), no: editList(s.no ?? [], key, fn) } : s));
}
export const insertStep = (steps: Step[], key: ListKey, index: number, step: Step) => editList(steps, key, (l) => [...l.slice(0, index), step, ...l.slice(index)]);
export const updateStep = (steps: Step[], id: string, patch: Partial<Step>): Step[] => steps.map((s) => (s.id === id ? { ...s, ...patch } : branches(s) ? { ...s, yes: updateStep(s.yes ?? [], id, patch), no: updateStep(s.no ?? [], id, patch) } : s));
export const removeStep = (steps: Step[], id: string): Step[] => steps.filter((s) => s.id !== id).map((s) => (branches(s) ? { ...s, yes: removeStep(s.yes ?? [], id), no: removeStep(s.no ?? [], id) } : s));
/** Moves a step within its list. The trigger always stays first. */
export const moveStep = (steps: Step[], key: ListKey, index: number, by: -1 | 1) =>
  editList(steps, key, (l) => {
    const to = index + by;
    if (to < (key === 'root' ? 1 : 0) || to >= l.length || l[index]?.type === 'trigger') return l;
    const next = [...l];
    [next[index], next[to]] = [next[to]!, next[index]!];
    return next;
  });
/** Copies steps with new ids. */
export const cloneSteps = (steps: Step[]): Step[] => steps.map((s) => ({ ...s, id: newId('s'), config: { ...s.config }, ...(s.yes && { yes: cloneSteps(s.yes) }), ...(s.no && { no: cloneSteps(s.no) }) }));

export interface StepIssue { step?: string; message: string }
export function validateWorkflow(w: Pick<Workflow, 'name' | 'steps'>): StepIssue[] {
  const out: StepIssue[] = [];
  if (!w.name.trim()) out.push({ message: 'Give the workflow a name.' });
  if (w.steps[0]?.type !== 'trigger') out.push({ message: 'The first step must be a trigger.' });
  if (w.steps.length < 2) out.push({ message: 'Add at least one step after the trigger.' });
  const walk = (list: Step[], root: boolean) =>
    list.forEach((s, i) => {
      const add = (message: string) => out.push({ step: s.id, message });
      const name = s.name.trim() || STEP_KINDS[s.type].label;
      if (!s.name.trim()) add(`Name this ${STEP_KINDS[s.type].label.toLowerCase()}.`);
      if (s.type === 'trigger' && !(root && i === 0)) add('A workflow has one trigger, at the top.');
      for (const f of STEP_KINDS[s.type].fields) if (!f.optional && (f.number ? !(Number(s.config[f.key]) > 0) : !s.config[f.key]?.trim())) add(`"${name}": fill in "${f.label}".`);
      if (s.type === 'condition' && !countRules(s.when ?? emptyFilter())) add(`"${name}": add a rule.`);
      if (branches(s) && !s.yes?.length && !s.no?.length) add(`"${name}": add a step to at least one path.`);
      if (s.type === 'end' && i < list.length - 1) add(`Steps after "${name}" are never reached.`);
      if (branches(s)) {
        walk(s.yes ?? [], false);
        walk(s.no ?? [], false);
      }
    });
  walk(w.steps, true);
  return out;
}

export interface TraceLine { step: Step; text: string }
/**
 * Works out what would happen with sample values. Stops at the first approval
 * without an answer in `answers` and names it in `waiting`.
 */
export function trace(w: Pick<Workflow, 'steps' | 'fields'>, values: Record<string, unknown>, answers: Record<string, boolean>): { lines: TraceLine[]; waiting?: Step; ended: boolean } {
  const lines: TraceLine[] = [];
  let waiting: Step | undefined;
  /** False stops the whole run. */
  const walk = (list: Step[]): boolean => {
    for (const s of list) {
      const c = s.config;
      if (s.type === 'condition') {
        const yes = matchesFilter(s.when ?? emptyFilter(), values, w.fields);
        lines.push({ step: s, text: `${describeFilter(s.when ?? emptyFilter(), w.fields) || 'No rule'}: ${yes ? 'yes' : 'no'}` });
        if (!walk((yes ? s.yes : s.no) ?? [])) return false;
      } else if (s.type === 'approval') {
        const answer = answers[s.id];
        if (answer === undefined) {
          waiting = s;
          return false;
        }
        lines.push({ step: s, text: `${c.approver || 'Someone'} ${answer ? 'approved' : 'rejected'} it` });
        if (!walk((answer ? s.yes : s.no) ?? [])) return false;
      } else {
        lines.push({ step: s, text: s.type === 'trigger' ? (c.event ?? '') : s.type === 'action' ? `Would do: ${c.do ?? 'nothing yet'}${c.details ? ` (${c.details})` : ''}` : s.type === 'notification' ? `Would send by ${(c.channel ?? '').toLowerCase()} to ${c.to ?? 'nobody'}: ${c.message ?? ''}` : s.type === 'delay' ? `Would wait ${c.amount ?? 0} ${c.unit ?? ''}` : c.result || 'Finished' });
        if (s.type === 'end') return false;
      }
    }
    return true;
  };
  walk(w.steps);
  return { lines, waiting, ended: !waiting };
}

/* ---------- samples ---------- */
const LEAVE: FilterField[] = [{ key: 'days', label: 'Days', type: 'number' }, { key: 'type', label: 'Leave type', type: 'select', options: ['Casual', 'Sick', 'Unpaid'] }];
const ORDER: FilterField[] = [{ key: 'total', label: 'Order total', type: 'number' }, { key: 'city', label: 'City', type: 'text' }, { key: 'first', label: 'First order', type: 'boolean' }];
const rule = (fields: FilterField[], join: 'and' | 'or', ...items: unknown[]) => normalizeFilter({ join, items }, fields);
const notify = (name: string, channel: string, to: string, message: string) => newStep('notification', { channel, to, message }, { name });
const at = (daysAgo: number) => new Date(Date.now() - daysAgo * 86_400_000).toISOString();

const SAMPLES: Workflow[] = [
  {
    id: 'leave', name: 'Leave request', description: 'Short leave is approved at once. Longer leave goes to the HR manager.', status: 'Active', owner: 'Gopi Ram', updated: at(1), fields: LEAVE,
    steps: [
      newStep('trigger', { event: 'A form is sent' }, { name: 'Leave form sent' }),
      newStep('condition', {}, {
        name: 'Two days or less?', when: rule(LEAVE, 'or', { field: 'days', op: 'lt', value: '3' }, { field: 'type', op: 'is', value: 'Sick' }),
        yes: [notify('Tell the employee', 'Email', 'The employee', 'Your leave is approved.')],
        no: [newStep('approval', { approver: 'HR manager' }, { name: 'HR decides', yes: [notify('Send approval', 'Email', 'The employee', 'Your leave is approved.')], no: [notify('Send refusal', 'Email', 'The employee', 'Please talk to HR about your dates.'), newStep('end', { result: 'Refused' }, { name: 'Stop here' })] })],
      }),
      newStep('action', { do: 'Update a record', details: 'Leave balance' }, { name: 'Update the balance' }),
      newStep('end', { result: 'Leave recorded' }, { name: 'Done' }),
    ],
  },
  {
    id: 'welcome', name: 'Welcome new customers', description: 'A thank-you message, then a reminder to leave a review.', status: 'Paused', owner: 'Gopi Ram', updated: at(6), fields: ORDER,
    steps: [
      newStep('trigger', { event: 'An order is placed' }, { name: 'New order' }),
      newStep('condition', {}, { name: 'First order?', when: rule(ORDER, 'and', { field: 'first', op: 'is', value: 'yes' }), yes: [notify('Say thank you', 'Email', 'The customer', 'Thank you for your first order.'), newStep('action', { do: 'Add a tag', details: 'New customer' }, { name: 'Tag the customer' })], no: [] }),
      newStep('delay', { amount: '7', unit: 'days' }, { name: 'Wait a week' }),
      notify('Ask for a review', 'SMS', 'The customer', 'How was your order?'),
    ],
  },
  { id: 'stock', name: 'Low stock alert', description: 'Tells purchasing when a product runs low.', status: 'Draft', owner: 'Gopi Ram', updated: at(0), fields: [{ key: 'stock', label: 'Stock', type: 'number' }], steps: [newStep('trigger', { event: 'A record changes' }, { name: 'Stock changed' }), newStep('condition', {}, { name: 'Below ten?' })] },
];
const isWorkflow = (v: Record<string, unknown>) => typeof v.id === 'string' && typeof v.name === 'string' && typeof v.status === 'string' && Array.isArray(v.steps) && Array.isArray(v.fields);
export const workflows = createStore<Workflow[]>(SAMPLES, { key: 'codescrab:workflows', read: readArray<Workflow>(isWorkflow) });

export const blankWorkflow = (name: string): Workflow => ({ id: newId('w'), name, description: '', status: 'Draft', owner: 'Gopi Ram', updated: new Date().toISOString(), fields: [{ key: 'amount', label: 'Amount', type: 'number' }, { key: 'text', label: 'Text', type: 'text' }], steps: [newStep('trigger')] });
