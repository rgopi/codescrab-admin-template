/**
 * Sample business data shared by the Business pages, with a small store for
 * the records that link to each other (projects, tasks, billing documents).
 * Replace with your API.
 */
import { useSyncExternalStore } from 'react';

const seeded = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const rnd = seeded(4242);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]!;
const int = (a: number, b: number) => Math.floor(a + rnd() * (b - a + 1));
/** Sample dates are counted from the real today, so the demo never looks old. */
const TODAY = new Date(new Date().setHours(0, 0, 0, 0));
export const day = (offset: number) => new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + offset);
/** Days between the demo's "today" and a yyyy-mm-dd date; the inverse of isoDate(day(n)). */
export const dayOffset = (iso: string) => Math.round((+new Date(`${iso}T00:00:00`) - +TODAY) / 86_400_000);
/** yyyy-mm-dd in local time (toISOString would shift the day in IST). */
export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fmt = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const mail = (n: string) => `${n.toLowerCase().replace(/[^a-z]+/g, '.')}@yourdomain.com`;
export const PHONE = '+91 9876XXXXXX';

export const COMPANIES = [
  { id: 'c1', name: 'Your Company/Business Name', type: 'Head office', industry: 'Retail and e-commerce', city: 'Bengaluru', state: 'Karnataka', gstin: '29ABCDE1234F1Z5', employees: 148, status: 'Active', founded: '2018' },
  { id: 'c2', name: 'Your Company Logistics', type: 'Subsidiary', industry: 'Warehousing', city: 'Bhiwandi', state: 'Maharashtra', gstin: '27ABCDE1234F1Z9', employees: 62, status: 'Active', founded: '2021' },
  { id: 'c3', name: 'Your Company Studio', type: 'Subsidiary', industry: 'Design and content', city: 'Pune', state: 'Maharashtra', gstin: '27ABCDE1234F2Z8', employees: 24, status: 'Active', founded: '2022' },
  { id: 'c4', name: 'Your Company North', type: 'Branch', industry: 'Retail and e-commerce', city: 'Gurugram', state: 'Haryana', gstin: '06ABCDE1234F1Z3', employees: 31, status: 'Active', founded: '2023' },
  { id: 'c5', name: 'Your Company South', type: 'Branch', industry: 'Retail and e-commerce', city: 'Chennai', state: 'Tamil Nadu', gstin: '33ABCDE1234F1Z1', employees: 27, status: 'Active', founded: '2024' },
  { id: 'c6', name: 'Your Company Foundation', type: 'Trust', industry: 'Non-profit', city: 'Bengaluru', state: 'Karnataka', gstin: '—', employees: 4, status: 'Dormant', founded: '2025' },
];

export const DEPARTMENTS = ['Engineering', 'Design', 'Marketing', 'Sales', 'Operations', 'Finance', 'People', 'Support'] as const;
export type Department = (typeof DEPARTMENTS)[number];
const TITLES: Record<Department, string[]> = {
  Engineering: ['Engineering manager', 'Senior engineer', 'Frontend engineer', 'Backend engineer', 'QA engineer'],
  Design: ['Design lead', 'Product designer', 'Visual designer'],
  Marketing: ['Marketing head', 'Content writer', 'Performance marketer'],
  Sales: ['Sales head', 'Account executive', 'Inside sales'],
  Operations: ['Operations head', 'Warehouse lead', 'Supply planner'],
  Finance: ['Finance controller', 'Accountant'],
  People: ['People partner', 'Recruiter'],
  Support: ['Support lead', 'Support associate'],
};
const NAMES = [
  'Gopi Ram', 'Meera Iyer', 'Arjun Nair', 'Ishita Banerjee', 'Kabir Singh', 'Ananya Rao', 'Rohan Mehta', 'Priya Sharma', 'Vikram Reddy', 'Sneha Kulkarni', 'Aditya Joshi', 'Pooja Nambiar',
  'Rahul Verma', 'Divya Menon', 'Karthik Subramanian', 'Neha Gupta', 'Siddharth Bose', 'Kavya Pillai', 'Manish Agarwal', 'Ritika Chawla', 'Harish Gowda', 'Tanvi Desai', 'Imran Qureshi', 'Lakshmi Krishnan',
  'Nikhil Patil', 'Aisha Khan', 'Sanjay Bhatt', 'Deepa Hegde', 'Varun Malhotra', 'Shruti Saxena', 'Farhan Ali', 'Nandini Das',
];
export type EmployeeStatus = 'Active' | 'On leave' | 'Notice period' | 'Probation';
export interface Employee {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  department: Department;
  title: string;
  location: string;
  type: 'Full-time' | 'Contract' | 'Intern';
  status: EmployeeStatus;
  joined: string;
  ctc: number;
  manager: string;
}
export const EMPLOYEES: Employee[] = NAMES.map((name, i) => {
  const department = i === 0 ? 'Operations' : DEPARTMENTS[i % DEPARTMENTS.length]!;
  const titles = TITLES[department];
  const head = i < DEPARTMENTS.length;
  return {
    id: `e${i + 1}`,
    code: `YC-${String(1001 + i)}`,
    name,
    email: i === 0 ? 'gopi@yourdomain.com' : mail(name),
    phone: PHONE,
    department,
    title: i === 0 ? 'Chief operating officer' : head ? titles[0]! : pick(titles.slice(1)),
    location: pick(['Bengaluru', 'Bengaluru', 'Pune', 'Gurugram', 'Chennai', 'Remote']),
    type: i > 28 ? 'Intern' : i % 9 === 5 ? 'Contract' : 'Full-time',
    status: i % 11 === 4 ? 'On leave' : i % 13 === 7 ? 'Notice period' : i > 26 ? 'Probation' : 'Active',
    joined: fmt(day(-int(60, 2400))),
    ctc: i === 0 ? 4200000 : head ? int(28, 45) * 100000 : int(6, 24) * 100000,
    manager: head || i === 0 ? 'Gopi Ram' : NAMES[i % DEPARTMENTS.length]!,
  };
});
export const deptHead = (d: Department) => EMPLOYEES.find((e) => e.department === d && e.manager === 'Gopi Ram' && e.name !== 'Gopi Ram')?.name ?? 'Gopi Ram';

export const TEAMS = [
  { id: 't1', name: 'Storefront', department: 'Engineering', lead: 'Arjun Nair', focus: 'Website, checkout and mobile web', members: ['e3', 'e11', 'e19', 'e27', 'e2'] },
  { id: 't2', name: 'Growth', department: 'Marketing', lead: 'Ishita Banerjee', focus: 'Campaigns, SEO and partnerships', members: ['e4', 'e12', 'e20', 'e28'] },
  { id: 't3', name: 'Fulfilment', department: 'Operations', lead: 'Gopi Ram', focus: 'Warehouses, couriers and returns', members: ['e1', 'e6', 'e14', 'e22', 'e30'] },
  { id: 't4', name: 'Customer care', department: 'Support', lead: 'Pooja Nambiar', focus: 'Tickets, chat and WhatsApp', members: ['e8', 'e16', 'e24', 'e32'] },
  { id: 't5', name: 'Brand studio', department: 'Design', lead: 'Meera Iyer', focus: 'Photography, packaging, design system', members: ['e2', 'e10', 'e18', 'e26'] },
  { id: 't6', name: 'B2B sales', department: 'Sales', lead: 'Kabir Singh', focus: 'Wholesale and corporate gifting', members: ['e5', 'e13', 'e21', 'e29'] },
];

export const CLIENTS = ['Sunrise Gifting Desk', 'Bloom Weddings', 'Kerala Spice Board Store', 'Urban Nest Interiors', 'Bright Minds School', 'Chai Corner Cafés', 'Hyderabad Hotels Group', 'Nexa Corporate Services', 'Mumbai Marathon Expo', 'Jaipur Craft Collective', 'GreenLeaf Co-op', 'Startup Hub Pune'];
export const VENDORS = ['Pixel Print House', 'CloudNine Hosting', 'Swift Couriers', 'ShipFast Logistics', 'BrightAds Agency', 'Lens & Light Studio', 'OfficeKart Supplies', 'SafeGuard Security', 'TaxEase Consultants', 'CleanCo Facility'];
export const SUPPLIERS = ['Indigo Looms Jaipur', 'Channapatna Toy Works', 'Moradabad Brassware', 'Kanchipuram Silk Weavers', 'Assam Tea Estates', 'Kutch Embroidery Guild', 'Khurja Pottery', 'Coimbatore Cotton Mills', 'Saharanpur Woodcraft', 'Bhagalpur Silk House'];

/* -------------------------------------------------------------------- projects */

export type ProjectStatus = 'Planning' | 'In progress' | 'On hold' | 'Completed' | 'At risk';
export interface Project {
  id: string;
  name: string;
  client: string;
  manager: string;
  team: string[];
  start: string;
  due: string;
  /** Days from today to the start (negative = already started). Used by the Gantt chart. */
  startIn?: number;
  dueIn: number;
  budget: number;
  spent: number;
  progress: number;
  status: ProjectStatus;
  priority: 'Low' | 'Medium' | 'High';
  description: string;
}
const PROJ: [string, string, ProjectStatus, number][] = [
  ['Website redesign', 'Internal', 'In progress', 64],
  ['Diwali corporate gifting', 'Sunrise Gifting Desk', 'Completed', 100],
  ['Warehouse automation', 'Internal', 'At risk', 38],
  ['Wedding favours collection', 'Bloom Weddings', 'In progress', 52],
  ['Mobile app MVP', 'Internal', 'Planning', 8],
  ['Hotel amenity kits', 'Hyderabad Hotels Group', 'In progress', 71],
  ['School annual day merch', 'Bright Minds School', 'On hold', 25],
  ['Marathon expo stall', 'Mumbai Marathon Expo', 'In progress', 44],
  ['Craft collective onboarding', 'Jaipur Craft Collective', 'Completed', 100],
  ['GST e-invoicing rollout', 'Internal', 'In progress', 82],
];
const initialProjects: Project[] = PROJ.map(([name, client, status, progress], i) => {
  const dueIn = status === 'Completed' ? -int(5, 40) : int(-6, 90);
  const budget = int(4, 60) * 50000;
  const startIn = dueIn - int(60, 180);
  return {
    id: `pr${i + 1}`,
    name,
    client,
    manager: EMPLOYEES[[0, 2, 1, 4, 10][i % 5]!]!.name,
    team: EMPLOYEES.filter((_, k) => (k + i) % 6 === 0).slice(0, 5).map((e) => e.id),
    start: fmt(day(startIn)),
    due: fmt(day(dueIn)),
    startIn,
    dueIn,
    budget,
    spent: Math.round(budget * Math.min(1.15, progress / 100 + (status === 'At risk' ? 0.35 : rnd() * 0.15))),
    progress,
    status,
    priority: status === 'At risk' ? 'High' : pick(['Low', 'Medium', 'Medium', 'High'] as const),
    description: `${name} for ${client === 'Internal' ? 'our own team' : client}. Scope, milestones and owners are tracked in tasks.`,
  };
});

export type TaskStatus = 'todo' | 'doing' | 'review' | 'done';
export const TASK_STATUS: Record<TaskStatus, string> = { todo: 'To do', doing: 'In progress', review: 'In review', done: 'Done' };
export interface Task {
  id: string;
  title: string;
  projectId: string;
  assignee: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  dueIn: number;
  estimate: number;
  labels: string[];
  description?: string;
  /** Last change in ms; saveTask() sets it. */
  updatedAt?: number;
}
const VERBS = ['Draft', 'Review', 'Finalise', 'Set up', 'Test', 'Design', 'Plan', 'Order', 'Ship', 'Document'];
const THINGS = ['vendor shortlist', 'packaging mock-ups', 'budget sheet', 'launch checklist', 'API integration', 'homepage banner', 'pricing table', 'QA test plan', 'client presentation', 'courier contract', 'photo shoot', 'invoice template'];
const NOTES = ['Share the first version with the team before the weekly review.', 'Check the numbers with Finance and note every change.', 'Use the approved template and keep the old copy for reference.', 'Confirm dates with the vendor, then update the project plan.', 'Collect feedback from two people outside the team.'];
const initialTasks: Task[] = Array.from({ length: 42 }, (_, i) => {
  const p = initialProjects[i % initialProjects.length]!;
  const status: TaskStatus = p.status === 'Completed' ? 'done' : pick(['todo', 'todo', 'doing', 'doing', 'review', 'done'] as const);
  return {
    id: `tk${i + 1}`,
    title: `${VERBS[i % VERBS.length]} ${THINGS[(i * 5) % THINGS.length]}`,
    projectId: p.id,
    assignee: EMPLOYEES[(i * 7) % EMPLOYEES.length]!.name,
    status,
    priority: pick(['low', 'medium', 'medium', 'high', 'urgent'] as const),
    dueIn: status === 'done' ? -int(1, 30) : int(-4, 30),
    estimate: int(1, 16),
    labels: [pick(['Design', 'Dev', 'Ops', 'Finance', 'Content'])],
    description: `${NOTES[i % NOTES.length]} Part of ${p.name}.`,
    // Spread over the past days, in an order unrelated to the list.
    updatedAt: +TODAY - ((i * 17) % 42) * 5 * 3600_000,
  };
});

/* ------------------------------------------------------------ billing documents */

export type DocKind = 'invoice' | 'quotation' | 'po';
export interface DocLine {
  id: string;
  item: string;
  qty: number;
  rate: number;
  gst: number;
}
export interface BillingDoc {
  id: string;
  kind: DocKind;
  number: string;
  party: string;
  date: string;
  dueIn: number;
  status: string;
  lines: DocLine[];
  notes: string;
  /** Inter-state supply: IGST instead of CGST + SGST. */
  interState: boolean;
}
export const DOC_STATUS: Record<DocKind, string[]> = {
  invoice: ['Draft', 'Sent', 'Paid', 'Partly paid', 'Overdue', 'Cancelled'],
  quotation: ['Draft', 'Sent', 'Accepted', 'Declined', 'Expired'],
  po: ['Draft', 'Sent', 'Confirmed', 'Received', 'Cancelled'],
};
export const DOC_TONE: Record<string, 'secondary' | 'info' | 'success' | 'warning' | 'danger' | 'primary'> = {
  Draft: 'secondary', Sent: 'info', Paid: 'success', 'Partly paid': 'warning', Overdue: 'danger', Cancelled: 'secondary',
  Accepted: 'success', Declined: 'danger', Expired: 'warning', Confirmed: 'primary', Received: 'success',
};
const SERVICES = [['Corporate gift hamper', 2499, 12], ['Custom packaging design', 18000, 18], ['Brand photo shoot (half day)', 35000, 18], ['Handloom cotton kurta', 1299, 5], ['Brass diya set', 899, 12], ['Website maintenance (month)', 25000, 18], ['Silk stole', 3499, 5], ['Courier charges', 120, 18]] as const;
const docLines = (n: number): DocLine[] =>
  Array.from({ length: n }, (_, k) => {
    const s = pick(SERVICES);
    return { id: `l${k}`, item: s[0], qty: s[1] > 10000 ? 1 : int(5, 120), rate: s[1], gst: s[2] };
  });
const makeDocs = (kind: DocKind, prefix: string, parties: string[], n: number): BillingDoc[] =>
  Array.from({ length: n }, (_, i) => {
    const age = i * 4 + int(0, 3);
    const statuses = DOC_STATUS[kind];
    let status = statuses[1 + (i % (statuses.length - 1))]!;
    if (i < 2) status = 'Draft';
    if (kind === 'invoice' && status === 'Overdue' && age < 30) status = 'Sent';
    return {
      id: `${kind}${i + 1}`,
      kind,
      number: `${prefix}-${2026}-${String(148 - i).padStart(4, '0')}`,
      party: parties[i % parties.length]!,
      date: fmt(day(-age)),
      dueIn: 30 - age,
      status,
      lines: docLines(int(1, 4)),
      notes: kind === 'po' ? 'Deliver to the Bhiwandi warehouse. Quote the PO number on your invoice.' : 'Payment by bank transfer or UPI within 30 days. Thank you for your business.',
      interState: i % 3 === 0,
    };
  });

export function docTotals(d: Pick<BillingDoc, 'lines' | 'interState'>) {
  const sub = d.lines.reduce((a, l) => a + l.qty * l.rate, 0);
  const tax = d.lines.reduce((a, l) => a + (l.qty * l.rate * l.gst) / 100, 0);
  return { sub, tax, cgst: d.interState ? 0 : tax / 2, sgst: d.interState ? 0 : tax / 2, igst: d.interState ? tax : 0, total: Math.round(sub + tax) };
}

/* ----------------------------------------------------------------------- store */

let state = {
  projects: initialProjects,
  tasks: initialTasks,
  docs: [...makeDocs('invoice', 'INV', CLIENTS, 22), ...makeDocs('quotation', 'QT', CLIENTS, 14), ...makeDocs('po', 'PO', SUPPLIERS, 16)],
};
type State = typeof state;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const set = (p: Partial<State>) => {
  state = { ...state, ...p };
  listeners.forEach((l) => l());
};
const upsert = <T extends { id: string }>(list: T[], item: T) => (list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]);

export const biz = {
  saveProject: (p: Project) => set({ projects: upsert(state.projects, p) }),
  removeProject: (id: string) => set({ projects: state.projects.filter((p) => p.id !== id), tasks: state.tasks.filter((t) => t.projectId !== id) }),
  saveTask: (t: Task) => set({ tasks: upsert(state.tasks, { ...t, updatedAt: Date.now() }) }),
  setTasks: (tasks: Task[]) => set({ tasks }),
  removeTasks: (ids: string[]) => set({ tasks: state.tasks.filter((t) => !ids.includes(t.id)) }),
  saveDoc: (d: BillingDoc) => set({ docs: upsert(state.docs, d) }),
  removeDocs: (ids: string[]) => set({ docs: state.docs.filter((d) => !ids.includes(d.id)) }),
  nextNumber: (kind: DocKind) => {
    const prefix = kind === 'invoice' ? 'INV' : kind === 'quotation' ? 'QT' : 'PO';
    const max = Math.max(0, ...state.docs.filter((d) => d.kind === kind).map((d) => Number(d.number.split('-').pop())));
    return `${prefix}-2026-${String(max + 1).padStart(4, '0')}`;
  },
  newId: (p: string) => `${p}${Date.now().toString(36)}`,
};
const sel = <K extends keyof State>(k: K) => () => state[k];
export const useProjects = () => useSyncExternalStore(subscribe, sel('projects'));
export const useTasks = () => useSyncExternalStore(subscribe, sel('tasks'));
export const useDocs = () => useSyncExternalStore(subscribe, sel('docs'));

export const PROJECT_TONE = { Planning: 'secondary', 'In progress': 'info', 'On hold': 'warning', Completed: 'success', 'At risk': 'danger' } as const;
export const EMPLOYEE_TONE = { Active: 'success', 'On leave': 'warning', 'Notice period': 'danger', Probation: 'info' } as const;
export const dueLabel = (n: number) => (n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n < 0 ? `${-n} days ago` : `In ${n} days`);
