import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { PROSE } from '@/plugins/editor/RichTextEditor';
import { sanitizeHtml } from '@/plugins/editor/sanitize';
import { Sparkline } from '@/plugins/charts/Charts';
import { cn } from '@/utilities/cn';
import { num, trend } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';
import { categoryName, cms, POST_TONE, useComments, usePosts } from './data';
import { PostCover, SearchPreview } from './shared';

export default function PostDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const posts = usePosts();
  const comments = useComments();
  const post = posts.find((p) => p.id === params.get('id')) ?? posts[0]!;
  const own = comments.filter((c) => c.postId === post.id && c.status === 'Approved');
  const [reply, setReply] = useState('');

  return (
    <>
      <PageHeader
        title={post.title}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <Badge tone={POST_TONE[post.status]} dot>
              {post.status}
            </Badge>
            {post.date} · {post.readMinutes} min read
          </span>
        }
        breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Posts', to: '/cms/posts' }, { label: 'Preview' }]}
        actions={
          <>
            <Button variant="outline" tone="secondary" icon="copy" onClick={() => void navigator.clipboard?.writeText(`https://yourdomain.com/blog/${post.slug}`).then(() => toast.success('Link copied'))}>
              Copy link
            </Button>
            <Button icon="edit" onClick={() => navigate(`/cms/posts/edit?id=${post.id}`)}>
              Edit
            </Button>
          </>
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="min-w-0 overflow-hidden rounded-card border border-border bg-surface">
          <PostCover cover={post.cover} className="h-48 sm:h-64 [&_svg]:size-16" />
          <div className="mx-auto max-w-2xl p-5 sm:p-8">
            <p className="text-sm font-medium text-primary">{categoryName(post.category)}</p>
            <h2 className="mt-1 text-2xl font-bold text-fg sm:text-3xl">{post.title}</h2>
            <div className="mt-4 flex items-center gap-3 text-sm text-fg-muted">
              <Avatar name={post.author} size="sm" />
              <span>
                <span className="block font-medium text-fg">{post.author}</span>
                {post.date}
              </span>
            </div>
            <p className="mt-6 text-lg text-fg-muted">{post.excerpt}</p>
            <div className={cn(PROSE, 'mt-4 text-base')} dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.body) }} />
            <div className="mt-6 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <Badge key={t} tone="secondary" variant="outline">
                  #{t}
                </Badge>
              ))}
            </div>
            <section className="mt-10 border-t border-border pt-6" aria-labelledby="comments-h">
              <h3 id="comments-h" className="text-lg font-semibold text-fg">
                Comments ({own.length})
              </h3>
              <ul className="mt-4 space-y-5">
                {own.map((c) => (
                  <li key={c.id} className="flex gap-3">
                    <Avatar name={c.author} size="sm" />
                    <div>
                      <p className="text-sm">
                        <span className="font-medium text-fg">{c.author}</span> <span className="text-fg-muted">· {c.date}</span>
                      </p>
                      <p className="text-sm text-fg">{c.body}</p>
                    </div>
                  </li>
                ))}
                {own.length === 0 && <li className="text-sm text-fg-muted">No comments yet.</li>}
              </ul>
              <form
                className="mt-6"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reply.trim()) return;
                  cms.addComment({ id: cms.newId('cm'), postId: post.id, author: 'Gopi Ram', email: 'gopi@yourdomain.com', body: reply.trim(), date: 'Just now', status: 'Approved' });
                  setReply('');
                  toast.success('Comment posted');
                }}
              >
                <Textarea rows={3} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply as Gopi Ram" aria-label="Write a comment" />
                <Button type="submit" size="sm" className="mt-2" disabled={!reply.trim()}>
                  Post comment
                </Button>
              </form>
            </section>
          </div>
        </article>
        <div className="space-y-6">
          <Card title="Performance">
            <p className="text-3xl font-semibold text-fg tabular-nums">{num(post.views)}</p>
            <p className="text-sm text-fg-muted">views</p>
            {post.views > 0 && <Sparkline data={trend(post.views, 14, post.views / 30, 0.02, 0.3)} className="mt-3 h-12 w-full" />}
            <InfoList className="mt-4" items={[['Comments', num(post.comments + own.length)], ['Average read', `${Math.max(1, post.readMinutes - 1)} min 40 s`], ['Shares', num(Math.round(post.views / 37))]]} />
          </Card>
          <Card title="Details">
            <InfoList items={[['Category', categoryName(post.category)], ['Author', post.author], ['Featured', post.featured ? 'Yes' : 'No'], ['Address', <Link key="a" to={`/cms/posts/edit?id=${post.id}`} className="text-link hover:underline">/blog/{post.slug}</Link>]]} />
          </Card>
          <Card title="Search preview">
            <SearchPreview title={post.seoTitle} description={post.seoDescription} path={`/blog/${post.slug}`} />
          </Card>
          <p className="flex items-center gap-1 text-xs text-fg-muted">
            <Icon name="info" size={14} /> Comments here are approved ones only. <Link to="/cms/comments" className="text-link hover:underline">Moderate</Link>
          </p>
        </div>
      </div>
    </>
  );
}
