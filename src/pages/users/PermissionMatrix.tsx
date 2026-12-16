import { Checkbox } from '@/components/forms/Choice';
import { Icon } from '@/icons/Icon';
import { ACTIONS, MODULES, type Action, type ModuleId, type PermissionSet } from './data';

const LABEL: Record<Action, string> = { view: 'View', create: 'Create', edit: 'Edit', delete: 'Delete', export: 'Export' };

/** Modules × actions grid. Editable with `onChange`, read-only without it. */
export function PermissionMatrix({ value, onChange, caption }: { value: PermissionSet; onChange?: (next: PermissionSet) => void; caption: string }) {
  const toggle = (m: ModuleId, a: Action, on: boolean) => {
    if (!onChange) return;
    let list = on ? [...new Set([...value[m], a])] : value[m].filter((x) => x !== a);
    // Every other action needs "view"; removing view removes them all.
    if (on && a !== 'view' && !list.includes('view')) list = ['view', ...list];
    if (!on && a === 'view') list = [];
    onChange({ ...value, [m]: ACTIONS.filter((x) => list.includes(x)) });
  };
  const toggleRow = (m: ModuleId, on: boolean) => onChange?.({ ...value, [m]: on ? [...ACTIONS] : [] });

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[36rem] text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-xs text-fg-muted">
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Module
            </th>
            {ACTIONS.map((a) => (
              <th key={a} scope="col" className="px-2 py-2.5 text-center font-medium">
                {LABEL[a]}
              </th>
            ))}
            {onChange && (
              <th scope="col" className="px-4 py-2.5 text-end font-medium">
                All
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {MODULES.map((m) => {
            const row = value[m.id];
            return (
              <tr key={m.id} className="border-b border-border last:border-0 hover:bg-surface-muted/50">
                <th scope="row" className="px-4 py-2.5 text-start font-medium text-fg">
                  {m.label}
                </th>
                {ACTIONS.map((a) => {
                  const on = row.includes(a);
                  return (
                    <td key={a} className="px-2 py-2.5 text-center">
                      {onChange ? (
                        <span className="inline-flex">
                          <Checkbox checked={on} onChange={(e) => toggle(m.id, a, e.target.checked)} aria-label={`${LABEL[a]} ${m.label}`} />
                        </span>
                      ) : on ? (
                        <Icon name="check" size={16} className="inline text-success" label="Allowed" />
                      ) : (
                        <span className="text-fg-subtle" aria-label="Not allowed">
                          –
                        </span>
                      )}
                    </td>
                  );
                })}
                {onChange && (
                  <td className="px-4 py-2.5 text-end">
                    <span className="inline-flex">
                      <Checkbox checked={row.length === ACTIONS.length} indeterminate={row.length > 0 && row.length < ACTIONS.length} onChange={(e) => toggleRow(m.id, e.target.checked)} aria-label={`All actions for ${m.label}`} />
                    </span>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
