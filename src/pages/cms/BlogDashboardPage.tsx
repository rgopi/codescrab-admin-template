import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { AreaChart, PieChart } from '@/plugins/charts/Charts';
import { DashboardHeader, num, RankList, trend, usePeriod, periodScale } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { BLOG_CATEGORIES, POST_TONE, useComments, usePosts } from './data';

export default function BlogDashboardPage() {
  const [period, setPeriod] = usePeriod();
  const posts = usePosts();
  const comments = useComments();
  const navigate = useNavigate();
  const s = periodScale[period];
  const published = posts.filter((p) => p.status === 'Published');
  const views = published.reduce((a, p) => a + p.views, 0);
  const daily = trend(21, 30, Math.round(views / 40), 0.01, 0.25);
  const top = [...published].sort((a, b) => b.views - a.views).slice(0, 5);
  const pending = comments.filter((c) => c.status === 'Pending');
  const queue = posts.filter((p) => p.status !== 'Published');

  return (
    <>
      <DashboardHeader
        title="Blog dashboard"
        description="Traffic, top posts, drafts and comments waiting for you."
        period={period}
        onPeriod={setPeriod}
        action={
          <Button icon="plus" onClick={() => navigate('/cms/posts/create')}>
            New post
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Page views" value={num(Math.round(views * s * 0.4))} change={14.2} icon="eye" />
        <StatCard label="Published posts" value={num(published.length)} changeLabel={`${queue.length} in the queue`} icon="file-text" tone="info" />
        <StatCard label="Comments to review" value={num(pending.length)} icon="chat" tone="warning" />
        <StatCard label="Newsletter sign-ups" value={num(Math.round(418 * s))} change={6.8} icon="mail" tone="success" />
      </div>
      <div className="mb-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <AreaChart title="Daily page views" labels={daily.map((_, i) => String(((i + 16) % 30) + 1))} series={[{ name: 'Views', data: daily }]} showLegend={false} />
        <PieChart
          title="Views by category"
          innerRatio={0.6}
          data={BLOG_CATEGORIES.map((c) => ({ label: c.name, value: published.filter((p) => p.category === c.id).reduce((a, p) => a + p.views, 0) }))}
          centerLabel="Views"
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <Card title="Top posts" actions={<Link to="/cms/posts" className="text-sm text-link hover:underline">All posts</Link>}>
          <RankList
            items={top.map((p) => ({
              id: p.id,
              label: <Link to={`/cms/posts/details?id=${p.id}`} className="hover:text-link">{p.title}</Link>,
              sub: `${p.author} · ${p.readMinutes} min read`,
              value: num(p.views),
              progress: (p.views / top[0]!.views) * 100,
            }))}
          />
        </Card>
        <Card title="Publishing queue">
          <ul className="space-y-3">
            {queue.map((p) => (
              <li key={p.id} className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <Link to={`/cms/posts/edit?id=${p.id}`} className="block truncate text-sm font-medium text-fg hover:text-link">
                    {p.title}
                  </Link>
                  <p className="text-xs text-fg-muted">
                    {p.author} {p.status === 'Scheduled' && `· ${p.date}`}
                  </p>
                </div>
                <Badge tone={POST_TONE[p.status]} size="sm">
                  {p.status}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Comments to review" actions={<Link to="/cms/comments" className="text-sm text-link hover:underline">Moderate</Link>}>
          <ul className="space-y-4">
            {pending.slice(0, 4).map((c) => (
              <li key={c.id} className="flex gap-3">
                <Avatar name={c.author} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-fg">{c.author}</p>
                  <p className="line-clamp-2 text-sm text-fg-muted">{c.body}</p>
                </div>
              </li>
            ))}
            {pending.length === 0 && <li className="text-sm text-fg-muted">All caught up.</li>}
          </ul>
        </Card>
      </div>
    </>
  );
}
