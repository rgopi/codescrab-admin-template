import { createStore, newId, readArray } from '@/utilities/store';
import { currentUser } from './session';

export type AuditArea = 'Sign-in' | 'Users' | 'API keys' | 'Webhooks' | 'Billing' | 'Settings' | 'Data';
export type AuditLevel = 'info' | 'warning' | 'danger';
export interface AuditEntry {
  id: string;
  /** ISO date and time. */
  at: string;
  who: string;
  area: AuditArea;
  /** What happened, such as "Created an API key". */
  action: string;
  /** What it happened to, such as the name of the key. */
  target: string;
  level: AuditLevel;
  ip: string;
  device: string;
  /** Changed values: name, before, after. */
  changes?: [name: string, before: string, after: string][];
}

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();
const SAMPLE: [number, string, AuditArea, string, string, AuditLevel, AuditEntry['changes']?][] = [
  [18, 'Meera Iyer', 'Sign-in', 'Signed in', 'Web app', 'info'],
  [64, 'Arjun Nair', 'Settings', 'Changed the tax settings', 'GST', 'warning', [['Default rate', '12%', '18%']]],
  [130, 'Unknown', 'Sign-in', 'Wrong password, 5 times', 'priya@yourdomain.com', 'danger'],
  [210, 'Priya Sharma', 'Data', 'Exported customers', '1,204 rows as CSV', 'warning'],
  [380, 'Gopi Ram', 'Users', 'Changed a role', 'Rohan Mehta', 'warning', [['Role', 'Support', 'Manager']]],
  [900, 'Gopi Ram', 'Billing', 'Paid an invoice', 'INV-2026-11', 'info'],
  [1500, 'Kabir Singh', 'Sign-in', 'Turned on two-step sign-in', 'Own account', 'info', [['Two-step sign-in', 'Off', 'On']]],
  [1620, 'Meera Iyer', 'Data', 'Deleted products', '3 products', 'danger'],
  [2900, 'Gopi Ram', 'Users', 'Invited a person', 'neha@yourdomain.com', 'info'],
  [4400, 'Arjun Nair', 'Settings', 'Changed the store address', 'Head office', 'info', [['City', 'Pune', 'Bengaluru']]],
  [5900, 'Ananya Rao', 'Sign-in', 'Signed in from a new device', 'Phone', 'warning'],
  [7300, 'Gopi Ram', 'Users', 'Removed a person', 'temp@yourdomain.com', 'danger'],
];
const DEVICES = ['Chrome on Windows', 'Safari on Mac', 'Chrome on Android', 'Firefox on Linux'];

/**
 * What people did, newest first. Kept in this browser as a demo.
 * A real audit log must be written by your server, where nobody can change it.
 */
export const auditLog = createStore<AuditEntry[]>(
  SAMPLE.map(([m, who, area, action, target, level, changes], i) => ({ id: `au${i}`, at: ago(m), who, area, action, target, level, changes, ip: `203.0.113.${10 + i * 7}`, device: DEVICES[i % DEVICES.length]! })),
  { key: 'codescrab:audit', read: readArray<AuditEntry>((e) => typeof e.at === 'string' && typeof e.action === 'string' && typeof e.area === 'string') },
);
const LIMIT = 500;

/** Adds an entry for the signed-in user. */
export function audit(area: AuditArea, action: string, target: string, { level = 'info', changes }: { level?: AuditLevel; changes?: AuditEntry['changes'] } = {}) {
  auditLog.set((all) => [{ id: newId('au'), at: new Date().toISOString(), who: currentUser.name, area, action, target, level, changes, ip: 'This device', device: 'This browser' }, ...all].slice(0, LIMIT));
}
