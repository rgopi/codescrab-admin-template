/**
 * Sample mailbox with a small store, shared by the inbox, compose and
 * email details pages. Replace with your mail API.
 */
import { useSyncExternalStore } from 'react';

export type Folder = 'inbox' | 'starred' | 'sent' | 'drafts' | 'archive' | 'spam' | 'trash';
export type Label = 'Orders' | 'Finance' | 'Team' | 'Vendors';
export interface Mail {
  id: string;
  folder: Folder;
  from: string;
  email: string;
  to: string;
  subject: string;
  body: string;
  date: Date;
  read: boolean;
  starred: boolean;
  labels: Label[];
  attachments: { name: string; size: string }[];
}
export const LABEL_TONE: Record<Label, 'primary' | 'success' | 'warning' | 'info'> = { Orders: 'primary', Finance: 'success', Team: 'info', Vendors: 'warning' };
const at = (daysAgo: number, h: number, m = 0) => {
  const d = new Date(2026, 11, 16 - daysAgo, h, m);
  return d;
};
const mail = (n: string) => `${n.toLowerCase().replace(/[^a-z]+/g, '.')}@yourdomain.com`;
const RAW: [string, string, string, number, number, Partial<Mail>?][] = [
  ['Meera Iyer', 'Homepage designs for review', 'Hi Gopi,\n\nThe new homepage and product page designs are ready. I have added notes on the checkout changes we discussed.\n\nCould you review them before Thursday’s design review?\n\nThanks,\nMeera', 0, 10, { labels: ['Team'], attachments: [{ name: 'homepage-v3.fig', size: '8.4 MB' }] }],
  ['Swift Couriers', 'Revised zone rates from 1 January', 'Dear partner,\n\nPlease find attached our revised rates for 2027. COD charges drop to 1.5% and NE zone rates are reduced by 8%.\n\nRegards,\nAccounts team', 0, 9, { labels: ['Vendors'], attachments: [{ name: 'rate-card-2027.pdf', size: '214 KB' }] }],
  ['Rohan Mehta', 'GSTR-1 filed for November', 'Hi Gopi,\n\nGSTR-1 for November is filed. ARN attached. GSTR-3B is due on the 20th; I will share the challan once the payment is made.\n\nRohan', 0, 8, { labels: ['Finance'], read: true }],
  ['Bloom Weddings', 'Re: Wedding favours – final count', 'Hello,\n\nWe are confirming 640 favour boxes for the 28 December wedding. Can you share the final invoice and delivery slot?\n\nWarm regards,\nAnjali', 1, 17, { labels: ['Orders'], starred: true }],
  ['Kabir Singh', 'Corporate gifting pipeline', 'Gopi, sharing this week’s pipeline: 6 proposals out, 2 likely to close by Friday. Need your sign-off on the 12% discount for Nexa.', 1, 15, { labels: ['Team'], read: true }],
  ['Indigo Looms Jaipur', 'Dispatch of 400 kurtas', 'Namaste,\n\nYour order of 400 indigo kurtas has been dispatched. LR copy and invoice attached. Expected at Bhiwandi on 19 December.', 1, 11, { labels: ['Vendors'], read: true, attachments: [{ name: 'LR-88213.pdf', size: '96 KB' }, { name: 'invoice-1192.pdf', size: '140 KB' }] }],
  ['Pooja Nambiar', 'Support summary – last week', 'Tickets resolved: 412. First reply time: 38 minutes. Top reason: delivery date questions. Suggest adding delivery dates on the product page.', 2, 18, { labels: ['Team'], read: true }],
  ['CloudNine Hosting', 'Your invoice for December', 'Your invoice for December is ready. Amount due: ₹25,000 + GST. Auto-debit is scheduled for 20 December.', 3, 9, { labels: ['Finance'], read: true }],
  ['Arjun Nair', 'Deploy window on Friday', 'Planning to deploy the new checkout on Friday 11 pm. Rollback plan in the doc. Please confirm.', 3, 14, { read: true, starred: true, labels: ['Team'] }],
  ['Ishita Banerjee', 'Year-end sale creatives', 'Final banners and WhatsApp creatives are in the shared folder. Going live on the 26th.', 4, 12, { read: true, labels: ['Team'] }],
];
const initial: Mail[] = [
  ...RAW.map(([from, subject, body, d, h, extra], i) => ({
    id: `m${i + 1}`,
    folder: 'inbox' as Folder,
    from,
    email: mail(from),
    to: 'gopi@yourdomain.com',
    subject,
    body,
    date: at(d, h, (i * 13) % 60),
    read: false,
    starred: false,
    labels: [],
    attachments: [],
    ...extra,
  })),
  { id: 's1', folder: 'sent', from: 'Gopi Ram', email: 'gopi@yourdomain.com', to: 'meera.iyer@yourdomain.com', subject: 'Re: Homepage designs for review', body: 'Looks great. Two small notes on the checkout. Let’s discuss on Thursday.', date: at(0, 10, 40), read: true, starred: false, labels: ['Team'], attachments: [] },
  { id: 's2', folder: 'sent', from: 'Gopi Ram', email: 'gopi@yourdomain.com', to: 'anjali@yourdomain.com', subject: 'Re: Wedding favours – final count', body: 'Thank you, Anjali. Invoice attached; delivery on 26 December between 10 am and 1 pm.', date: at(1, 18), read: true, starred: false, labels: ['Orders'], attachments: [] },
  { id: 'd1', folder: 'drafts', from: 'Gopi Ram', email: 'gopi@yourdomain.com', to: 'kabir.singh@yourdomain.com', subject: 'Nexa discount', body: 'Kabir, okay with 10%, not 12%, unless they commit to', date: at(1, 16), read: true, starred: false, labels: [], attachments: [] },
  { id: 'x1', folder: 'spam', from: 'Prize Desk', email: 'winner@yourdomain.com', to: 'gopi@yourdomain.com', subject: 'You have won a free phone!!!', body: 'Click here to claim.', date: at(2, 3), read: false, starred: false, labels: [], attachments: [] },
];

let mails = initial;
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const emit = (next: Mail[]) => {
  mails = next;
  listeners.forEach((l) => l());
};
export const mailbox = {
  update: (ids: string[], patch: Partial<Mail>) => emit(mails.map((m) => (ids.includes(m.id) ? { ...m, ...patch } : m))),
  remove: (ids: string[]) => emit(mails.filter((m) => !ids.includes(m.id))),
  add: (m: Mail) => emit([m, ...mails.filter((x) => x.id !== m.id)]),
};
export const useMail = () => useSyncExternalStore(subscribe, () => mails);
export const inFolder = (m: Mail, f: Folder) => (f === 'starred' ? m.starred && m.folder !== 'trash' : m.folder === f);
export const when = (d: Date) => {
  const today = new Date(2026, 11, 16);
  const same = d.toDateString() === today.toDateString();
  return same ? d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
