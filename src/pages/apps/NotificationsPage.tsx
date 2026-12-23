import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { NotificationCenter, type NotificationItem } from '@/plugins/notifications/NotificationCenter';

const now = new Date(2026, 11, 16, 14, 30);
const ago = (min: number) => new Date(+now - min * 60_000);
const INITIAL: NotificationItem[] = [
  { id: 'n1', title: 'New order CS-48260', body: 'Ananya Rao placed an order for ₹12,480.', date: ago(2), icon: 'shopping-cart', tone: 'primary', category: 'orders' },
  { id: 'n2', title: 'Meera Iyer mentioned you', body: '“@Gopi can you approve the checkout design today?”', date: ago(14), actor: 'Meera Iyer', category: 'mentions' },
  { id: 'n3', title: 'Payment received', body: 'INV-2026-0141 was paid by Sunrise Gifting Desk (₹1,18,000).', date: ago(42), icon: 'credit-card', tone: 'success', category: 'orders' },
  { id: 'n4', title: 'Low stock', body: 'Brass diya set has 4 units left.', date: ago(65), icon: 'package', tone: 'warning', category: 'system' },
  { id: 'n5', title: 'Kabir Singh asked for approval', body: '12% discount on the Nexa corporate order.', date: ago(130), actor: 'Kabir Singh', category: 'mentions' },
  { id: 'n6', title: 'Backup finished', body: 'Nightly backup completed in 4 min.', date: ago(60 * 9), icon: 'database', tone: 'info', read: true, category: 'system' },
  { id: 'n7', title: 'Return requested', body: 'Order CS-48231: size issue.', date: ago(60 * 20), icon: 'refresh', tone: 'warning', read: true, category: 'orders' },
  { id: 'n8', title: 'Sign-in from a new device', body: 'Chrome on Windows, Bengaluru. Was this you?', date: ago(60 * 30), icon: 'shield', tone: 'danger', read: true, category: 'system' },
];
const PREFS = [
  ['New orders', 'orders', true, true],
  ['Payments and refunds', 'payments', true, false],
  ['Mentions and approvals', 'mentions', true, true],
  ['Low stock alerts', 'stock', true, false],
  ['Security alerts', 'security', true, true],
  ['Product news and tips', 'news', false, false],
] as const;

export default function NotificationsPage() {
  const toast = useToast();
  const navigate = useNavigate();
  const [items, setItems] = useState<NotificationItem[]>(() =>
    INITIAL.map((n) =>
      n.id === 'n5'
        ? {
            ...n,
            actions: [
              { label: 'Approve', primary: true, onClick: () => { setItems((l) => l.filter((x) => x.id !== 'n5')); toast.success('Discount approved'); } },
              { label: 'Decline', onClick: () => { setItems((l) => l.filter((x) => x.id !== 'n5')); toast.info('Discount declined'); } },
            ],
          }
        : n,
    ),
  );
  const [prefs, setPrefs] = useState<Record<string, [boolean, boolean]>>(Object.fromEntries(PREFS.map(([, k, e, p]) => [k, [e, p]])));
  const set = (k: string, i: 0 | 1, v: boolean) => setPrefs((p) => ({ ...p, [k]: (i === 0 ? [v, p[k]![1]] : [p[k]![0], v]) as [boolean, boolean] }));

  return (
    <>
      <PageHeader title="Notifications" description="Everything that needs your attention, and how you want to hear about it." breadcrumbs={[{ label: 'Applications' }, { label: 'Notifications' }]} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <NotificationCenter
          items={items}
          onChange={setItems}
          maxHeight={640}
          categories={[{ id: 'mentions', label: 'Mentions' }, { id: 'orders', label: 'Orders' }, { id: 'system', label: 'System' }]}
          onOpen={(n) => {
            if (n.category === 'orders') navigate('/ecommerce/orders');
            else if (n.category === 'mentions') navigate('/apps/chat');
          }}
        />
        <Card title="Delivery settings" subtitle="Choose where each alert reaches you.">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-fg-muted">
                <th className="pb-2 text-start font-medium">Alert</th>
                <th className="pb-2 text-center font-medium">Email</th>
                <th className="pb-2 text-center font-medium">Push</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PREFS.map(([label, k]) => (
                <tr key={k}>
                  <td className="py-2.5 text-fg">{label}</td>
                  <td className="py-2.5 text-center"><Switch aria-label={`${label} by email`} checked={prefs[k]![0]} onChange={(v) => set(k, 0, v)} /></td>
                  <td className="py-2.5 text-center"><Switch aria-label={`${label} as push`} checked={prefs[k]![1]} onChange={(v) => set(k, 1, v)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-xs text-fg-muted">Security alerts are always sent by email, even when switched off here.</p>
        </Card>
      </div>
    </>
  );
}
