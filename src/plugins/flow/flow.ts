/** Flowchart data: the JSON shape, editing, checks and a simulated run. No UI. */
import { countRules, describeFilter, emptyFilter, matchesFilter, normalizeFilter, type FilterField, type FilterFieldType, type FilterGroup } from '@/plugins/filters/filter';

export type FlowNodeType = 'start' | 'end' | 'task' | 'decision' | 'io' | 'approval' | 'delay' | 'note';
export interface FlowBranch {
  id: string;
  label: string;
  /** Rules that send the flow down this path. The first matching path wins. */
  when: FilterGroup;
  /** Taken when no other path matches. */
  fallback?: boolean;
}
export interface FlowNode {
  id: string;
  type: FlowNodeType;
  x: number;
  y: number;
  label: string;
  text?: string;
  /** Decision only. */
  branches?: FlowBranch[];
  /** Approval only: who decides. */
  approver?: string;
  /** Delay only. */
  wait?: { amount: number; unit: 'minutes' | 'hours' | 'days' };
}
export interface FlowEdge {
  id: string;
  from: string;
  /** "out", a branch id, or "approved" / "rejected". */
  port: string;
  to: string;
}
export interface Flow {
  version: 1;
  name: string;
  /** Values the decisions can test. */
  fields: FilterField[];
  nodes: FlowNode[];
  edges: FlowEdge[];
}

/** Add a type here, and give it a look in FlowBuilder's KIND table, to extend the builder. */
export const NODE_TYPES: { type: FlowNodeType; label: string; icon: string }[] = [
  { type: 'start', label: 'Start', icon: 'play-circle' },
  { type: 'task', label: 'Task', icon: 'check-square' },
  { type: 'decision', label: 'Decision', icon: 'git-fork' },
  { type: 'io', label: 'Input or output', icon: 'transfer' },
  { type: 'approval', label: 'Approval', icon: 'user-check' },
  { type: 'delay', label: 'Wait', icon: 'hourglass' },
  { type: 'note', label: 'Note', icon: 'sticky-note' },
  { type: 'end', label: 'End', icon: 'stop-circle' },
];
export const typeInfo = (t: FlowNodeType) => NODE_TYPES.find((n) => n.type === t)!;

export const NODE_W = 200;
export const HEAD_H = 56;
export const PORT_H = 30;

let n = 0;
const uid = (p: string) => `${p}${Date.now().toString(36)}${(n++).toString(36)}`;

export const portsOf = (node: FlowNode): { id: string; label: string }[] =>
  node.type === 'end' || node.type === 'note' ? [] : node.type === 'decision' ? (node.branches ?? []).map((b) => ({ id: b.id, label: b.label })) : node.type === 'approval' ? [{ id: 'approved', label: 'Approved' }, { id: 'rejected', label: 'Rejected' }] : [{ id: 'out', label: 'Next' }];
export const acceptsInput = (node: FlowNode) => node.type !== 'start' && node.type !== 'note';
export const nodeHeight = (node: FlowNode) => (node.type === 'decision' || node.type === 'approval' ? HEAD_H + portsOf(node).length * PORT_H : HEAD_H);
export function portPoint(node: FlowNode, port: string | 'in'): [number, number] {
  if (port === 'in') return [node.x, node.y + HEAD_H / 2];
  const i = portsOf(node).findIndex((p) => p.id === port);
  return [node.x + NODE_W, port === 'out' ? node.y + HEAD_H / 2 : node.y + HEAD_H + PORT_H * (Math.max(0, i) + 0.5)];
}
/** Curve between two points. Loops back below when the target is on the left. */
export function edgePath([x1, y1]: [number, number], [x2, y2]: [number, number]): string {
  if (x2 >= x1 + 20) {
    const c = Math.max(40, (x2 - x1) / 2);
    return `M${x1} ${y1} C${x1 + c} ${y1} ${x2 - c} ${y2} ${x2} ${y2}`;
  }
  const low = Math.max(y1, y2) + 70;
  return `M${x1} ${y1} C${x1 + 60} ${y1} ${x1 + 60} ${low} ${(x1 + x2) / 2} ${low} S${x2 - 60} ${y2} ${x2} ${y2}`;
}

export function newNode(type: FlowNodeType, x: number, y: number): FlowNode {
  const base: FlowNode = { id: uid('n'), type, x: Math.round(x), y: Math.round(y), label: { start: 'Start', end: 'End', task: 'New task', decision: 'New decision', io: 'New input', approval: 'New approval', delay: 'Wait', note: 'Note' }[type] };
  if (type === 'decision') base.branches = [{ id: uid('b'), label: 'Yes', when: emptyFilter() }, { id: uid('b'), label: 'No', when: emptyFilter(), fallback: true }];
  if (type === 'delay') base.wait = { amount: 1, unit: 'days' };
  if (type === 'approval') base.approver = '';
  return base;
}
export const newBranch = (label: string): FlowBranch => ({ id: uid('b'), label, when: emptyFilter() });

/** One line per port: connecting again replaces the old line. Returns the same flow when the connection is not allowed. */
export function connect(flow: Flow, from: string, port: string, to: string | null): Flow {
  const source = flow.nodes.find((x) => x.id === from);
  if (!source || !portsOf(source).some((p) => p.id === port)) return flow;
  const edges = flow.edges.filter((e) => !(e.from === from && e.port === port));
  if (to === null) return { ...flow, edges };
  const target = flow.nodes.find((x) => x.id === to);
  if (!target || !acceptsInput(target) || from === to) return flow;
  return { ...flow, edges: [...edges, { id: uid('e'), from, port, to }] };
}
export const removeNode = (flow: Flow, id: string): Flow => ({ ...flow, nodes: flow.nodes.filter((x) => x.id !== id), edges: flow.edges.filter((e) => e.from !== id && e.to !== id) });
/** Changes a node and drops lines from paths that no longer exist. */
export function updateNode(flow: Flow, id: string, patch: Partial<FlowNode>): Flow {
  const nodes = flow.nodes.map((x) => (x.id === id ? { ...x, ...patch } : x));
  const node = nodes.find((x) => x.id === id);
  const ports = new Set(node ? portsOf(node).map((p) => p.id) : []);
  return { ...flow, nodes, edges: flow.edges.filter((e) => e.from !== id || ports.has(e.port)) };
}

export interface FlowIssue {
  node?: string;
  message: string;
}
export function validateFlow(flow: Flow): FlowIssue[] {
  const out: FlowIssue[] = [];
  const starts = flow.nodes.filter((x) => x.type === 'start');
  if (starts.length !== 1) out.push({ node: starts[1]?.id, message: starts.length ? 'Keep only one start.' : 'Add a start.' });
  if (!flow.nodes.some((x) => x.type === 'end')) out.push({ message: 'Add an end.' });
  const reached = new Set<string>();
  const queue = starts.map((s) => s.id);
  while (queue.length) {
    const id = queue.pop()!;
    if (reached.has(id)) continue;
    reached.add(id);
    queue.push(...flow.edges.filter((e) => e.from === id).map((e) => e.to));
  }
  for (const node of flow.nodes) {
    const add = (message: string) => out.push({ node: node.id, message });
    if (!node.label.trim()) add(`Name this ${typeInfo(node.type).label.toLowerCase()}.`);
    if (node.type === 'note') continue;
    const name = node.label.trim() || typeInfo(node.type).label;
    if (starts.length && !reached.has(node.id)) add(`"${name}" cannot be reached from the start.`);
    for (const p of portsOf(node)) if (!flow.edges.some((e) => e.from === node.id && e.port === p.id)) add(p.id === 'out' ? `"${name}" leads nowhere.` : `The path "${p.label}" of "${name}" leads nowhere.`);
    if (node.type === 'decision') {
      const b = node.branches ?? [];
      if (b.length < 2) add(`"${name}" needs at least two paths.`);
      if (b.filter((x) => x.fallback).length !== 1) add(`"${name}" needs one path for "everything else".`);
      if (b.some((x) => !x.label.trim())) add(`Name every path of "${name}".`);
      if (new Set(b.map((x) => x.label.trim().toLowerCase())).size < b.length) add(`"${name}" has two paths with the same name.`);
      for (const x of b) if (!x.fallback && !countRules(x.when)) add(`Add a rule to the path "${x.label}" of "${name}".`);
    }
    if (node.type === 'approval' && !node.approver?.trim()) add(`Say who approves "${name}".`);
    if (node.type === 'delay' && !(node.wait && node.wait.amount > 0)) add(`Set how long "${name}" waits.`);
  }
  return out;
}

export interface FlowRun {
  steps: { node: string; port?: string; note: string }[];
  finished: boolean;
}
/** Walks the flow with sample values. Nothing is executed. `approve` answers approvals. */
export function runFlow(flow: Flow, values: Record<string, unknown>, approve: (node: FlowNode) => boolean = () => true): FlowRun {
  const steps: FlowRun['steps'] = [];
  let node = flow.nodes.find((x) => x.type === 'start');
  while (node) {
    if (steps.length >= 200) {
      steps.push({ node: node.id, note: 'Stopped after 200 steps: the flow goes round in circles.' });
      return { steps, finished: false };
    }
    let port = 'out';
    let note: string = typeInfo(node.type).label;
    if (node.type === 'end') return { steps: [...steps, { node: node.id, note: 'Finished' }], finished: true };
    if (node.type === 'decision') {
      const hit = node.branches?.find((b) => !b.fallback && countRules(b.when) > 0 && matchesFilter(b.when, values, flow.fields)) ?? node.branches?.find((b) => b.fallback);
      if (!hit) return { steps: [...steps, { node: node.id, note: 'No path matches.' }], finished: false };
      port = hit.id;
      note = hit.fallback ? `${hit.label}: nothing else matched` : `${hit.label}: ${describeFilter(hit.when, flow.fields)}`;
    } else if (node.type === 'approval') {
      port = approve(node) ? 'approved' : 'rejected';
      note = `${node.approver || 'Someone'} ${port === 'approved' ? 'approves' : 'rejects'}`;
    } else if (node.type === 'delay' && node.wait) note = `Waits ${node.wait.amount} ${node.wait.amount === 1 ? node.wait.unit.slice(0, -1) : node.wait.unit}`;
    steps.push({ node: node.id, port, note });
    const id: string = node.id;
    const next = flow.edges.find((e) => e.from === id && e.port === port);
    node = next && flow.nodes.find((x) => x.id === next.to);
  }
  return { steps, finished: false };
}

const isType = (v: unknown): v is FlowNodeType => NODE_TYPES.some((t) => t.type === v);
const FIELD_TYPES: FilterFieldType[] = ['text', 'number', 'date', 'select', 'boolean'];
const str = (v: unknown, max = 300) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, max) : '');
/** Reads saved or imported JSON. Drops what does not fit; throws only when it is not a flowchart at all. */
export function parseFlow(input: unknown): Flow {
  const v = (typeof input === 'string' ? JSON.parse(input) : input) as Record<string, unknown> | null;
  if (!v || typeof v !== 'object' || !Array.isArray(v.nodes)) throw new Error('This is not a flowchart file.');
  const objects = (a: unknown) => (Array.isArray(a) ? a.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : []);
  const fields = objects(v.fields).flatMap((f): FilterField[] => (str(f.key) && FIELD_TYPES.includes(f.type as FilterFieldType) ? [{ key: str(f.key), label: str(f.label) || str(f.key), type: f.type as FilterFieldType, ...(Array.isArray(f.options) && { options: f.options.map((o) => str(o)) }) }] : []));
  const seen = new Set<string>();
  const nodes = objects(v.nodes).flatMap((r): FlowNode[] => {
    const id = str(r.id);
    if (!id || seen.has(id) || !isType(r.type)) return [];
    seen.add(id);
    const base = newNode(r.type, Number(r.x) || 0, Number(r.y) || 0);
    const wait = r.wait as { amount?: unknown; unit?: unknown } | undefined;
    return [{
      ...base,
      id,
      label: str(r.label, 80),
      ...(str(r.text) && { text: str(r.text) }),
      ...(r.type === 'decision' && { branches: objects(r.branches).map((b, i) => ({ id: str(b.id) || uid('b'), label: str(b.label, 40) || `Path ${i + 1}`, when: normalizeFilter(b.when, fields), ...(b.fallback === true && { fallback: true }) })) }),
      ...(r.type === 'approval' && { approver: str(r.approver, 80) }),
      ...(r.type === 'delay' && { wait: { amount: Math.max(0, Number(wait?.amount) || 0), unit: (['minutes', 'hours', 'days'] as const).find((u) => u === wait?.unit) ?? 'days' } }),
    }];
  });
  let flow: Flow = { version: 1, name: str(v.name, 80) || 'Untitled flow', fields, nodes, edges: [] };
  for (const e of objects(v.edges)) flow = connect(flow, str(e.from), str(e.port) || 'out', str(e.to));
  return flow;
}

export const emptyFlow = (): Flow => {
  const start = newNode('start', 40, 120);
  const end = newNode('end', 360, 120);
  return connect({ version: 1, name: 'Untitled flow', fields: [{ key: 'amount', label: 'Amount', type: 'number' }], nodes: [start, end], edges: [] }, start.id, 'out', end.id);
};

/** A purchase request with three paths. */
export const SAMPLE_FLOW: Flow = parseFlow({
  name: 'Purchase request',
  fields: [
    { key: 'amount', label: 'Amount', type: 'number' },
    { key: 'category', label: 'Category', type: 'select', options: ['Software', 'Travel', 'Furniture'] },
    { key: 'urgent', label: 'Urgent', type: 'boolean' },
  ],
  nodes: [
    { id: 'start', type: 'start', x: 20, y: 160, label: 'Request sent' },
    { id: 'read', type: 'io', x: 270, y: 160, label: 'Read the form', text: 'Amount, category and reason' },
    { id: 'size', type: 'decision', x: 520, y: 130, label: 'How large is it?', branches: [
      { id: 'small', label: 'Small', when: { join: 'and', items: [{ field: 'amount', op: 'lt', value: '5000' }, { join: 'or', not: true, items: [{ field: 'category', op: 'is', value: 'Travel' }] }] } },
      { id: 'large', label: 'Large or urgent', when: { join: 'or', items: [{ field: 'amount', op: 'gt', value: '50000' }, { field: 'urgent', op: 'is', value: 'yes' }] } },
      { id: 'other', label: 'Everything else', when: {}, fallback: true },
    ] },
    { id: 'order', type: 'task', x: 1040, y: 30, label: 'Place the order', text: 'Purchasing team' },
    { id: 'head', type: 'approval', x: 780, y: 330, label: 'Finance approval', approver: 'Finance head' },
    { id: 'lead', type: 'approval', x: 780, y: 130, label: 'Team approval', approver: 'Team lead' },
    { id: 'tell', type: 'io', x: 1040, y: 340, label: 'Send the reason', text: 'Message to the sender' },
    { id: 'wait', type: 'delay', x: 1290, y: 30, label: 'Wait for delivery', wait: { amount: 3, unit: 'days' } },
    { id: 'done', type: 'end', x: 1540, y: 30, label: 'Delivered' },
    { id: 'closed', type: 'end', x: 1290, y: 340, label: 'Closed' },
    { id: 'note', type: 'note', x: 520, y: 20, label: 'Travel always needs approval, even below ₹5,000.' },
  ],
  edges: [
    { from: 'start', to: 'read' }, { from: 'read', to: 'size' }, { from: 'size', port: 'small', to: 'order' }, { from: 'size', port: 'large', to: 'head' }, { from: 'size', port: 'other', to: 'lead' },
    { from: 'lead', port: 'approved', to: 'order' }, { from: 'lead', port: 'rejected', to: 'tell' }, { from: 'head', port: 'approved', to: 'order' }, { from: 'head', port: 'rejected', to: 'tell' },
    { from: 'order', to: 'wait' }, { from: 'wait', to: 'done' }, { from: 'tell', to: 'closed' },
  ],
});
