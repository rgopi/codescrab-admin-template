import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Avatar } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { num } from '../dashboards/kit';
import { ToneBadge } from '../ecommerce/shared';
import { BLOG_CATEGORIES, categoryName, cms, POST_TONE, usePosts, type Post, type PostStatus } from './data';
import { PostCover } from './shared';

export default function PostListPage() {
  const posts = usePosts();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const [view, setView] = useState<'all' | PostStatus>('all');
  const rows = useMemo(() => posts.filter((p) => view === 'all' || p.status === view), [posts, view]);

  const remove = async (list: Post[], clear?: () => void) => {
    const what = list.length === 1 ? `"${list[0]!.title}"` : `${list.length} posts`;
    if (!(await dialogs.confirm({ title: `Delete ${what}?`, message: 'Deleted posts cannot be recovered.', confirmLabel: 'Delete' }))) return;
    cms.removePosts(list.map((p) => p.id));
    clear?.();
    toast.success('Deleted', what);
  };

  const columns = useMemo<DataColumn<Post>[]>(
    () => [
      {
        key: 'title',
        header: 'Post',
        sortable: true,
        width: '22rem',
        cell: (p) => (
          <span className="flex items-center gap-3">
            <PostCover cover={p.cover} className="h-10 w-14 shrink-0 rounded-md [&_svg]:size-5" />
            <span className="min-w-0">
              <Link to={`/cms/posts/details?id=${p.id}`} onClick={(e) => e.stopPropagation()} className="line-clamp-1 font-medium text-fg hover:text-link">
                {p.title}
              </Link>
              <span className="block text-xs text-fg-muted">/blog/{p.slug}</span>
            </span>
          </span>
        ),
      },
      {
        key: 'author',
        header: 'Author',
        sortable: true,
        filter: 'select',
        cell: (p) => (
          <span className="flex items-center gap-2 whitespace-nowrap">
            <Avatar name={p.author} size="xs" />
            {p.author}
          </span>
        ),
      },
      { key: 'category', header: 'Category', filter: 'select', accessor: (p) => categoryName(p.category), options: BLOG_CATEGORIES.map((c) => c.name), sortable: true },
      { key: 'tags', header: 'Tags', accessor: (p) => p.tags.join(', '), defaultHidden: true },
      { key: 'views', header: 'Views', align: 'end', sortable: true, cell: (p) => (p.views ? num(p.views) : '—') },
      { key: 'comments', header: 'Comments', align: 'end', sortable: true, defaultHidden: true },
      { key: 'date', header: 'Date', sortable: true, accessor: (p) => -p.daysAgo, cell: (p) => <span className="whitespace-nowrap">{p.date}</span> },
      { key: 'status', header: 'Status', filter: 'select', cell: (p) => <ToneBadge value={p.status} tones={POST_TONE} /> },
      {
        key: 'act',
        header: 'Actions',
        align: 'end',
        hideable: false,
        exportable: false,
        cell: (p) => (
          <span onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} className="inline-flex">
            <Dropdown
              placement="bottom-end"
              items={[
                { id: 'view', label: 'Preview', icon: 'eye', onSelect: () => navigate(`/cms/posts/details?id=${p.id}`) },
                { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => navigate(`/cms/posts/edit?id=${p.id}`) },
                {
                  id: 'dup',
                  label: 'Duplicate',
                  icon: 'copy',
                  onSelect: () => {
                    cms.savePost({ ...p, id: cms.newId('post'), title: `${p.title} (copy)`, slug: `${p.slug}-copy`, status: 'Draft', views: 0, comments: 0, daysAgo: 0 });
                    toast.success('Duplicated as a draft');
                  },
                },
                { type: 'divider', id: 'd' },
                { id: 'del', label: 'Delete', icon: 'trash', danger: true, onSelect: () => void remove([p]) },
              ]}
              trigger={(t) => (
                <button type="button" {...t} aria-label={`Actions for ${p.title}`} className="grid size-8 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
                  <Icon name="dots-vertical" size={16} />
                </button>
              )}
            />
          </span>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigate],
  );

  const c = (s: PostStatus) => posts.filter((p) => p.status === s).length;
  return (
    <>
      <PageHeader
        title="Blog posts"
        description="Write, schedule and manage articles."
        breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Posts' }]}
        actions={
          <Button icon="plus" onClick={() => navigate('/cms/posts/create')}>
            New post
          </Button>
        }
      />
      <div className="mb-4 overflow-x-auto">
        <SegmentedControl
          label="Status"
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: `All (${posts.length})` },
            { value: 'Published', label: `Published (${c('Published')})` },
            { value: 'Draft', label: `Drafts (${c('Draft')})` },
            { value: 'Scheduled', label: `Scheduled (${c('Scheduled')})` },
            { value: 'In review', label: `In review (${c('In review')})` },
          ]}
        />
      </div>
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(p) => p.id}
        searchable
        selectable
        defaultPageSize={10}
        exportFileName="posts"
        onRowClick={(p) => navigate(`/cms/posts/edit?id=${p.id}`)}
        bulkActions={(sel, clear) => (
          <>
            <Button size="sm" variant="outline" tone="secondary" icon="check" onClick={() => { cms.updatePosts(sel.map((p) => p.id), { status: 'Published' }); clear(); toast.success('Published', `${sel.length} posts are live.`); }}>
              Publish
            </Button>
            <Button size="sm" variant="outline" tone="secondary" icon="file-text" onClick={() => { cms.updatePosts(sel.map((p) => p.id), { status: 'Draft' }); clear(); toast.success('Moved to drafts'); }}>
              Unpublish
            </Button>
            <Button size="sm" variant="outline" tone="danger" icon="trash" onClick={() => void remove(sel, clear)}>
              Delete
            </Button>
          </>
        )}
      />
    </>
  );
}
