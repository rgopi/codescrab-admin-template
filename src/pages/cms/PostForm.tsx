import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, InputGroup, Select, Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { RichTextEditor } from '@/plugins/editor/RichTextEditor';
import { TagInput } from '@/plugins/inputs/Combobox';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { AUTHORS, BLOG_CATEGORIES, cms, COVERS, POST_TONE, slugify, usePosts, type Post, type PostStatus } from './data';
import { SeoFields } from './shared';

const words = (html: string) => html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

/** Shared by Create post and Edit post. */
export function PostForm({ post }: { post?: Post }) {
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const posts = usePosts();
  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(!!post);
  const [body, setBody] = useState(post?.body ?? '');
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [category, setCategory] = useState(post?.category ?? 'guides');
  const [tags, setTags] = useState<string[]>(post?.tags ?? []);
  const [author, setAuthor] = useState(post?.author ?? AUTHORS[0]!);
  const [status, setStatus] = useState<PostStatus>(post?.status ?? 'Draft');
  const [when, setWhen] = useState('');
  const [featured, setFeatured] = useState(post?.featured ?? false);
  const [allowComments, setAllowComments] = useState(true);
  const [cover, setCover] = useState(post?.cover ?? 0);
  const [seoTitle, setSeoTitle] = useState(post?.seoTitle ?? '');
  const [seoDesc, setSeoDesc] = useState(post?.seoDescription ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slugTouched) setSlug(slugify(title));
  }, [title, slugTouched]);
  // Warn before leaving the browser tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  const touch = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setDirty(true);
  };

  const save = async (nextStatus: PostStatus) => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = 'Enter a title.';
    if (!slug) e.slug = 'Enter a web address.';
    else if (!/^[a-z0-9-]+$/.test(slug)) e.slug = 'Use lowercase letters, numbers and hyphens.';
    else if (posts.some((p) => p.slug === slug && p.id !== post?.id)) e.slug = 'Another post uses this address.';
    if (nextStatus !== 'Draft' && words(body) < 20) e.body = 'Write at least 20 words before publishing.';
    if (nextStatus === 'Scheduled' && !when) e.when = 'Pick a date and time.';
    setErrors(e);
    if (Object.keys(e).length) return toast.error('Check the highlighted fields');
    setSaving(true);
    await new Promise((r) => setTimeout(r, 500));
    const saved: Post = {
      ...(post ?? { views: 0, comments: 0, daysAgo: 0 }),
      id: post?.id ?? cms.newId('post'),
      title: title.trim(),
      slug,
      body,
      excerpt: excerpt || body.replace(/<[^>]+>/g, ' ').trim().slice(0, 160),
      category,
      tags,
      author,
      status: nextStatus,
      date: nextStatus === 'Scheduled' ? new Date(when).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      featured,
      cover,
      readMinutes: Math.max(1, Math.round(words(body) / 200)),
      seoTitle: seoTitle || title,
      seoDescription: seoDesc,
    } as Post;
    cms.savePost(saved);
    setSaving(false);
    setDirty(false);
    toast.success(nextStatus === 'Published' ? 'Post published' : nextStatus === 'Scheduled' ? 'Post scheduled' : 'Draft saved', saved.title);
    if (!post || nextStatus !== 'Draft') navigate(`/cms/posts/details?id=${saved.id}`);
  };

  const cancel = async () => {
    if (!dirty || (await dialogs.confirm({ title: 'Leave without saving?', message: 'Your changes will be lost.', confirmLabel: 'Leave', tone: 'danger' }))) navigate('/cms/posts');
  };

  return (
    <>
      <PageHeader
        title={post ? 'Edit post' : 'New post'}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            {post && <Badge tone={POST_TONE[post.status]}>{post.status}</Badge>}
            <span>{words(body)} words · {Math.max(1, Math.round(words(body) / 200))} min read</span>
            {dirty && <span className="text-warning-soft-fg">Unsaved changes</span>}
          </span>
        }
        breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Posts', to: '/cms/posts' }, { label: post ? 'Edit' : 'New' }]}
        actions={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => void cancel()}>
              Cancel
            </Button>
            <Button variant="outline" tone="secondary" loading={saving && status === 'Draft'} onClick={() => void save('Draft')}>
              Save draft
            </Button>
            <Button icon={status === 'Scheduled' ? 'calendar' : 'send'} loading={saving && status !== 'Draft'} onClick={() => void save(status === 'Draft' ? 'Published' : status)}>
              {status === 'Scheduled' ? 'Schedule' : status === 'In review' ? 'Send for review' : post?.status === 'Published' ? 'Update' : 'Publish'}
            </Button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card>
            <div className="grid gap-4">
              <Field label="Title" required error={errors.title}>
                <Input value={title} invalid={!!errors.title} onChange={(e) => touch(setTitle)(e.target.value)} placeholder="A clear, specific headline" className="text-lg" />
              </Field>
              <Field label="Web address" error={errors.slug}>
                <InputGroup before="yourdomain.com/blog/">
                  <Input
                    value={slug}
                    invalid={!!errors.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      touch(setSlug)(e.target.value);
                    }}
                  />
                </InputGroup>
              </Field>
              <Field label="Content" error={errors.body}>
                <RichTextEditor value={body} onChange={touch(setBody)} placeholder="Start writing…" minHeight="20rem" stickyToolbar invalid={!!errors.body} aria-label="Post content" />
              </Field>
              <Field label="Excerpt" optional hint={`Shown on the blog list and in social shares · ${excerpt.length}/200`}>
                <Textarea rows={2} maxLength={200} value={excerpt} onChange={(e) => touch(setExcerpt)(e.target.value)} />
              </Field>
            </div>
          </Card>
          <Card title="Search engine listing">
            <SeoFields title={seoTitle || title} description={seoDesc || excerpt} path={`/blog/${slug}`} onTitle={touch(setSeoTitle)} onDescription={touch(setSeoDesc)} />
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Publish">
            <div className="grid gap-4">
              <Field label="Status">
                <Select value={status} onChange={(e) => touch(setStatus)(e.target.value as PostStatus)}>
                  <option value="Draft">Draft</option>
                  <option value="In review">In review</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Published">Published</option>
                </Select>
              </Field>
              {status === 'Scheduled' && (
                <Field label="Publish on" error={errors.when}>
                  <Input type="datetime-local" value={when} invalid={!!errors.when} onChange={(e) => touch(setWhen)(e.target.value)} />
                </Field>
              )}
              <Field label="Author">
                <Select value={author} onChange={(e) => touch(setAuthor)(e.target.value)}>
                  {AUTHORS.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </Select>
              </Field>
              <Switch checked={featured} onChange={touch(setFeatured)} label="Feature on the blog home" />
              <Switch checked={allowComments} onChange={touch(setAllowComments)} label="Allow comments" />
            </div>
          </Card>
          <Card title="Organise">
            <div className="grid gap-4">
              <Field label="Category">
                <Select value={category} onChange={(e) => touch(setCategory)(e.target.value)}>
                  {BLOG_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Tags" hint="Press Enter after each tag">
                <TagInput value={tags} onChange={touch(setTags)} placeholder="Add a tag" />
              </Field>
            </div>
          </Card>
          <Card title="Cover">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Cover colour">
              {COVERS.map((g, i) => (
                <button
                  key={g}
                  type="button"
                  aria-label={`Cover ${i + 1}`}
                  aria-pressed={cover === i}
                  onClick={() => touch(setCover)(i)}
                  className={cn('h-12 w-16 rounded-lg bg-gradient-to-br ring-offset-2 ring-offset-surface', g, cover === i && 'ring-2 ring-primary')}
                />
              ))}
            </div>
            <p className="mt-2 text-xs text-fg-muted">Replace with an image upload from the media library in your app.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
