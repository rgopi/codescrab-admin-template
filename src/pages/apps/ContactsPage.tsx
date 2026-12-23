import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Avatar } from '@/components/data/Display';
import { CopyButton } from '@/components/data/CodeBlock';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Drawer, Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { EMPLOYEES } from '../business/data';

type Group = 'Team' | 'Clients' | 'Vendors' | 'Personal';
interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  title: string;
  group: Group;
  city: string;
  favourite: boolean;
  notes: string;
}
const EXTERNAL: [string, string, Group, string][] = [
  ['Anjali Kapoor', 'Bloom Weddings', 'Clients', 'Event planner'],
  ['Ravi Shetty', 'Sunrise Gifting Desk', 'Clients', 'Procurement lead'],
  ['Nisha Jain', 'Urban Nest Interiors', 'Clients', 'Founder'],
  ['Faisal Ahmed', 'Swift Couriers', 'Vendors', 'Account manager'],
  ['Geeta Rao', 'Pixel Print House', 'Vendors', 'Sales'],
  ['Mohan Lal', 'Indigo Looms Jaipur', 'Vendors', 'Owner'],
  ['Swati Mishra', 'TaxEase Consultants', 'Vendors', 'Chartered accountant'],
  ['Arvind Pillai', '', 'Personal', 'Mentor'],
];
const INITIAL: Contact[] = [
  ...EMPLOYEES.slice(0, 14).map((e) => ({ id: e.id, name: e.name, email: e.email, phone: e.phone, company: 'Your Company/Business Name', title: e.title, group: 'Team' as Group, city: e.location, favourite: ['e2', 'e3', 'e5'].includes(e.id), notes: '' })),
  ...EXTERNAL.map(([name, company, group, title], i) => ({ id: `x${i}`, name, email: `${name.split(' ')[0]!.toLowerCase()}@yourdomain.com`, phone: '+91 9876XXXXXX', company, title, group, city: ['Mumbai', 'Delhi', 'Bengaluru', 'Jaipur'][i % 4]!, favourite: i === 0, notes: '' })),
].filter((c) => c.name !== 'Gopi Ram');
const blank: Contact = { id: '', name: '', email: '', phone: '', company: '', title: '', group: 'Clients', city: '', favourite: false, notes: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactsPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const navigate = useNavigate();
  const [contacts, setContacts] = useState(INITIAL);
  const [group, setGroup] = useState<'All' | 'Favourites' | Group>('All');
  const [q, setQ] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [open, setOpen] = useState<Contact | null>(null);
  const [edit, setEdit] = useState<Contact | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return contacts
      .filter((c) => (group === 'All' ? true : group === 'Favourites' ? c.favourite : c.group === group) && (!t || `${c.name} ${c.company} ${c.email} ${c.title}`.toLowerCase().includes(t)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [contacts, group, q]);
  const letters = [...new Set(list.map((c) => c.name[0]!.toUpperCase()))];
  const fav = (c: Contact) => {
    setContacts((l) => l.map((x) => (x.id === c.id ? { ...x, favourite: !x.favourite } : x)));
    if (open?.id === c.id) setOpen({ ...c, favourite: !c.favourite });
  };
  const save = () => {
    if (!edit) return;
    const e: Record<string, string> = {};
    if (!edit.name.trim()) e.name = 'Enter a name.';
    if (!EMAIL.test(edit.email)) e.email = 'Enter a valid email.';
    else if (contacts.some((c) => c.email === edit.email && c.id !== edit.id)) e.email = 'Another contact has this email.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const c = { ...edit, id: edit.id || `n${Date.now()}` };
    setContacts((l) => (l.some((x) => x.id === c.id) ? l.map((x) => (x.id === c.id ? c : x)) : [...l, c]));
    setEdit(null);
    setOpen(c);
    toast.success(edit.id ? 'Contact updated' : 'Contact added', c.name);
  };

  const card = (c: Contact) => (
    <div className="relative rounded-card border border-border bg-surface p-5 text-center hover:border-border-strong">
      <button type="button" aria-label={c.favourite ? `Remove ${c.name} from favourites` : `Add ${c.name} to favourites`} aria-pressed={c.favourite} onClick={() => fav(c)} className={cn('absolute end-3 top-3', c.favourite ? 'text-warning' : 'text-fg-subtle hover:text-fg')}>
        <Icon name="star" size={16} className={c.favourite ? 'fill-current' : undefined} />
      </button>
      <button type="button" onClick={() => setOpen(c)} className="w-full">
        <Avatar name={c.name} size="xl" className="mx-auto" />
        <p className="mt-3 truncate font-medium text-fg">{c.name}</p>
        <p className="truncate text-sm text-fg-muted">{c.title}</p>
        <p className="truncate text-xs text-fg-subtle">{c.company || '—'}</p>
      </button>
      <div className="mt-4 flex justify-center gap-1">
        <Button size="xs" variant="ghost" icon="mail" aria-label={`Email ${c.name}`} onClick={() => navigate('/apps/email/compose')} />
        <Button size="xs" variant="ghost" icon="chat" aria-label={`Message ${c.name}`} onClick={() => navigate('/apps/chat')} />
        <Button size="xs" variant="ghost" icon="phone" aria-label={`Call ${c.name}`} onClick={() => toast.info(`Calling ${c.name}`, c.phone)} />
      </div>
    </div>
  );

  return (
    <>
      <PageHeader title="Contacts" description="Your team, clients and vendors in one address book." breadcrumbs={[{ label: 'Applications' }, { label: 'Contacts' }]} actions={<Button icon="user-plus" onClick={() => { setErrors({}); setEdit(blank); }}>Add contact</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="overflow-x-auto">
          <SegmentedControl label="Group" value={group} onChange={setGroup} options={(['All', 'Favourites', 'Team', 'Clients', 'Vendors', 'Personal'] as const).map((g) => ({ value: g, label: g }))} />
        </span>
        <Input icon="search" aria-label="Search contacts" placeholder="Search contacts" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-xs" />
        <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }]} />
      </div>
      {list.length === 0 ? (
        <EmptyState icon="users" title="No contacts found" description="Try another group or search." />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">{list.map((c) => <div key={c.id}>{card(c)}</div>)}</div>
      ) : (
        <div className="space-y-6">
          {letters.map((l) => (
            <section key={l} aria-labelledby={`letter-${l}`}>
              <h2 id={`letter-${l}`} className="mb-2 text-sm font-semibold text-primary">{l}</h2>
              <ul className="divide-y divide-border rounded-card border border-border bg-surface">
                {list.filter((c) => c.name[0]!.toUpperCase() === l).map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => setOpen(c)} className="flex w-full items-center gap-3 px-4 py-3 text-start hover:bg-surface-muted">
                      <Avatar name={c.name} size="sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium text-fg">{c.name} {c.favourite && <Icon name="star" size={12} className="inline fill-current text-warning" />}</span>
                        <span className="block truncate text-sm text-fg-muted">{c.title}{c.company && ` · ${c.company}`}</span>
                      </span>
                      <span className="hidden truncate text-sm text-fg-muted md:block">{c.email}</span>
                      <Badge size="sm" tone="secondary" variant="outline">{c.group}</Badge>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Drawer
        open={!!open}
        onClose={() => setOpen(null)}
        title="Contact"
        footer={
          open && (
            <>
              <Button variant="ghost" tone="danger" icon="trash" className="me-auto" onClick={async () => { if (await dialogs.confirm({ title: `Delete ${open.name}?`, confirmLabel: 'Delete' })) { setContacts((l) => l.filter((x) => x.id !== open.id)); setOpen(null); toast.success('Contact deleted'); } }}>Delete</Button>
              <Button variant="outline" tone="secondary" icon="edit" onClick={() => { setErrors({}); setEdit(open); }}>Edit</Button>
            </>
          )
        }
      >
        {open && (
          <div>
            <div className="text-center">
              <Avatar name={open.name} size="xl" className="mx-auto" />
              <h2 className="mt-3 text-lg font-semibold text-fg">{open.name}</h2>
              <p className="text-sm text-fg-muted">{open.title}{open.company && ` at ${open.company}`}</p>
              <div className="mt-4 flex justify-center gap-2">
                <Button size="sm" variant="outline" tone="secondary" icon="mail" onClick={() => navigate('/apps/email/compose')}>Email</Button>
                <Button size="sm" variant="outline" tone="secondary" icon="chat" onClick={() => navigate('/apps/chat')}>Message</Button>
                <Button size="sm" variant="ghost" icon="star" aria-pressed={open.favourite} aria-label="Favourite" className={open.favourite ? 'text-warning [&_svg]:fill-current' : undefined} onClick={() => fav(open)} />
              </div>
            </div>
            <dl className="mt-6 divide-y divide-border text-sm">
              {[
                ['Email', open.email, true],
                ['Phone', open.phone || '—', !!open.phone],
                ['City', open.city || '—', false],
                ['Group', open.group, false],
              ].map(([k, v, copy]) => (
                <div key={String(k)} className="flex items-center gap-3 py-3">
                  <dt className="w-16 text-fg-muted">{k}</dt>
                  <dd className="min-w-0 flex-1 truncate text-fg">{v}</dd>
                  {copy && <CopyButton text={String(v)} label={`Copy ${String(k).toLowerCase()}`} />}
                </div>
              ))}
            </dl>
            {open.notes && <p className="mt-4 rounded-control bg-surface-muted p-3 text-sm text-fg">{open.notes}</p>}
          </div>
        )}
      </Drawer>

      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit contact' : 'Add contact'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" required error={errors.name}><Input autoFocus value={edit.name} invalid={!!errors.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Email" required error={errors.email}><Input type="email" value={edit.email} invalid={!!errors.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
            <Field label="Phone"><Input type="tel" placeholder="+91 9876XXXXXX" value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="Group">
              <Select value={edit.group} onChange={(e) => setEdit({ ...edit, group: e.target.value as Group })}>
                {['Team', 'Clients', 'Vendors', 'Personal'].map((g) => <option key={g}>{g}</option>)}
              </Select>
            </Field>
            <Field label="Company"><Input value={edit.company} onChange={(e) => setEdit({ ...edit, company: e.target.value })} /></Field>
            <Field label="Job title"><Input value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
            <Field label="City"><Input value={edit.city} onChange={(e) => setEdit({ ...edit, city: e.target.value })} /></Field>
            <Field label="Notes" className="sm:col-span-2"><Textarea rows={2} value={edit.notes} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}
