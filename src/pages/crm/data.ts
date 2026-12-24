/** Sample data for the CRM pages. Leads, deals and follow-ups are shared, so a won deal or a new lead shows on every page. */
import type { StatusTone, Tone } from '@/utilities/tones';
import { createStore, newId } from '@/utilities/store';
import { CLIENTS, day, EMPLOYEES, isoDate, PHONE } from '../business/data';
import { seeded } from '../dashboards/kit';

export const REPS = EMPLOYEES.filter((e) => e.department === 'Sales' || e.name === 'Gopi Ram').map((e) => e.name);
export const SOURCES = ['Website', 'Referral', 'Trade fair', 'Phone call', 'Social media', 'Advert'];
export const LEAD_STATUS = ['New', 'Contacted', 'Qualified', 'Not interested'];
export const LEAD_TONE: Record<string, Tone> = { New: 'info', Contacted: 'warning', Qualified: 'success', 'Not interested': 'secondary' };

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: string;
  status: string;
  owner: string;
  /** 0 to 100: how likely the lead is to buy. */
  score: number;
  value: number;
  added: string;
  notes: string;
}
const PEOPLE = ['Asha Rao', 'Naveen Kumar', 'Fatima Sheikh', 'George Mathew', 'Leela Prasad', 'Suresh Babu', 'Anita Dsouza', 'Vivek Anand', 'Geeta Mishra', 'Omar Farooq', 'Padma Lakshman', 'Yash Thakur', 'Rekha Nair', 'Tarun Bose', 'Usha Pillai', 'Mohan Das'];
const r = seeded(71);
const pick = <T,>(a: readonly T[]) => a[Math.floor(r() * a.length)]!;

export const leads = createStore<Lead[]>(
  PEOPLE.map((name, i) => ({
    id: `l${i + 1}`,
    name,
    company: CLIENTS[i % CLIENTS.length]!,
    email: `${name.toLowerCase().replace(' ', '.')}@yourdomain.com`,
    phone: PHONE,
    source: pick(SOURCES),
    status: LEAD_STATUS[[0, 0, 1, 2, 0, 1, 3, 2][i % 8]!]!,
    owner: REPS[i % REPS.length]!,
    score: Math.round(20 + r() * 78),
    value: Math.round(4 + r() * 60) * 10000,
    added: isoDate(day(-Math.floor(i * 1.6))),
    notes: '',
  })),
);

export type Stage = 'new' | 'meeting' | 'proposal' | 'negotiation' | 'won' | 'lost';
export const STAGES: { id: Stage; title: string; tone: StatusTone; chance: number }[] = [
  { id: 'new', title: 'New', tone: 'info', chance: 10 },
  { id: 'meeting', title: 'Meeting', tone: 'primary', chance: 30 },
  { id: 'proposal', title: 'Proposal sent', tone: 'warning', chance: 50 },
  { id: 'negotiation', title: 'Negotiation', tone: 'secondary', chance: 75 },
  { id: 'won', title: 'Won', tone: 'success', chance: 100 },
  { id: 'lost', title: 'Lost', tone: 'danger', chance: 0 },
];
export const stageById = (id: Stage) => STAGES.find((s) => s.id === id)!;
export interface Deal {
  id: string;
  title: string;
  company: string;
  contact: string;
  value: number;
  stage: Stage;
  owner: string;
  /** Expected closing date, YYYY-MM-DD. */
  close: string;
  lostReason?: string;
}
const DEALS: [string, Stage, number, number][] = [
  ['Festive gift boxes', 'new', 320000, 24], ['Office stationery, one year', 'new', 180000, 30], ['Uniforms for 400 staff', 'new', 540000, 41],
  ['Hotel linen order', 'meeting', 760000, 18], ['Corporate hampers', 'meeting', 420000, 12], ['School kits', 'proposal', 890000, 9], ['Clinic furniture', 'proposal', 640000, -2],
  ['Cafe crockery', 'negotiation', 275000, 5], ['Warehouse shelving', 'negotiation', 1120000, 7], ['Wedding return gifts', 'won', 350000, -6], ['Spice gift sets', 'won', 210000, -11], ['Showroom lighting', 'lost', 480000, -9],
];
export const deals = createStore<Deal[]>(
  DEALS.map(([title, stage, value, close], i) => ({
    id: `d${i + 1}`, title, stage, value, company: CLIENTS[(i * 3) % CLIENTS.length]!, contact: PEOPLE[i]!, owner: REPS[i % REPS.length]!, close: isoDate(day(close)), ...(stage === 'lost' && { lostReason: 'Price' }),
  })),
);
export const LOST_REASONS = ['Price', 'Chose another supplier', 'No budget', 'No reply', 'Timing'];

export type FollowUpKind = 'Call' | 'Email' | 'Meeting' | 'Visit';
export const KIND_ICON: Record<FollowUpKind, string> = { Call: 'phone', Email: 'mail', Meeting: 'users', Visit: 'map-pin' };
export interface FollowUp {
  id: string;
  kind: FollowUpKind;
  subject: string;
  contact: string;
  company: string;
  due: string;
  time: string;
  owner: string;
  done: boolean;
  outcome?: string;
}
const UPS: [FollowUpKind, string, number, string][] = [
  ['Call', 'Ask for a decision on the proposal', -2, '11:00'], ['Email', 'Send the revised price list', -1, '16:00'], ['Call', 'First call after the trade fair', 0, '10:30'], ['Meeting', 'Show the sample hamper', 0, '14:00'],
  ['Email', 'Share delivery dates', 0, '17:00'], ['Visit', 'Measure the showroom', 1, '11:30'], ['Call', 'Confirm the order quantity', 2, '12:00'], ['Meeting', 'Yearly contract review', 4, '15:00'], ['Call', 'Check if the delivery went well', 6, '10:00'],
];
export const followUps = createStore<FollowUp[]>(
  UPS.map(([kind, subject, due, time], i) => ({ id: `f${i + 1}`, kind, subject, due: isoDate(day(due)), time, contact: PEOPLE[i]!, company: CLIENTS[(i * 3) % CLIENTS.length]!, owner: REPS[i % REPS.length]!, done: false })),
);

/** Opens a deal for a lead and marks the lead as qualified. */
export function convertLead(l: Lead): Deal {
  const deal: Deal = { id: newId('d'), title: `${l.company} enquiry`, company: l.company, contact: l.name, value: l.value, stage: 'new', owner: l.owner, close: isoDate(day(30)) };
  deals.set((all) => [deal, ...all]);
  leads.set((all) => all.map((x) => (x.id === l.id ? { ...x, status: 'Qualified' } : x)));
  return deal;
}
