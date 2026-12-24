/**
 * Sample users, groups, roles and permissions, kept in a small in-memory
 * store so changes on one page (suspend, change role) show on the others.
 * Replace the store with your API.
 */
import { useSyncExternalStore } from 'react';
import { setPermissions, type RoleId } from '@/services/access';

export { ACTIONS, DEFAULT_PERMISSIONS, MODULES, ROLES, roleById, usePermissions, type Action, type ModuleId, type PermissionSet, type Role, type RoleId } from '@/services/access';

export type UserStatus = 'Active' | 'Invited' | 'Suspended';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  role: RoleId;
  groups: string[];
  status: UserStatus;
  city: string;
  joined: string;
  lastActive: string;
  twoFactor: boolean;
  presence: 'online' | 'away' | 'busy' | 'offline';
}

export interface Group {
  id: string;
  name: string;
  description: string;
  icon: string;
  tone: 'primary' | 'success' | 'warning' | 'info' | 'danger' | 'secondary';
}
export const GROUPS: Group[] = [
  { id: 'leadership', name: 'Leadership', description: 'Founders and department heads.', icon: 'crown', tone: 'warning' },
  { id: 'engineering', name: 'Engineering', description: 'Web, mobile and platform teams.', icon: 'code', tone: 'primary' },
  { id: 'sales', name: 'Sales, North and West', description: 'Account executives for Delhi NCR, Mumbai and Pune.', icon: 'trophy', tone: 'success' },
  { id: 'support', name: 'Customer support', description: 'Ticket and WhatsApp support, 9 AM to 9 PM.', icon: 'help', tone: 'info' },
  { id: 'finance', name: 'Finance and GST', description: 'Accounts, payroll and tax filing.', icon: 'rupee', tone: 'success' },
  { id: 'marketing', name: 'Marketing', description: 'Campaigns, social media and content.', icon: 'megaphone', tone: 'danger' },
  { id: 'warehouse', name: 'Warehouse, Bhiwandi', description: 'Inventory, packing and dispatch.', icon: 'warehouse', tone: 'secondary' },
];

const PEOPLE: [string, string, string, RoleId, string[], string][] = [
  ['Gopi Ram', 'Head of Operations', 'Operations', 'admin', ['leadership'], 'Bengaluru'],
  ['Rohan Mehta', 'Engineering Manager', 'Engineering', 'manager', ['engineering', 'leadership'], 'Pune'],
  ['Priya Nair', 'Senior Frontend Engineer', 'Engineering', 'editor', ['engineering'], 'Kochi'],
  ['Arjun Reddy', 'Account Executive', 'Sales', 'manager', ['sales'], 'Hyderabad'],
  ['Sana Ali', 'Support Lead', 'Support', 'support', ['support'], 'Lucknow'],
  ['Vikram Singh', 'Finance Controller', 'Finance', 'finance', ['finance', 'leadership'], 'New Delhi'],
  ['Meera Iyer', 'Content Strategist', 'Marketing', 'editor', ['marketing'], 'Chennai'],
  ['Karan Patel', 'Warehouse Supervisor', 'Operations', 'viewer', ['warehouse'], 'Bhiwandi'],
  ['Divya Krishnan', 'Support Agent', 'Support', 'support', ['support'], 'Coimbatore'],
  ['Aditya Joshi', 'Backend Engineer', 'Engineering', 'editor', ['engineering'], 'Pune'],
  ['Neha Gupta', 'Marketing Manager', 'Marketing', 'manager', ['marketing', 'leadership'], 'Gurugram'],
  ['Farhan Qureshi', 'Accountant', 'Finance', 'finance', ['finance'], 'Mumbai'],
  ['Ishita Banerjee', 'Product Designer', 'Engineering', 'editor', ['engineering'], 'Kolkata'],
  ['Gurpreet Kaur', 'Sales Executive', 'Sales', 'viewer', ['sales'], 'Chandigarh'],
  ['Rahul Verma', 'DevOps Engineer', 'Engineering', 'manager', ['engineering'], 'Noida'],
  ['Kavya Reddy', 'Support Agent', 'Support', 'support', ['support'], 'Visakhapatnam'],
  ['Siddharth Rao', 'Data Analyst', 'Operations', 'viewer', [], 'Mysuru'],
  ['Pooja Desai', 'Social Media Executive', 'Marketing', 'editor', ['marketing'], 'Ahmedabad'],
  ['Ajay Pandey', 'Support Agent', 'Support', 'support', ['support'], 'Patna'],
  ['Lakshmi Menon', 'HR Business Partner', 'People', 'manager', ['leadership'], 'Thiruvananthapuram'],
  ['Nikhil Jain', 'Inventory Planner', 'Operations', 'editor', ['warehouse'], 'Jaipur'],
  ['Tanvi Kulkarni', 'QA Engineer', 'Engineering', 'viewer', ['engineering'], 'Nagpur'],
  ['Mohammed Irfan', 'Sales Executive', 'Sales', 'viewer', ['sales'], 'Bhopal'],
  ['Shreya Ghosh', 'Payroll Specialist', 'Finance', 'finance', ['finance'], 'Kolkata'],
  ['Harsh Agarwal', 'Growth Marketer', 'Marketing', 'editor', ['marketing'], 'Indore'],
  ['Bhavna Patel', 'Support Agent', 'Support', 'support', ['support'], 'Surat'],
  ['Deepak Yadav', 'Dispatch Lead', 'Operations', 'viewer', ['warehouse'], 'Bhiwandi'],
  ['Ritika Bose', 'Mobile Engineer', 'Engineering', 'editor', ['engineering'], 'Bengaluru'],
];

const DAYS_AGO = ['Online now', '5 min ago', '18 min ago', '1 hour ago', '3 hours ago', 'Yesterday', '2 days ago', '5 days ago', '2 weeks ago'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const initialUsers: User[] = PEOPLE.map(([name, title, department, role, groups, city], i) => {
  const [first = '', last = ''] = name.toLowerCase().split(' ');
  const status: UserStatus = i === 7 || i === 22 ? 'Suspended' : i === 16 || i === 25 || i === 27 ? 'Invited' : 'Active';
  const presence = status !== 'Active' ? 'offline' : (['online', 'online', 'away', 'busy', 'offline'] as const)[i % 5]!;
  return {
    id: `u${String(i + 1).padStart(3, '0')}`,
    name,
    // The signed-in demo user keeps the same address everywhere.
    email: i === 0 ? 'gopi@yourdomain.com' : `${first}.${last}@yourdomain.com`,
    // Masked placeholder: no real-looking numbers in demo data.
    phone: '+91 9876XXXXXX',
    title,
    department,
    role,
    groups,
    status,
    city,
    joined: `${(i * 7) % 27 + 1} ${MONTHS[(i * 5) % 12]} ${2021 + (i % 5)}`,
    lastActive: status === 'Invited' ? 'Never' : status === 'Suspended' ? '3 weeks ago' : presence === 'online' ? 'Online now' : DAYS_AGO[(i % 8) + 1]!,
    twoFactor: i % 3 !== 1,
    presence,
  };
});

/* ---------- tiny store ---------- */

let users = initialUsers;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const userStore = {
  update(ids: string[], patch: Partial<User>) {
    users = users.map((u) => (ids.includes(u.id) ? { ...u, ...patch } : u));
    emit();
  },
  remove(ids: string[]) {
    users = users.filter((u) => !ids.includes(u.id));
    emit();
  },
  add(u: Omit<User, 'id'>) {
    const id = `u${String(users.length + 100).padStart(3, '0')}`;
    users = [{ ...u, id }, ...users];
    emit();
    return id;
  },
  setPermissions,
};

export const useUsers = () => useSyncExternalStore(subscribe, () => users);

export const STATUS_TONE: Record<UserStatus, 'success' | 'warning' | 'danger'> = { Active: 'success', Invited: 'warning', Suspended: 'danger' };
