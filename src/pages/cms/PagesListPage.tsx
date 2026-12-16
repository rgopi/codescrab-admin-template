import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { Icon } from '@/icons/Icon';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { num } from '../dashboards/kit';
import { statGrid, ToneBadge } from '../ecommerce/shared';
import { cms, useCmsPages, type CmsPage } from './data';

export const PAGE_TONE = { Published: 'success', Draft: 'secondary', Hidden: 'warning' } as const;

export default function PagesListPage() {
  const pages = useCmsPages();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();

  const remove = async (list: CmsPage[], clear?: () => void) => {
    if (list.some((p) => p.slug === '')) return toast.error('The home page cannot be deleted');
    const what = list.length === 1 ? `"${list[0]!.title}"` : `${list.length} pages`;
    if (!(await dialogs.confirm({ title: `Delete ${what}?`, message: 'Links to deleted pages will show a not-found page.', confirmLabel: 'Delete' }))) return;
    cms.removePages(list.map((p) => p.id));
    clear?.();
    toast.success('Deleted', what);
  };

  const columns = useMemo<DataColumn<CmsPage>[]>(
    () => [
      {
        key: 'title',
        header: 'Page',
        sortable: true,
        cell: (p) => (
          <span>
            <span className="block font-medium text-fg">
              {p.parent !== '—' && <span className="text-fg-subtle">{p.parent} / </span>}
              {p.title}
            </span>
            <span className="text-xs text-fg-muted">/{p.slug}</span>
          </span>
        ),
      },
      { key: 'template', header: 'Template', filter: 'select', sortable: true },
      { key: 'author', header: 'Author', filter: 'select', defaultHidden: true },
      { key: 'inMenu', header: 'In menu', accessor: (p) => (p.inMenu ? 'Yes' : 'No'), filter: 'select' },
      { key: 'updated', header: 'Updated', sortable: true },
      { key: 'status', header: 'Status', filter: 'select', cell: (p) => <ToneBadge value={p.status} tones={PAGE_TONE} /> },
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
                { id: 'edit', label: 'Edit', icon: 'edit', onSelect: () => navigate(`/cms/pages/edit?id=${p.id}`) },
                { id: 'dup', label: 'Duplicate', icon: 'copy', onSelect: () => { cms.savePage({ ...p, id: cms.newId('pg'), title: `${p.title} (copy)`, slug: `${p.slug || 'home'}-copy`, status: 'Draft', inMenu: false }); toast.success('Duplicated as a draft'); } },
                { type: 'divider', id: 'd' },
                { id: 'del', label: 'Delete', icon: 'trash', danger: true, disabled: p.slug === '', onSelect: () => void remove([p]) },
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

  return (
    <>
      <PageHeader
        title="Pages"
        description="Static pages of your site, such as About, Contact and policies."
        breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Pages' }]}
        actions={<Button icon="plus" onClick={() => navigate('/cms/pages/create')}>New page</Button>}
      />
      <div className={statGrid}>
        <StatCard label="Pages" value={num(pages.length)} icon="file" />
        <StatCard label="Published" value={num(pages.filter((p) => p.status === 'Published').length)} icon="check-circle" tone="success" />
        <StatCard label="Drafts" value={num(pages.filter((p) => p.status === 'Draft').length)} icon="edit" tone="info" />
        <StatCard label="Hidden" value={num(pages.filter((p) => p.status === 'Hidden').length)} icon="eye-off" tone="warning" />
      </div>
      <DataTable
        data={pages}
        columns={columns}
        rowKey={(p) => p.id}
        searchable
        selectable
        exportFileName="pages"
        onRowClick={(p) => navigate(`/cms/pages/edit?id=${p.id}`)}
        bulkActions={(sel, clear) => (
          <>
            <Button size="sm" variant="outline" tone="secondary" icon="check" onClick={() => { sel.forEach((p) => cms.savePage({ ...p, status: 'Published' })); clear(); toast.success('Published'); }}>
              Publish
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
