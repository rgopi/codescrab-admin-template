import { useState } from 'react';
import { FilterPills } from '@/components/buttons/FilterPills';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { OtpVerification } from '@/components/forms/OtpVerification';
import { TransferList, type TransferItem } from '@/components/forms/TransferList';
import { NestedMenu, type MenuNode } from '@/components/navigation/NestedMenu';
import type { ComponentDoc } from '../types';

const PEOPLE: TransferItem[] = ['Orders', 'Products', 'Customers', 'Invoices', 'Reports', 'Settings', 'Users'].map((label, i) => ({ id: label.toLowerCase(), label, disabled: i === 6 }));
function TransferDemo({ compact }: { compact?: boolean }) {
  const [value, setValue] = useState(['orders', 'products']);
  return <div className="w-full"><TransferList items={PEOPLE} value={value} onChange={setValue} titles={['Hidden columns', 'Shown columns']} searchable sortable draggable density={compact ? 'compact' : 'comfortable'} min={1} max={compact ? 3 : undefined} height={compact ? 200 : 260} /></div>;
}
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const MENU: MenuNode[] = [
  { id: 'h', type: 'heading', label: 'Catalogue' },
  { id: 'clothes', label: 'Clothes', icon: 'tag', children: [{ id: 'women', label: 'Women', children: [{ id: 'sarees', label: 'Sarees', children: [{ id: 'silk', label: 'Silk' }, { id: 'cotton', label: 'Cotton' }] }, { id: 'kurtas', label: 'Kurtas' }] }, { id: 'men', label: 'Men', children: [{ id: 'shirts', label: 'Shirts' }] }] },
  { id: 'home', label: 'Home', icon: 'home', badge: { text: 'New', tone: 'success' }, children: [{ id: 'lamps', label: 'Lamps' }, { id: 'rugs', label: 'Rugs', disabled: true }] },
];
function MenuDemo() {
  const [current, setCurrent] = useState('silk');
  return <div className="w-full max-w-xs rounded-card border border-border p-2"><NestedMenu items={MENU} label="Categories" current={current} onSelect={(n) => setCurrent(n.id)} /></div>;
}
function PillsDemo() {
  const [v, setV] = useState('all');
  return <FilterPills label="Status" value={v} onChange={setV} options={[{ value: 'all', label: 'All', count: 12 }, { value: 'paid', label: 'Paid', count: 9 }, { value: 'open', label: 'Open', count: 3 }]} />;
}

export const advancedDocs: ComponentDoc[] = [
  {
    slug: 'transfer-list', name: 'Transfer list', category: 'Forms', icon: 'list-ordered',
    description: 'Two lists side by side. Move one, several or all items from one to the other, with search, order and limits.',
    importCode: "import { TransferList } from '@/components/forms/TransferList';", keywords: ['dual listbox', 'duallist', 'move', 'select many'], source: 'src/components/forms/TransferList.tsx',
    examples: [
      { title: 'Choose and sort', description: 'Double-click, drag or use the buttons. At least one item stays chosen.', render: () => <TransferDemo />, noHtml: true, code: `const [value, setValue] = useState(['orders', 'products']);\n\n<TransferList\n  items={[{ id: 'orders', label: 'Orders' }, { id: 'products', label: 'Products' }]}\n  value={value}\n  onChange={setValue}\n  titles={['Hidden columns', 'Shown columns']}\n  searchable\n  sortable\n  draggable\n  min={1}\n/>` },
      { title: 'Compact, three at most', render: () => <TransferDemo compact />, noHtml: true, code: '<TransferList items={items} value={value} onChange={setValue} density="compact" max={3} />' },
    ],
    props: [
      { name: 'items', type: 'TransferItem[]', description: 'id, label, and if you like description, icon, group and disabled.' },
      { name: 'value / onChange', type: 'string[] / (value, change) => void', description: 'Ids of the chosen items in order. change says what moved and where.' },
      { name: 'min / max', type: 'number', description: 'Fewest and most chosen items.' },
      { name: 'searchable / sortable / draggable', type: 'boolean', default: 'false', description: 'Search in both lists, up and down buttons, and dragging between the lists.' },
      { name: 'density / height', type: "'comfortable' | 'compact' / number", default: "'comfortable' / 288", description: 'Size of the rows and lists.' },
      { name: 'titles / emptyText', type: '[available, selected]', description: 'Texts of the two panels.' },
    ],
    a11y: ['Both lists work with the keyboard, and each move is announced.', 'Alt with an arrow key changes the order.'],
  },
  {
    slug: 'otp-verification', name: 'OTP verification', category: 'Forms', icon: 'key',
    description: 'The whole step around the code boxes: checking, wrong and expired codes, countdown and sending again.',
    importCode: "import { OtpVerification } from '@/components/forms/OtpVerification';", keywords: ['otp', 'code', 'sms', 'verify', '2fa'], source: 'src/components/forms/OtpVerification.tsx',
    examples: [{ title: 'Usage', description: 'Any code works, 000000 is wrong and 111111 has expired.', render: () => <div className="w-full max-w-sm"><OtpVerification destination="+91 •••••• 3210" onVerify={async (c) => { await wait(700); return c === '000000' ? 'invalid' : c === '111111' ? 'expired' : 'ok'; }} onResend={() => wait(500)} /></div>, noHtml: true, code: `<OtpVerification\n  destination="+91 •••••• 3210"\n  onVerify={async (code) => (await api.verify(code)).result} // 'ok' | 'invalid' | 'expired'\n  onResend={() => api.sendCode()}\n  onDone={() => navigate('/')}\n/>` }],
    props: [
      { name: 'destination', type: 'string', description: 'Where the code was sent. Hide part of it.' },
      { name: 'onVerify', type: "(code) => Promise<'ok' | 'invalid' | 'expired'>", description: 'Ask your server. Never check a code in the browser.' },
      { name: 'onResend / onDone', type: '() => Promise<void> / () => void', description: 'Send a new code, and what happens after success.' },
      { name: 'length', type: 'number', default: '6', description: 'Characters in the code.' },
      { name: 'resendAfter / expiresIn', type: 'number', default: '30 / 300', description: 'Seconds.' },
    ],
    a11y: ['Results are announced, and the first box gets the focus again after a wrong code.'],
  },
  {
    slug: 'enquiry-form', name: 'Enquiry form', category: 'Forms', icon: 'mail',
    description: 'Name, email, Indian mobile number and message with checks, a busy state, an error and a thank-you text.',
    importCode: "import { EnquiryForm } from '@/components/forms/EnquiryForm';", keywords: ['contact', 'lead', 'message'], source: 'src/components/forms/EnquiryForm.tsx',
    examples: [{ title: 'Usage', render: () => <div className="w-full max-w-sm"><EnquiryForm message="Is it still available?" onSend={() => wait(700)} /></div>, noHtml: true, code: '<EnquiryForm message="Is it still available?" onSend={(enquiry) => api.send(enquiry)} success="Thank you. We will call you." />' }],
    props: [
      { name: 'onSend', type: '(enquiry) => Promise<void> | void', description: 'Throw an error to show that sending failed. The text stays.' },
      { name: 'message / submitLabel / success', type: 'string', description: 'Texts.' },
    ],
  },
  {
    slug: 'nested-menu', name: 'Nested menu', category: 'Navigation', icon: 'menu',
    description: 'A menu of any depth that opens in place. The same JSON also feeds dropdowns with submenus.',
    importCode: "import { NestedMenu, toMenuEntries } from '@/components/navigation/NestedMenu';", keywords: ['multi level', 'submenu', 'dropdown', 'accordion menu', 'tree'], source: 'src/components/navigation/NestedMenu.tsx',
    examples: [{ title: 'Four levels', render: () => <MenuDemo />, noHtml: true, code: `const items = [\n  { id: 'clothes', label: 'Clothes', icon: 'tag', children: [\n    { id: 'women', label: 'Women', children: [{ id: 'sarees', label: 'Sarees' }] },\n  ] },\n];\n\n<NestedMenu items={items} label="Categories" current={id} onSelect={(n) => setId(n.id)} />\n\n// The same items in a dropdown\n<Dropdown items={toMenuEntries(items, (n) => setId(n.id))} trigger={…} />` }],
    props: [
      { name: 'items', type: 'MenuNode[]', description: 'id, label, icon, badge, description, to, disabled and children. type can be heading or separator.' },
      { name: 'current', type: 'string', description: 'Id of the current entry. Its parents open by themselves.' },
      { name: 'onSelect', type: '(node) => void', description: 'Runs for an entry without children.' },
      { name: 'single', type: 'boolean', default: 'false', description: 'Keep one branch open at each level.' },
    ],
    a11y: ['Groups are buttons with aria-expanded, and the current entry has aria-current.'],
  },
  {
    slug: 'filter-pills', name: 'Filter pills', category: 'Buttons', icon: 'filter',
    description: 'One choice from a short list, with counts, for filtering what is below.',
    importCode: "import { FilterPills } from '@/components/buttons/FilterPills';", keywords: ['chips', 'filter', 'status', 'tabs'], source: 'src/components/buttons/FilterPills.tsx',
    examples: [{ title: 'With counts', render: () => <PillsDemo />, noHtml: true, code: `<FilterPills label="Status" value={status} onChange={setStatus} options={[{ value: 'all', label: 'All', count: 12 }, { value: 'paid', label: 'Paid', count: 9 }]} />` }],
    props: [{ name: 'label', type: 'string', description: 'Accessible name.' }, { name: 'options', type: '(string | { value, label, count? })[]', description: 'Choices.' }, { name: 'value / onChange', type: 'V / (value: V) => void', description: 'Current choice.' }],
    a11y: ['Each pill is a button with aria-pressed.'],
  },
];
