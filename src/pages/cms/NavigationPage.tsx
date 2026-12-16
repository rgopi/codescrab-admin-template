import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { BLOG_CATEGORIES, useCmsPages } from './data';

interface Item {
  id: string;
  label: string;
  url: string;
  kind: 'Page' | 'Category' | 'Custom link';
  depth: 0 | 1;
  newTab: boolean;
}
type MenuId = 'header' | 'footer' | 'mobile';

const item = (id: string, label: string, url: string, kind: Item['kind'] = 'Page', depth: 0 | 1 = 0): Item => ({ id, label, url, kind, depth, newTab: false });
const INITIAL: Record<MenuId, Item[]> = {
  header: [
    item('h1', 'Home', '/'),
    item('h2', 'Shop', '/shop', 'Custom link'),
    item('h3', 'Clothing', '/shop/clothing', 'Category', 1),
    item('h4', 'Home and kitchen', '/shop/home-kitchen', 'Category', 1),
    item('h5', 'Blog', '/blog', 'Custom link'),
    item('h6', 'About us', '/about'),
    item('h7', 'Our story', '/about/story', 'Page', 1),
    item('h8', 'Contact', '/contact'),
  ],
  footer: [item('f1', 'Shipping policy', '/shipping-policy'), item('f2', 'Returns and refunds', '/returns'), item('f3', 'Privacy policy', '/privacy'), item('f4', 'Terms of use', '/terms'), { ...item('f5', 'Instagram', 'https://instagram.com/yourdomain', 'Custom link'), newTab: true }],
  mobile: [item('m1', 'Home', '/'), item('m2', 'Shop', '/shop', 'Custom link'), item('m3', 'Track order', '/track', 'Custom link'), item('m4', 'Contact', '/contact')],
};

export default function NavigationPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const pages = useCmsPages();
  const [menus, setMenus] = useState(INITIAL);
  const [menu, setMenu] = useState<MenuId>('header');
  const [edit, setEdit] = useState<Item | null>(null);
  const [error, setError] = useState('');
  const [dirty, setDirty] = useState(false);
  const items = menus[menu];
  const put = (list: Item[]) => {
    // A sub-item needs a parent above it.
    if (list[0]?.depth === 1) list = [{ ...list[0], depth: 0 }, ...list.slice(1)];
    setMenus((m) => ({ ...m, [menu]: list }));
    setDirty(true);
  };
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const l = [...items];
    [l[i], l[j]] = [l[j]!, l[i]!];
    put(l);
  };
  const indent = (i: number, depth: 0 | 1) => put(items.map((x, k) => (k === i ? { ...x, depth } : x)));
  const add = (kind: Item['kind'], label: string, url: string) => {
    put([...items, item(`n${Date.now()}`, label, url, kind)]);
    toast.success('Added to the menu', label);
  };
  const saveEdit = () => {
    if (!edit) return;
    if (!edit.label.trim()) return setError('Enter a label.');
    if (!/^(\/|https?:\/\/)/.test(edit.url)) return setError('Start the link with / or https://');
    put(items.some((x) => x.id === edit.id) ? items.map((x) => (x.id === edit.id ? edit : x)) : [...items, edit]);
    setEdit(null);
  };
  const remove = async (x: Item) => {
    const kids = items.findIndex((y) => y.id === x.id);
    const hasChildren = x.depth === 0 && items[kids + 1]?.depth === 1;
    if (hasChildren && !(await dialogs.confirm({ title: `Remove ${x.label}?`, message: 'Its sub-items move up a level.', confirmLabel: 'Remove' }))) return;
    put(items.filter((y) => y.id !== x.id));
  };

  return (
    <>
      <PageHeader
        title="Navigation"
        description="Build the menus shown in your site header, footer and mobile drawer."
        breadcrumbs={[{ label: 'Blog and CMS' }, { label: 'Navigation' }]}
        actions={
          <Button icon="check" disabled={!dirty} onClick={() => { setDirty(false); toast.success('Menus saved'); }}>
            Save menus
          </Button>
        }
      />
      <div className="mb-4 overflow-x-auto">
        <SegmentedControl
          label="Menu"
          value={menu}
          onChange={setMenu}
          options={[
            { value: 'header', label: `Header (${menus.header.length})` },
            { value: 'footer', label: `Footer (${menus.footer.length})` },
            { value: 'mobile', label: `Mobile (${menus.mobile.length})` },
          ]}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-6">
          <Card title="Add pages">
            <ul className="space-y-1">
              {pages.filter((p) => p.status !== 'Draft').map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate text-fg">{p.title}</span>
                  <Button size="xs" variant="ghost" icon="plus" aria-label={`Add ${p.title}`} onClick={() => add('Page', p.title, `/${p.slug}`)} />
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Add categories">
            <ul className="space-y-1">
              {BLOG_CATEGORIES.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="truncate text-fg">{c.name}</span>
                  <Button size="xs" variant="ghost" icon="plus" aria-label={`Add ${c.name}`} onClick={() => add('Category', c.name, `/blog/category/${c.id}`)} />
                </li>
              ))}
            </ul>
          </Card>
          <Button variant="outline" tone="secondary" icon="link" block onClick={() => { setError(''); setEdit(item(`n${Date.now()}`, '', 'https://', 'Custom link')); }}>
            Add custom link
          </Button>
        </div>
        <div className="min-w-0 space-y-6">
          <Card title="Menu structure" subtitle="Use the arrows to reorder. Indent an item to make it a drop-down under the item above.">
            {items.length === 0 ? (
              <p className="text-sm text-fg-muted">This menu is empty. Add pages or links from the left.</p>
            ) : (
              <ol className="space-y-2" aria-label={`${menu} menu items`}>
                {items.map((x, i) => (
                  <li key={x.id} className={cn('flex flex-wrap items-center gap-2 rounded-control border border-border bg-surface px-3 py-2 sm:flex-nowrap', x.depth === 1 && 'ms-6 sm:ms-10')}>
                    <Icon name={x.depth ? 'corner-down-right' : 'menu'} size={16} className="shrink-0 text-fg-subtle" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-fg">
                        {x.label} {x.newTab && <Icon name="external-link" size={12} className="inline text-fg-subtle" />}
                      </span>
                      <span className="block truncate text-xs text-fg-muted">{x.url}</span>
                    </span>
                    <span className="hidden sm:block">
                      <Badge size="sm" tone="secondary" variant="outline">{x.kind}</Badge>
                    </span>
                    <span className="flex w-full shrink-0 justify-end border-t border-border pt-1 sm:w-auto sm:border-0 sm:pt-0">
                      <Button size="xs" variant="ghost" icon="arrow-up" aria-label={`Move ${x.label} up`} disabled={i === 0} onClick={() => move(i, -1)} />
                      <Button size="xs" variant="ghost" icon="arrow-down" aria-label={`Move ${x.label} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)} />
                      {x.depth === 0 ? (
                        <Button size="xs" variant="ghost" icon="indent" aria-label={`Make ${x.label} a sub-item`} disabled={i === 0} onClick={() => indent(i, 1)} />
                      ) : (
                        <Button size="xs" variant="ghost" icon="outdent" aria-label={`Move ${x.label} to the top level`} onClick={() => indent(i, 0)} />
                      )}
                      <Button size="xs" variant="ghost" icon="edit" aria-label={`Edit ${x.label}`} onClick={() => { setError(''); setEdit(x); }} />
                      <Button size="xs" variant="ghost" tone="danger" icon="trash" aria-label={`Remove ${x.label}`} onClick={() => void remove(x)} />
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>
          <Card title="Preview">
            <nav aria-label="Menu preview" className="flex flex-wrap gap-x-6 gap-y-3 rounded-control bg-surface-muted px-4 py-3 text-sm">
              {items.map((x, i) =>
                x.depth === 0 ? (
                  <div key={x.id} className="group relative">
                    <span className="font-medium text-fg">
                      {x.label}
                      {items[i + 1]?.depth === 1 && <Icon name="chevron-down" size={14} className="ms-0.5 inline" />}
                    </span>
                    {items[i + 1]?.depth === 1 && (
                      <span className="block text-xs text-fg-muted">
                        {items.slice(i + 1).reduce<string[]>((acc, y, k, arr) => (arr.slice(0, k + 1).every((z) => z.depth === 1) ? [...acc, y.label] : acc), []).join(' · ')}
                      </span>
                    )}
                  </div>
                ) : null,
              )}
            </nav>
          </Card>
        </div>
      </div>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit && items.some((x) => x.id === edit.id) ? 'Edit menu item' : 'Add custom link'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={saveEdit}>Save</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4">
            <Field label="Label" required error={error && !edit.label.trim() ? error : undefined}>
              <Input autoFocus value={edit.label} onChange={(e) => setEdit({ ...edit, label: e.target.value })} />
            </Field>
            <Field label="Link" required error={error && edit.label.trim() ? error : undefined}>
              <Input value={edit.url} onChange={(e) => setEdit({ ...edit, url: e.target.value })} />
            </Field>
            <Field label="Level">
              <Select value={edit.depth} onChange={(e) => setEdit({ ...edit, depth: Number(e.target.value) as 0 | 1 })}>
                <option value={0}>Top level</option>
                <option value={1}>Sub-item</option>
              </Select>
            </Field>
            <Switch checked={edit.newTab} onChange={(newTab) => setEdit({ ...edit, newTab })} label="Open in a new tab" />
          </div>
        )}
      </Modal>
    </>
  );
}
