import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { inr, inrShort, num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { PHONE } from './data';

export interface Party {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  gstin: string;
  terms: string;
  balance: number;
  rating: number;
  status: 'Active' | 'On hold' | 'Inactive';
}
const CITIES = ['Bengaluru', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai', 'Pune', 'Jaipur', 'Kochi', 'Kolkata', 'Ahmedabad'];
const PEOPLE = ['Ravi Shetty', 'Anjali Kapoor', 'Suresh Iyer', 'Nisha Jain', 'Faisal Ahmed', 'Geeta Rao', 'Mohan Lal', 'Swati Mishra', 'Arvind Pillai', 'Rekha Bose', 'Tarun Sethi', 'Uma Narayan'];
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export const makeParties = (names: string[], categories: string[], balanceSign: 1 | -1): Party[] =>
  names.map((name, i) => ({
    id: `${name}`,
    name,
    contact: PEOPLE[i % PEOPLE.length]!,
    email: `${PEOPLE[i % PEOPLE.length]!.split(' ')[0]!.toLowerCase()}@yourdomain.com`,
    phone: PHONE,
    city: CITIES[i % CITIES.length]!,
    category: categories[i % categories.length]!,
    gstin: `${String(27 + (i % 7)).padStart(2, '0')}AB${String.fromCharCode(67 + i)}DE${1200 + i}F1Z${(i % 9) + 1}`,
    terms: ['Net 15', 'Net 30', 'Net 45', 'Advance'][i % 4]!,
    balance: balanceSign * ((i * 37_919) % 480_000),
    rating: 3 + ((i * 7) % 3),
    status: i % 7 === 5 ? 'On hold' : i % 11 === 9 ? 'Inactive' : 'Active',
  }));

/** One page for clients, vendors and suppliers: they share a shape. */
export function PartyPage({ title, description, noun, icon, initial, categories, balanceLabel }: { title: string; description: string; noun: string; icon: string; initial: Party[]; categories: string[]; balanceLabel: string }) {
  return (
    <EntityManager<Party>
      title={title}
      description={description}
      noun={noun}
      icon={icon}
      initial={initial}
      exportFileName={title.toLowerCase()}
      blank={{ name: '', contact: '', email: '', phone: PHONE, city: 'Bengaluru', category: categories[0]!, gstin: '', terms: 'Net 30', balance: 0, rating: 4, status: 'Active' }}
      validate={(r, others) =>
        others.some((o) => o.name.toLowerCase() === r.name.toLowerCase()) ? `A ${noun} with this name exists.` : r.gstin && !GSTIN.test(r.gstin) ? 'Enter a valid 15-character GSTIN or leave it empty.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email) ? 'Enter a valid email.' : undefined
      }
      stats={(rows) => [
        { label: title, value: num(rows.length), icon },
        { label: 'Active', value: num(rows.filter((r) => r.status === 'Active').length), icon: 'check-circle', tone: 'success' },
        { label: balanceLabel, value: inrShort(Math.abs(rows.reduce((a, r) => a + Number(r.balance), 0))), icon: 'wallet', tone: 'info' },
        { label: 'On hold', value: num(rows.filter((r) => r.status === 'On hold').length), icon: 'pause', tone: 'warning' },
      ]}
      columns={[
        { key: 'name', header: noun[0]!.toUpperCase() + noun.slice(1), sortable: true, cell: (r) => <span><span className="block font-medium text-fg">{r.name}</span><span className="text-xs text-fg-muted">{r.category}</span></span> },
        { key: 'contact', header: 'Contact', cell: (r) => <span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={r.contact} size="xs" /><span><span className="block">{r.contact}</span><span className="text-xs text-fg-muted">{r.email}</span></span></span> },
        { key: 'phone', header: 'Phone', defaultHidden: true },
        { key: 'city', header: 'City', filter: 'select', sortable: true },
        { key: 'category', header: 'Category', filter: 'select', defaultHidden: true },
        { key: 'gstin', header: 'GSTIN', defaultHidden: true, cell: (r) => <span className="font-mono text-xs">{r.gstin || '—'}</span> },
        { key: 'terms', header: 'Terms', filter: 'select' },
        { key: 'rating', header: 'Rating', align: 'end', sortable: true, cell: (r) => `${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}` },
        { key: 'balance', header: balanceLabel, align: 'end', sortable: true, cell: (r) => <span className="tabular-nums">{inr(Math.abs(r.balance))}</span> },
        { key: 'status', header: 'Status', filter: 'select', cell: (r) => <Badge tone={r.status === 'Active' ? 'success' : r.status === 'On hold' ? 'warning' : 'secondary'} dot>{r.status}</Badge> },
      ]}
      fields={[
        { key: 'name', label: 'Business name', required: true, wide: true },
        { key: 'contact', label: 'Contact person', required: true },
        { key: 'email', label: 'Email', required: true, placeholder: 'name@yourdomain.com' },
        { key: 'phone', label: 'Phone' },
        { key: 'city', label: 'City', type: 'select', options: CITIES },
        { key: 'category', label: 'Category', type: 'select', options: categories },
        { key: 'gstin', label: 'GSTIN', placeholder: '29ABCDE1234F1Z5' },
        { key: 'terms', label: 'Payment terms', type: 'select', options: ['Advance', 'Net 15', 'Net 30', 'Net 45', 'Net 60'] },
        { key: 'rating', label: 'Rating (1 to 5)', type: 'number' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'On hold', 'Inactive'] },
      ]}
    />
  );
}
