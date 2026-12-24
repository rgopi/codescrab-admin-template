import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { AvatarGroup } from '@/components/data/Display';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { audit } from '@/services/audit';
import { cn } from '@/utilities/cn';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { ACTIONS, DEFAULT_PERMISSIONS, MODULES, ROLES, userStore, usePermissions, useUsers, type PermissionSet, type RoleId } from './data';
import { PermissionMatrix } from './PermissionMatrix';

const same = (a: PermissionSet, b: PermissionSet) => MODULES.every((m) => a[m.id].join() === b[m.id].join());

export default function RolesPage() {
  const users = useUsers();
  const saved = usePermissions();
  const toast = useToast();
  const dialogs = useDialogs();
  const [roleId, setRoleId] = useState<RoleId>('manager');
  const [draft, setDraft] = useState<PermissionSet>(saved[roleId]);
  const role = ROLES.find((r) => r.id === roleId)!;
  const dirty = !same(draft, saved[roleId]);
  const members = users.filter((u) => u.role === roleId);
  const granted = useMemo(() => MODULES.reduce((n, m) => n + draft[m.id].length, 0), [draft]);

  useEffect(() => setDraft(saved[roleId]), [roleId, saved]);

  const pick = async (id: RoleId) => {
    if (id === roleId) return;
    if (dirty && !(await dialogs.confirm({ title: 'Discard unsaved changes?', message: `Your changes to ${role.name} will be lost.`, confirmLabel: 'Discard', tone: 'warning' }))) return;
    setRoleId(id);
  };

  return (
    <>
      <PageHeader title="Roles and permissions" description="Decide what each role can see and change. Every member gets the permissions of their role." />
      <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <nav aria-label="Roles" className="grid content-start gap-2">
          {ROLES.map((r) => {
            const n = users.filter((u) => u.role === r.id).length;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => void pick(r.id)}
                aria-current={r.id === roleId ? 'true' : undefined}
                className={cn('rounded-card border p-4 text-start transition', r.id === roleId ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-border-strong')}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-fg">{r.name}</span>
                  <Badge tone={r.tone} size="sm">
                    {n} {n === 1 ? 'member' : 'members'}
                  </Badge>
                </span>
                <span className="mt-1 block text-xs text-fg-muted">{r.description}</span>
              </button>
            );
          })}
        </nav>

        <div className="grid min-w-0 content-start gap-4">
          {role.id === 'admin' && (
            <Alert tone="info" title="Administrator always has every permission">
              This built-in role can't be limited, so at least one person can always manage the workspace.
            </Alert>
          )}
          <Card
            title={role.name}
            subtitle={`${granted} of ${MODULES.length * ACTIONS.length} permissions${role.system ? ' · built-in role' : ''}`}
            flush
            actions={members.length > 0 && <AvatarGroup people={members.map((m) => ({ name: m.name }))} max={5} size="sm" />}
            footer={
              role.id !== 'admin' && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Button variant="ghost" tone="secondary" icon="refresh" onClick={() => setDraft(DEFAULT_PERMISSIONS[roleId])}>
                    Restore defaults
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" tone="secondary" disabled={!dirty} onClick={() => setDraft(saved[roleId])}>
                      Cancel
                    </Button>
                    <Button
                      disabled={!dirty}
                      onClick={() => {
                        const changed = MODULES.filter((m) => saved[roleId][m.id].join() !== draft[m.id].join());
                        audit('Users', 'Changed the permissions of a role', role.name, { level: 'warning', changes: changed.map((m) => [m.label, saved[roleId][m.id].join(', ') || 'None', draft[m.id].join(', ') || 'None']) });
                        userStore.setPermissions(roleId, draft);
                        toast.success('Permissions saved', `${members.length} ${members.length === 1 ? 'member' : 'members'} get the new access straight away.`);
                      }}
                    >
                      Save changes
                    </Button>
                  </div>
                </div>
              )
            }
          >
            <PermissionMatrix caption={`Permissions for ${role.name}`} value={draft} onChange={role.id === 'admin' ? undefined : setDraft} />
          </Card>
          {dirty && (
            <p role="status" className="text-sm text-warning-soft-fg">
              You have unsaved changes.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
