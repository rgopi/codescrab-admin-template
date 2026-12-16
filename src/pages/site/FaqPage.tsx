import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Input } from '@/components/forms/Input';
import { Accordion } from '@/components/navigation/Accordion';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const TOPICS = [
  { id: 'orders', label: 'Orders and delivery', icon: 'truck' },
  { id: 'payments', label: 'Payments and refunds', icon: 'credit-card' },
  { id: 'account', label: 'Account and security', icon: 'shield-check' },
  { id: 'store', label: 'Running your store', icon: 'store' },
];
const QA: [string, string, string][] = [
  ['orders', 'How long does delivery take?', 'Metro cities get orders in 2 to 3 working days. Other towns take 4 to 7 days, and the North East and islands up to 9 days.'],
  ['orders', 'How do I track an order?', 'Open Orders, pick the order and choose Track. You can also search by the courier AWB number on the tracking page.'],
  ['orders', 'Can I change the delivery address after ordering?', 'Yes, until the order is packed. After that, ask the courier to redirect it from the tracking link.'],
  ['payments', 'Which payment methods are supported?', 'UPI, cards, net banking, wallets and cash on delivery up to ₹10,000.'],
  ['payments', 'When will I get my refund?', 'UPI and wallet refunds arrive within 2 working days. Cards and net banking take 5 to 7 working days.'],
  ['payments', 'Do you add GST to every order?', 'Prices include GST. The invoice shows CGST and SGST for orders within your state and IGST for other states.'],
  ['account', 'How do I turn on two-factor authentication?', 'Go to My account, then Security, and choose an authenticator app or SMS codes.'],
  ['account', 'I forgot my password. What now?', 'Use “Forgot password” on the sign-in page. We send a reset link that works for 30 minutes.'],
  ['store', 'How do I add a new product?', 'Open Products and choose Add product. Fill in price, GST rate, HSN code and stock, then publish.'],
  ['store', 'Can several people manage the store?', 'Yes. Invite them from Users and give each a role, such as editor or support.'],
];

export default function FaqPage() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState('all');
  const [voted, setVoted] = useState<Record<string, boolean>>({});
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return QA.filter(([tp, qq, a]) => (topic === 'all' || tp === topic) && (!t || `${qq} ${a}`.toLowerCase().includes(t)));
  }, [q, topic]);

  return (
    <>
      <PageHeader title="Frequently asked questions" description="Quick answers about orders, payments, accounts and your store." breadcrumbs={[{ label: 'Pages' }, { label: 'FAQ' }]} />
      <div className="mx-auto max-w-4xl">
        <div className="rounded-card bg-primary-soft p-6 text-center sm:p-10">
          <h2 className="text-2xl font-bold text-fg">How can we help?</h2>
          <Input icon="search" aria-label="Search questions" placeholder="Search, for example “refund”" value={q} onChange={(e) => setQ(e.target.value)} className="mx-auto mt-4 max-w-md" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={topic === t.id}
              onClick={() => setTopic(topic === t.id ? 'all' : t.id)}
              className={cn('flex flex-col items-center gap-2 rounded-card border p-4 text-center text-sm font-medium', topic === t.id ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border bg-surface text-fg hover:border-border-strong')}
            >
              <Icon name={t.icon} size={24} />
              {t.label}
            </button>
          ))}
        </div>
        <p className="mt-6 text-sm text-fg-muted" role="status">
          {list.length} {list.length === 1 ? 'question' : 'questions'}
          {topic !== 'all' && ` in ${TOPICS.find((t) => t.id === topic)!.label.toLowerCase()}`}
        </p>
        {list.length === 0 ? (
          <EmptyState icon="search" title="No matching questions" description="Try other words, or ask our team below." />
        ) : (
          <Accordion
            className="mt-3"
            items={list.map(([, qq, a]) => ({
              id: qq,
              title: qq,
              content: (
                <div>
                  <p>{a}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-fg-muted">
                    {voted[qq] !== undefined ? (
                      <span role="status">Thanks for the feedback.</span>
                    ) : (
                      <>
                        Was this helpful?
                        <Button size="xs" variant="ghost" icon="thumbs-up" aria-label="Yes, helpful" onClick={() => setVoted({ ...voted, [qq]: true })} />
                        <Button size="xs" variant="ghost" icon="thumbs-down" aria-label="Not helpful" onClick={() => setVoted({ ...voted, [qq]: false })} />
                      </>
                    )}
                  </div>
                </div>
              ),
            }))}
          />
        )}
        <Card className="mt-10">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-info-soft text-info-soft-fg">
              <Icon name="headset" size={24} />
            </span>
            <div className="flex-1">
              <h2 className="font-semibold text-fg">Still need help?</h2>
              <p className="text-sm text-fg-muted">Our team replies within 4 working hours, Monday to Saturday.</p>
            </div>
            <div className="flex gap-2">
              <Link to="/pages/contact" className="text-sm font-medium text-link hover:underline">Contact us</Link>
              <Button size="sm" icon="chat" onClick={() => toast.info('Chat opened', 'A support agent will join shortly.')}>Start chat</Button>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
