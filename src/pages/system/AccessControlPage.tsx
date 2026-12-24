import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Can } from '@/components/access/Can';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { LISTED_PAGES } from '@/configuration/pages';
import { useI18n } from '@/i18n';
import { Icon } from '@/icons/Icon';
import { MODULES, moduleFor, pageAllowed, roleById, ROLES, setRole, usePermissions, useRole } from '@/services/access';
import { cn } from '@/utilities/cn';

const CODE = `import { Can } from '@/components/access/Can';
import { useCan } from '@/services/access';

// Hide a button
<Can module="orders" action="delete">
  <Button tone="danger">Delete order</Button>
</Can>

// Or check in code
const can = useCan();
if (can('invoices', 'export')) exportInvoices();

// Protect a page: add its start to PAGE_MODULES in src/services/access.ts
['/reports', 'dashboard'],`;

export default function AccessControlPage() {
  const role = useRole();
  const permissions = usePermissions();
  const { t } = useI18n();
  const toast = useToast();
  const guarded = useMemo(() => LISTED_PAGES.filter((p) => moduleFor(p.path)), []);
  const open = guarded.filter((p) => pageAllowed(permissions[role], p.path));
  const done = (what: string) => toast.success(`${what} is allowed`, `The ${roleById(role).name} role has this permission.`);

  return (
    <>
      <PageHeader
        title="Role-based access"
        description="Choose a role to see the menu, the pages and the buttons change."
        actions={
          <Link to="/users/roles" className={buttonClass({ variant: 'outline' })}>
            Edit permissions
          </Link>
        }
      />
      <div role="group" aria-label="Role" className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {ROLES.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={r.id === role}
            onClick={() => setRole(r.id)}
            className={cn('rounded-card border p-4 text-start transition', r.id === role ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-border-strong')}
          >
            <span className="flex items-center justify-between gap-2 font-semibold text-fg">
              {t(r.name)}
              {r.id === role && <Icon name="check" size={18} className="text-primary" />}
            </span>
            <span className="mt-1 block text-sm text-fg-muted">{r.description}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card title="Buttons for this role" subtitle="A button the role may not use is not shown.">
          <div className="flex flex-wrap gap-2">
            <Can module="orders" action="create">
              <Button icon="plus" onClick={() => done('Creating orders')}>Create order</Button>
            </Can>
            <Can module="products" action="edit">
              <Button variant="outline" icon="edit" onClick={() => done('Editing products')}>Edit product</Button>
            </Can>
            <Can module="invoices" action="export">
              <Button variant="outline" icon="download" onClick={() => done('Exporting invoices')}>Export invoices</Button>
            </Can>
            <Can module="users" action="delete">
              <Button variant="outline" tone="danger" icon="trash" onClick={() => done('Deleting users')}>Delete user</Button>
            </Can>
          </div>
          <Can module="settings" fallback={<Alert tone="warning" className="mt-4">This role can't open the workspace settings.</Alert>}>
            <Alert tone="success" className="mt-4">
              This role can open the workspace settings.
            </Alert>
          </Can>
        </Card>
        <Card title="Pages for this role" subtitle={`${open.length} of ${guarded.length} protected pages. All other pages are open to everyone.`}>
          <ul className="grid gap-2.5 text-sm">
            {MODULES.map((m) => {
              const pages = guarded.filter((p) => moduleFor(p.path) === m.id);
              const ok = pages.filter((p) => pageAllowed(permissions[role], p.path));
              return (
                <li key={m.id} className="flex items-center justify-between gap-3">
                  <span className="text-fg">{m.label}</span>
                  <Badge tone={!ok.length ? 'danger' : ok.length < pages.length ? 'warning' : 'success'} size="sm">
                    {ok.length} of {pages.length} pages
                  </Badge>
                </li>
              );
            })}
          </ul>
        </Card>
        <CodeBlock title="Use it in your pages" code={CODE} className="lg:col-span-2" />
      </div>
      <Alert tone="info" className="mt-6" title="Check the role on your server too">
        Hiding pages and buttons keeps the screen simple, but anyone can change code in their own browser. Your API must refuse requests the role may not make.
      </Alert>
    </>
  );
}
