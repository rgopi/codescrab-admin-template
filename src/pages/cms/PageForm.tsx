import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, InputGroup, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { PROSE, RichTextEditor } from '@/plugins/editor/RichTextEditor';
import { sanitizeHtml } from '@/plugins/editor/sanitize';
import { cn } from '@/utilities/cn';
import { AUTHORS, cms, slugify, useCmsPages, type CmsPage, type PageStatus } from './data';
import { SeoFields } from './shared';

const TEMPLATES: CmsPage['template'][] = ['Default', 'Full width', 'Landing', 'Contact', 'Legal'];

/** Shared by Create page and Edit page. */
export function PageForm({ page }: { page?: CmsPage }) {
  const navigate = useNavigate();
  const toast = useToast();
  const pages = useCmsPages();
  const [f, setF] = useState<CmsPage>(
    page ?? { id: '', title: '', slug: '', template: 'Default', status: 'Draft', parent: '—', updated: '', author: AUTHORS[0]!, body: '', seoTitle: '', seoDescription: '', inMenu: false },
  );
  const [slugTouched, setSlugTouched] = useState(!!page);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = (p: Partial<CmsPage>) => setF((x) => ({ ...x, ...p, ...(p.title !== undefined && !slugTouched ? { slug: slugify(p.title) } : {}) }));
  const isHome = page?.slug === '';
  const fullPath = [f.parent !== '—' ? pages.find((p) => p.title === f.parent)?.slug : '', f.slug].filter(Boolean).join('/');

  const save = (status: PageStatus) => {
    const e: Record<string, string> = {};
    if (!f.title.trim()) e.title = 'Enter a title.';
    if (!isHome && !/^[a-z0-9-/]+$/.test(f.slug)) e.slug = 'Use lowercase letters, numbers and hyphens.';
    else if (pages.some((p) => p.slug === f.slug && p.id !== f.id)) e.slug = 'Another page uses this address.';
    setErrors(e);
    if (Object.keys(e).length) return toast.error('Check the highlighted fields');
    const saved = { ...f, id: f.id || cms.newId('pg'), status, updated: 'Just now', seoTitle: f.seoTitle || f.title };
    cms.savePage(saved);
    toast.success(status === 'Published' ? 'Page published' : 'Page saved', saved.title);
    navigate('/cms/pages');
  };

  const editor = (
    <Card>
      <div className="grid gap-4">
        <Field label="Title" required error={errors.title}>
          <Input value={f.title} invalid={!!errors.title} onChange={(e) => set({ title: e.target.value })} className="text-lg" />
        </Field>
        {!isHome && (
          <Field label="Web address" error={errors.slug}>
            <InputGroup before={`yourdomain.com/${fullPath.replace(new RegExp(`${f.slug}$`), '')}`}>
              <Input
                value={f.slug}
                invalid={!!errors.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set({ slug: e.target.value });
                }}
              />
            </InputGroup>
          </Field>
        )}
        <Field label="Content">
          <RichTextEditor value={f.body} onChange={(body) => set({ body })} minHeight="18rem" stickyToolbar aria-label="Page content" />
        </Field>
      </div>
    </Card>
  );

  return (
    <>
      <PageHeader
        title={page ? `Edit ${page.title}` : 'New page'}
        breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Pages', to: '/cms/pages' }, { label: page ? 'Edit' : 'New' }]}
        actions={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => navigate('/cms/pages')}>Cancel</Button>
            <Button variant="outline" tone="secondary" onClick={() => save(f.status === 'Published' ? 'Published' : 'Draft')}>Save</Button>
            {f.status !== 'Published' && <Button icon="send" onClick={() => save('Published')}>Publish</Button>}
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0">
          <Tabs
            tabs={[
              { id: 'edit', label: 'Content', icon: 'edit', content: editor },
              {
                id: 'preview',
                label: 'Preview',
                icon: 'eye',
                content: (
                  <div className="rounded-card border border-border bg-surface p-6 sm:p-10">
                    <h2 className="mb-4 text-3xl font-bold text-fg">{f.title || 'Untitled page'}</h2>
                    <div className={cn(PROSE, 'text-base')} dangerouslySetInnerHTML={{ __html: sanitizeHtml(f.body) }} />
                  </div>
                ),
              },
              { id: 'seo', label: 'SEO', icon: 'search', content: <Card><SeoFields title={f.seoTitle || f.title} description={f.seoDescription} path={`/${fullPath}`} onTitle={(seoTitle) => set({ seoTitle })} onDescription={(seoDescription) => set({ seoDescription })} /></Card> },
            ]}
          />
        </div>
        <Card title="Page settings" className="h-fit">
          <div className="grid gap-4">
            <Field label="Status">
              <Select value={f.status} onChange={(e) => set({ status: e.target.value as PageStatus })}>
                <option>Draft</option>
                <option>Published</option>
                <option value="Hidden">Hidden (link only)</option>
              </Select>
            </Field>
            <Field label="Template" hint="Controls the layout on your site">
              <Select value={f.template} onChange={(e) => set({ template: e.target.value as CmsPage['template'] })}>
                {TEMPLATES.map((t) => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            {!isHome && (
              <Field label="Parent page">
                <Select value={f.parent} onChange={(e) => set({ parent: e.target.value })}>
                  <option>—</option>
                  {pages.filter((p) => p.id !== f.id && p.parent === '—' && p.slug).map((p) => <option key={p.id}>{p.title}</option>)}
                </Select>
              </Field>
            )}
            <Field label="Author">
              <Select value={f.author} onChange={(e) => set({ author: e.target.value })}>
                {AUTHORS.map((a) => <option key={a}>{a}</option>)}
              </Select>
            </Field>
            <Switch checked={f.inMenu} onChange={(inMenu) => set({ inMenu })} label="Show in the main menu" />
          </div>
        </Card>
      </div>
    </>
  );
}
