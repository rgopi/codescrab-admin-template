import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar, Rating } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Icon } from '@/icons/Icon';
import { num } from '../../dashboards/kit';
import { getProduct } from '../data';
import { ProductImage, statGrid } from '../shared';
import { REVIEWS, type Review, type ReviewStatus } from './reviews';

const TONE = { Published: 'success', Pending: 'warning', Hidden: 'secondary' } as const;

/** Review moderation: approve, hide, reply. Also linked from Marketing as "Product reviews". */
export default function ProductReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<Review[]>(REVIEWS);
  const [tab, setTab] = useState<'all' | ReviewStatus>('all');
  const [q, setQ] = useState('');
  const [stars, setStars] = useState('');
  const [replying, setReplying] = useState<Review | null>(null);
  const [reply, setReply] = useState('');
  const [replyError, setReplyError] = useState('');

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return reviews
      .filter((r) => tab === 'all' || r.status === tab)
      .filter((r) => !stars || r.rating === Number(stars))
      .filter((r) => !t || `${r.author} ${r.title} ${r.body} ${getProduct(r.productId)?.name ?? ''}`.toLowerCase().includes(t));
  }, [reviews, tab, q, stars]);

  const setStatus = (id: string, status: ReviewStatus) => {
    setReviews((rs) => rs.map((r) => (r.id === id ? { ...r, status } : r)));
    toast.success(status === 'Published' ? 'Review published' : 'Review hidden');
  };
  const avg = reviews.filter((r) => r.status === 'Published').reduce((a, r, _, all) => a + r.rating / all.length, 0);
  const count = (s: ReviewStatus) => reviews.filter((r) => r.status === s).length;

  const saveReply = () => {
    if (reply.trim().length < 10) return setReplyError('Write at least 10 characters.');
    setReviews((rs) => rs.map((r) => (r.id === replying!.id ? { ...r, reply: reply.trim() } : r)));
    setReplying(null);
    toast.success('Reply posted', 'Shoppers can see it under the review.');
  };

  return (
    <>
      <PageHeader title="Product reviews" description="Approve new reviews, hide spam and reply to customers." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Products', to: '/ecommerce/products/list' }, { label: 'Reviews' }]} />
      <div className={statGrid}>
        <StatCard label="Average rating" value={avg.toFixed(2)} changeLabel="Published reviews" icon="star" tone="warning" />
        <StatCard label="Waiting for approval" value={num(count('Pending'))} icon="clock" tone="info" />
        <StatCard label="Published" value={num(count('Published'))} icon="check-circle" tone="success" />
        <StatCard label="Hidden" value={num(count('Hidden'))} icon="eye-off" tone="danger" />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <span className="max-w-full overflow-x-auto">
          <SegmentedControl
            label="Show"
            value={tab}
            onChange={(v) => setTab(v as typeof tab)}
            options={[
              { value: 'all', label: `All (${reviews.length})` },
              { value: 'Pending', label: `Pending (${count('Pending')})` },
              { value: 'Published', label: 'Published' },
              { value: 'Hidden', label: 'Hidden' },
            ]}
          />
        </span>
        <Input aria-label="Search reviews" icon="search" placeholder="Search reviews" value={q} onChange={(e) => setQ(e.target.value)} className="w-full min-w-0 sm:w-auto sm:flex-1 sm:max-w-xs" />
        <Select aria-label="Rating" value={stars} onChange={(e) => setStars(e.target.value)} className="w-36">
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((s) => (
            <option key={s} value={s}>
              {s} star{s > 1 ? 's' : ''}
            </option>
          ))}
        </Select>
      </div>
      {list.length === 0 ? (
        <EmptyState icon="star" title="No reviews here" description="Try another filter." compact />
      ) : (
        <ul className="space-y-4">
          {list.map((r) => {
            const p = getProduct(r.productId);
            return (
              <li key={r.id} className="rounded-card border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <Avatar name={r.author} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-fg">
                      {r.author}
                      {r.verified && (
                        <span className="inline-flex items-center gap-1 text-xs font-normal text-success-soft-fg">
                          <Icon name="verified-badge" size={14} /> Verified purchase
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-fg-muted">
                      {r.date} · {r.helpful} found this helpful
                    </p>
                  </div>
                  <Badge tone={TONE[r.status]} dot>
                    {r.status}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Rating value={r.rating} readOnly size={15} label={`${r.rating} out of 5`} />
                  <span className="font-medium text-fg">{r.title}</span>
                </div>
                <p className="mt-1 text-sm text-fg-muted">{r.body}</p>
                {p && (
                  <Link to={`/ecommerce/products/details?id=${p.id}`} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-surface-muted py-1 pe-3 ps-1 text-sm text-fg hover:text-link">
                    <ProductImage product={p} size="xs" />
                    {p.name}
                  </Link>
                )}
                {r.reply && (
                  <div className="mt-3 border-s-2 border-primary ps-3 text-sm">
                    <p className="font-medium text-fg">Your reply</p>
                    <p className="text-fg-muted">{r.reply}</p>
                  </div>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {r.status !== 'Published' && (
                    <Button size="sm" icon="check" onClick={() => setStatus(r.id, 'Published')}>
                      Publish
                    </Button>
                  )}
                  {r.status !== 'Hidden' && (
                    <Button size="sm" variant="outline" tone="secondary" icon="eye-off" onClick={() => setStatus(r.id, 'Hidden')}>
                      Hide
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="chat"
                    onClick={() => {
                      setReply(r.reply ?? '');
                      setReplyError('');
                      setReplying(r);
                    }}
                  >
                    {r.reply ? 'Edit reply' : 'Reply'}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Modal
        open={!!replying}
        onClose={() => setReplying(null)}
        title={`Reply to ${replying?.author ?? ''}`}
        description="Your reply is public and shows under the review."
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setReplying(null)}>
              Cancel
            </Button>
            <Button icon="send" onClick={saveReply}>
              Post reply
            </Button>
          </>
        }
      >
        <Field label="Reply" error={replyError} hint={`${reply.length}/500`}>
          <Textarea
            rows={4}
            maxLength={500}
            value={reply}
            invalid={!!replyError}
            onChange={(e) => {
              setReply(e.target.value);
              setReplyError('');
            }}
          />
        </Field>
      </Modal>
    </>
  );
}
