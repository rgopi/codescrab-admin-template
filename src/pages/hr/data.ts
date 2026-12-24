/** Sample data for the HR pages. Attendance, leave and payroll share it: approved unpaid leave lowers the salary. */
import type { Tone } from '@/utilities/tones';
import { createStore } from '@/utilities/store';
import type { OrgNode } from '@/plugins/orgchart/tree';
import { day, DEPARTMENTS, EMPLOYEES, isoDate } from '../business/data';
import { seeded } from '../dashboards/kit';

export type Mark = 'P' | 'H' | 'R' | 'L' | 'A';
export const MARKS: Record<Mark, { label: string; tone: Tone }> = {
  P: { label: 'Present', tone: 'success' },
  R: { label: 'Remote', tone: 'info' },
  H: { label: 'Half day', tone: 'warning' },
  L: { label: 'Leave', tone: 'secondary' },
  A: { label: 'Absent', tone: 'danger' },
};
/** Changes made by hand, keyed by "employee:date". The rest is worked out below. */
export const markEdits = createStore<Record<string, Mark>>({});
export const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

export type LeaveKind = 'Casual' | 'Sick' | 'Earned' | 'Unpaid';
export const LEAVE_DAYS: Record<LeaveKind, number> = { Casual: 12, Sick: 10, Earned: 18, Unpaid: 0 };
export type LeaveStatus = 'Waiting' | 'Approved' | 'Rejected';
export const LEAVE_TONE: Record<LeaveStatus, Tone> = { Waiting: 'warning', Approved: 'success', Rejected: 'danger' };
export interface Leave {
  id: string;
  employeeId: string;
  kind: LeaveKind;
  /** YYYY-MM-DD, both days included. */
  from: string;
  to: string;
  reason: string;
  status: LeaveStatus;
  note?: string;
}
const L: [string, LeaveKind, number, number, string, LeaveStatus][] = [
  ['e3', 'Casual', 3, 5, 'Family wedding in Kochi', 'Waiting'], ['e8', 'Sick', 0, 1, 'Fever', 'Waiting'], ['e14', 'Earned', 9, 16, 'Trip to Ladakh', 'Waiting'], ['e19', 'Unpaid', -6, -4, 'Moving house', 'Approved'],
  ['e5', 'Casual', -2, 1, 'Parents visiting', 'Approved'], ['e1', 'Earned', -40, -36, 'Holiday', 'Approved'], ['e22', 'Sick', -12, -11, 'Dental surgery', 'Approved'], ['e10', 'Casual', -9, -9, 'Personal work', 'Rejected'], ['e27', 'Earned', 20, 24, 'Pongal at home', 'Waiting'],
];
export const leaves = createStore<Leave[]>(L.map(([employeeId, kind, from, to, reason, status], i) => ({ id: `lv${i + 1}`, employeeId, kind, from: isoDate(day(from)), to: isoDate(day(to)), reason, status })));

/** Working days in a range, without Saturdays and Sundays. */
export function workingDays(from: string, to: string): number {
  let n = 0;
  for (const d = new Date(`${from}T00:00:00`), end = new Date(`${to}T00:00:00`); d <= end; d.setDate(d.getDate() + 1)) if (!isWeekend(d)) n++;
  return n;
}
export const leaveUsed = (all: Leave[], employeeId: string, kind: LeaveKind) => all.filter((l) => l.employeeId === employeeId && l.kind === kind && l.status === 'Approved').reduce((n, l) => n + workingDays(l.from, l.to), 0);

/** Attendance on a day: an edit first, then approved leave, then a sample value. Nothing for weekends and days to come. */
export function markOf(employeeId: string, d: Date, edits: Record<string, Mark>, allLeaves: Leave[]): Mark | undefined {
  const iso = isoDate(d);
  if (edits[`${employeeId}:${iso}`]) return edits[`${employeeId}:${iso}`];
  if (isWeekend(d) || d > day(0)) return undefined;
  if (allLeaves.some((l) => l.employeeId === employeeId && l.status === 'Approved' && l.from <= iso && iso <= l.to)) return 'L';
  const x = seeded(Number(employeeId.slice(1)) * 397 + d.getDate() * 31 + d.getMonth() * 7)();
  return x < 0.8 ? 'P' : x < 0.93 ? 'R' : x < 0.97 ? 'H' : 'A';
}
/** Days that are not paid in a month: absences, half days and unpaid leave. */
export function unpaidDays(employeeId: string, year: number, month: number, edits: Record<string, Mark>, allLeaves: Leave[]): number {
  let n = 0;
  for (let i = 1, end = new Date(year, month + 1, 0).getDate(); i <= end; i++) {
    const d = new Date(year, month, i);
    const m = markOf(employeeId, d, edits, allLeaves);
    if (m === 'A') n += 1;
    else if (m === 'H') n += 0.5;
    else if (m === 'L' && allLeaves.some((l) => l.employeeId === employeeId && l.kind === 'Unpaid' && l.status === 'Approved' && l.from <= isoDate(d) && isoDate(d) <= l.to)) n += 1;
  }
  return n;
}

/** Reporting lines from the employee list. */
export const orgTree = createStore<OrgNode>(
  (() => {
    const node = (e: (typeof EMPLOYEES)[number]): OrgNode => ({ id: e.id, name: e.name, title: e.title, department: e.department, children: e.id === 'e1' ? [] : EMPLOYEES.filter((x) => x.manager === e.name && x.id !== e.id).map(node) });
    const top = EMPLOYEES[0]!;
    return { ...node(top), children: EMPLOYEES.filter((e) => e.manager === top.name && e.id !== top.id).map(node) };
  })(),
);

export type HireStage = 'applied' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';
export interface Candidate {
  id: string;
  name: string;
  job: string;
  stage: HireStage;
  rating: number;
  experience: number;
  source: string;
  email: string;
  notes: string;
}
export const JOBS = createStore([
  { id: 'j1', title: 'Frontend engineer', department: DEPARTMENTS[0] as string, location: 'Bengaluru', type: 'Full-time', openings: 2, status: 'Open' },
  { id: 'j2', title: 'Product designer', department: 'Design', location: 'Pune', type: 'Full-time', openings: 1, status: 'Open' },
  { id: 'j3', title: 'Support associate', department: 'Support', location: 'Remote', type: 'Contract', openings: 3, status: 'Open' },
  { id: 'j4', title: 'Accountant', department: 'Finance', location: 'Bengaluru', type: 'Full-time', openings: 1, status: 'Paused' },
]);
const C: [string, number, HireStage, number, number][] = [
  ['Tara Fernandes', 0, 'applied', 0, 3], ['Rishi Kapoor Das', 0, 'applied', 0, 5], ['Jaya Raman', 2, 'applied', 0, 1], ['Akash Tiwari', 0, 'screening', 3, 4], ['Mira Sen', 1, 'screening', 4, 6], ['Zoya Mirza', 0, 'interview', 5, 7],
  ['Prakash Shetty', 2, 'interview', 3, 2], ['Ela Joseph', 1, 'offer', 5, 8], ['Dinesh Pai', 2, 'hired', 4, 3], ['Hema Lal', 3, 'rejected', 2, 1],
];
export const candidates = createStore<Candidate[]>(C.map(([name, j, stage, rating, experience], i) => ({ id: `cn${i + 1}`, name, job: JOBS.get()[j]!.title, stage, rating, experience, source: ['Job board', 'Referral', 'Website'][i % 3]!, email: `${name.toLowerCase().replace(/ /g, '.')}@yourdomain.com`, notes: '' })));
