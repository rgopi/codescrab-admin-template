import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Rating } from '@/components/data/Display';
import { RATING_WORDS, RatingChoice, ratingStats, RatingSummary, ReviewCard, type Review } from '@/components/data/Reviews';
import { Alert, Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { pageCount, Pagination } from '@/components/navigation/Pagination';
import { cn } from '@/utilities/cn';
import data from './reviews.json';

type Sort = 'newest' | 'oldest' | 'highest' | 'lowest' | 'helpful';
const SORTS: Record<Sort, string> = { newest: 'Newest first', oldest: 'Oldest first', highest: 'Highest rating', lowest: 'Lowest rating', helpful: 'Most helpful' };
const compare: Record<Sort, (a: Review, b: Review) => number> = {
  newest: (a, b) => b.date.localeCompare(a.date),
  oldest: (a, b) => a.date.localeCompare(b.date),
  highest: (a, b) => b.rating - a.rating,
  lowest: (a, b) => a.rating - b.rating,
  helpful: (a, b) => (b.helpful ?? 0) - (a.helpful ?? 0),
};
const EMPTY = { subject: '', rating: 0, title: '', body: '' };
const MIN = 20;
const PER_PAGE = 4;

export default function ReviewsPage() {
  const toast = useToast();
  const [reviews, setReviews] = useState<Review[]>(data as Review[]);
  const [kind, setKind] = useState<'all' | 'product' | 'service'>('all');
  const [stars, setStars] = useState(0);
  const [sort, setSort] = useState<Sort>('newest');
  const [view, setView] = useState<'detailed' | 'compact'>('detailed');
  const [page, setPage] = useState(1);
  const [voted, setVoted] = useState<string[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof EMPTY, string>>>({});
  const [status, setStatus] = useState<'idle' | 'saving' | 'sent'>('idle');
  const formRef = useRef<HTMLFormElement>(null);
  const [scale, setScale] = useState(0);
  const [face, setFace] = useState(4);
  const [heart, setHeart] = useState(3);
  const [half, setHalf] = useState(3.5);

  const subjects = useMemo(() => [...new Set(reviews.map((r) => r.subject!))], [reviews]);
  const inKind = reviews.filter((r) => kind === 'all' || r.kind === kind);
  const shown = inKind.filter((r) => !stars || r.rating === stars).sort((a, b) => compare[sort](a, b) || a.id.localeCompare(b.id));
  const pages = pageCount(shown.length, PER_PAGE);
  const current = Math.min(page, pages);
  const reset = () => {
    setStars(0);
    setKind('all');
    setPage(1);
  };
  const vote = (id: string) => {
    const on = voted.includes(id);
    setVoted(on ? voted.filter((v) => v !== id) : [...voted, id]);
    setReviews((l) => l.map((r) => (r.id === id ? { ...r, helpful: (r.helpful ?? 0) + (on ? -1 : 1) } : r)));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next = {
      subject: form.subject ? undefined : 'Choose what you are reviewing.',
      rating: form.rating ? undefined : 'Choose a rating.',
      title: form.title.trim() ? undefined : 'Enter a title.',
      body: form.body.trim().length >= MIN ? undefined : form.body.trim() ? `Write at least ${MIN} characters.` : 'Write your review.',
    };
    setErrors(next);
    if (Object.values(next).some(Boolean)) {
      toast.error('Check the form', 'Some fields need your attention.');
      // Move to the first field with a problem once the messages have rendered.
      requestAnimationFrame(() => formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"] input, [aria-invalid="true"]')?.focus());
      return;
    }
    setStatus('saving');
    setTimeout(() => {
      const review: Review = { id: `r${Date.now()}`, author: 'Gopi Ram', rating: form.rating, title: form.title.trim(), body: form.body.trim(), date: new Date().toISOString().slice(0, 10), subject: form.subject, kind: reviews.find((r) => r.subject === form.subject)?.kind, helpful: 0 };
      setReviews((l) => [review, ...l]);
      setForm(EMPTY);
      setStatus('sent');
      reset();
      setSort('newest');
      toast.success('Review added', 'It is at the top of the list.');
    }, 700);
  };
  const set = (p: Partial<typeof EMPTY>) => {
    setForm((f) => ({ ...f, ...p }));
    setErrors((x) => ({ ...x, ...Object.fromEntries(Object.keys(p).map((k) => [k, undefined])) }));
    if (status === 'sent') setStatus('idle');
  };
  const best = reviews.filter((r) => r.rating === 5);

  return (
    <>
      <PageHeader title="Ratings and reviews" description="Rating controls, summaries, review lists and a review form. All reviews are fictional." breadcrumbs={[{ label: 'Feedback and content' }, { label: 'Ratings and reviews' }]} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="grid min-w-0 content-start gap-6">
          <Card title="Customer reviews" subtitle="Select a bar to see only that rating.">
            <RatingSummary stats={ratingStats(inKind)} filter={stars} onFilter={(s) => { setStars(s); setPage(1); }} />
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <SegmentedControl label="Type" value={kind} onChange={(v) => { setKind(v); setPage(1); }} options={[{ value: 'all', label: 'All' }, { value: 'product', label: 'Products' }, { value: 'service', label: 'Services' }]} />
              <Select aria-label="Rating" value={String(stars)} onChange={(e) => { setStars(Number(e.target.value)); setPage(1); }} className="w-36">
                <option value="0">Any rating</option>
                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'star' : 'stars'}</option>)}
              </Select>
              <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value as Sort)} options={Object.entries(SORTS).map(([value, label]) => ({ value, label }))} className="w-44" />
              <SegmentedControl label="Review style" value={view} onChange={setView} options={[{ value: 'detailed', label: 'Detailed' }, { value: 'compact', label: 'Compact' }]} />
            </div>
            <p className="mt-4 text-sm text-fg-muted" role="status">{shown.length} of {reviews.length} reviews</p>
            {shown.length ? (
              <div className={cn('mt-3 grid gap-4', view === 'compact' && 'md:grid-cols-2')}>
                {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((r) => (
                  <ReviewCard
                    key={r.id}
                    review={r}
                    variant={view}
                    actions={
                      <Button size="xs" variant={voted.includes(r.id) ? 'soft' : 'ghost'} tone={voted.includes(r.id) ? 'primary' : 'secondary'} icon="thumbs-up" aria-pressed={voted.includes(r.id)} aria-label={`Helpful: review by ${r.author}`} onClick={() => vote(r.id)}>
                        Helpful ({r.helpful ?? 0})
                      </Button>
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyState compact icon="star" title="No reviews with these filters" actions={<Button size="sm" variant="outline" tone="secondary" onClick={reset}>Show all reviews</Button>} />
            )}
            {pages > 1 && <Pagination className="mt-5" align="center" page={current} total={pages} onChange={setPage} label="Review pages" />}
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card title="Write a review" subtitle="Your review joins the list on this page only.">
            {status === 'sent' && <Alert tone="success" title="Thank you for your review" className="mb-4" />}
            <form ref={formRef} noValidate onSubmit={submit} className="grid gap-4">
              <Field label="Product or service" required error={errors.subject}>
                <Select value={form.subject} onChange={(e) => set({ subject: e.target.value })}>
                  <option value="">Choose one</option>
                  {subjects.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
              <div>
                <p className="mb-1 text-sm font-medium text-fg">Your rating <span className="text-danger" aria-hidden="true">*</span></p>
                <div className="flex flex-wrap items-center gap-3">
                  <RatingChoice value={form.rating} onChange={(rating) => set({ rating })} label="Your rating, required" invalid={!!errors.rating} describedBy={errors.rating ? 'rating-error' : undefined} />
                  <span className="text-sm text-fg-muted">{RATING_WORDS[form.rating - 1]}</span>
                </div>
                {errors.rating && <p id="rating-error" role="alert" className="mt-1 text-sm text-danger-soft-fg">{errors.rating}</p>}
              </div>
              <Field label="Title" required error={errors.title}>
                <Input value={form.title} maxLength={80} onChange={(e) => set({ title: e.target.value })} />
              </Field>
              <Field label="Comment" required error={errors.body} hint={`At least ${MIN} characters.`}>
                <Textarea rows={4} maxLength={600} showCount value={form.body} onChange={(e) => set({ body: e.target.value })} />
              </Field>
              <Button type="submit" loading={status === 'saving'}>Add review</Button>
            </form>
          </Card>
          <Card title="Summary styles">
            <div className="space-y-5">
              <RatingSummary layout="inline" stats={ratingStats(reviews)} />
              <ul className="divide-y divide-border border-y border-border">
                {subjects.map((s) => {
                  const list = reviews.filter((r) => r.subject === s);
                  return (
                    <li key={s} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                      <span className="text-fg">{s}</span>
                      <RatingSummary layout="inline" stats={ratingStats(list)} />
                    </li>
                  );
                })}
              </ul>
              <RatingSummary layout="stacked" stats={ratingStats(reviews.filter((r) => r.kind === 'service'))} />
            </div>
          </Card>
        </div>
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold text-fg">Rating controls</h2>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        <Card title="Faces" subtitle="How was the delivery?">
          <RatingChoice variant="faces" value={face} onChange={setFace} label="How was the delivery?" />
          <p className="mt-3 text-sm text-fg-muted">{RATING_WORDS[face - 1]}</p>
        </Card>
        <Card title="Score from 1 to 10" subtitle="Would you recommend us?">
          <RatingChoice variant="scale" value={scale} onChange={setScale} label="Would you recommend us? 1 is not at all, 10 is very likely" />
          <p className="mt-3 text-sm text-fg-muted">
            {scale ? <Badge tone={scale > 8 ? 'success' : scale > 6 ? 'warning' : 'danger'}>{scale > 8 ? 'Promoter' : scale > 6 ? 'Passive' : 'Detractor'}</Badge> : 'Nothing chosen yet'}
          </p>
        </Card>
        <Card title="Hearts" subtitle="How much do you like it?">
          <RatingChoice variant="hearts" value={heart} onChange={setHeart} label="How much do you like it?" />
          <p className="mt-3 text-sm text-fg-muted">{heart} of 5 hearts</p>
        </Card>
        <Card title="Half stars" subtitle="Click, or use the arrow keys.">
          <Rating value={half} onChange={setHalf} allowHalf size={26} showValue label="Half star rating" />
          <p className="mt-3 text-sm text-fg-muted">More in the <Link to="/ui/components/rating" className="text-link hover:underline">rating component</Link>.</p>
        </Card>
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold text-fg">Quotes for a website</h2>
      <div className="grid gap-6 md:grid-cols-3">
        {best.slice(0, 3).map((r) => <ReviewCard key={r.id} review={r} variant="quote" />)}
      </div>
      <p className="mt-6 text-sm text-fg-muted">
        To approve, answer or remove store reviews, open <Link to="/ecommerce/products/reviews" className="text-link hover:underline">product review moderation</Link>.
      </p>
    </>
  );
}
