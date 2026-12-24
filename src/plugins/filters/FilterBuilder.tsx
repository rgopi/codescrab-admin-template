import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Input, Select } from '@/components/forms/Input';
import { cn } from '@/utilities/cn';
import { emptyFilter, isGroup, newRule, OPERATORS, type FilterField, type FilterGroup, type FilterOp, type FilterRule } from './filter';

export interface FilterBuilderProps {
  fields: FilterField[];
  value: FilterGroup;
  onChange: (value: FilterGroup) => void;
  /** Levels of groups inside groups. Default 3. */
  maxDepth?: number;
  className?: string;
}

/** Builds and/or rules for a list. Test rows with matchesFilter(value, row, fields). */
export function FilterBuilder({ fields, value, onChange, maxDepth = 3, className }: FilterBuilderProps) {
  return <Group fields={fields} group={value} onChange={onChange} depth={1} maxDepth={maxDepth} name="Filter" className={className} />;
}

interface GroupProps {
  fields: FilterField[];
  group: FilterGroup;
  onChange: (g: FilterGroup) => void;
  onRemove?: () => void;
  depth: number;
  maxDepth: number;
  name: string;
  className?: string;
}

function Group({ fields, group, onChange, onRemove, depth, maxDepth, name, className }: GroupProps) {
  const setItem = (id: string, next: FilterRule | FilterGroup | null) => onChange({ ...group, items: group.items.flatMap((i) => (i.id === id ? (next ? [next] : []) : [i])) });
  const add = (item: FilterRule | FilterGroup) => onChange({ ...group, items: [...group.items, item] });
  return (
    <div role="group" aria-label={name} className={cn('grid gap-3 rounded-card border border-border p-3', depth % 2 ? 'bg-surface' : 'bg-surface-muted', className)}>
      <div className="flex flex-wrap items-center gap-2">
        <SegmentedControl
          label={`${name}: match`}
          size="xs"
          value={group.join}
          onChange={(join) => onChange({ ...group, join })}
          options={[{ value: 'and', label: 'All rules' }, { value: 'or', label: 'Any rule' }]}
        />
        <Button size="xs" variant={group.not ? 'solid' : 'outline'} tone={group.not ? 'warning' : 'secondary'} aria-pressed={!!group.not} title="Turn the result around" onClick={() => onChange({ ...group, not: !group.not })}>
          Not
        </Button>
        <div className="ms-auto flex flex-wrap gap-1">
          <Button size="xs" variant="ghost" icon="plus" onClick={() => add(newRule(fields[0]!))}>
            Rule
          </Button>
          {depth < maxDepth && (
            <Button size="xs" variant="ghost" icon="plus" onClick={() => add({ ...emptyFilter(), join: group.join === 'and' ? 'or' : 'and', items: [newRule(fields[0]!)] })}>
              Group
            </Button>
          )}
          {onRemove && <Button size="xs" variant="ghost" tone="danger" icon="trash" iconOnly aria-label={`Remove ${name.toLowerCase()}`} onClick={onRemove} />}
        </div>
      </div>
      {!group.items.length && <p className="px-1 py-2 text-sm text-fg-muted">No rules yet. Add a rule to narrow the list.</p>}
      {group.items.map((item, i) => {
        const word = i ? (group.join === 'and' ? 'and' : 'or') : 'Where';
        return (
          <div key={item.id} className="grid grid-cols-[minmax(0,1fr)] items-start gap-2 sm:grid-cols-[3rem_minmax(0,1fr)]">
            <span className="text-xs font-medium text-fg-muted sm:pt-2 sm:text-end">{word}</span>
            {isGroup(item) ? (
              <Group fields={fields} group={item} onChange={(g) => setItem(item.id, g)} onRemove={() => setItem(item.id, null)} depth={depth + 1} maxDepth={maxDepth} name={`Group ${i + 1}`} />
            ) : (
              <Rule fields={fields} rule={item} index={i + 1} onChange={(r) => setItem(item.id, r)} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Rule({ fields, rule, index, onChange }: { fields: FilterField[]; rule: FilterRule; index: number; onChange: (r: FilterRule | null) => void }) {
  const field = fields.find((f) => f.key === rule.field) ?? fields[0]!;
  const options = field.type === 'boolean' ? ['yes', 'no'] : field.options;
  const label = (what: string) => `${what}, rule ${index}`;
  const inputType = field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select size="sm" className="w-full sm:w-36" aria-label={label('Field')} value={field.key} onChange={(e) => onChange({ ...newRule(fields.find((f) => f.key === e.target.value)!), id: rule.id })}>
        {fields.map((f) => (
          <option key={f.key} value={f.key}>
            {f.label}
          </option>
        ))}
      </Select>
      <Select size="sm" className="w-full sm:w-40" aria-label={label('Condition')} value={rule.op} onChange={(e) => onChange({ ...rule, op: e.target.value as FilterOp })}>
        {OPERATORS[field.type].map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </Select>
      {rule.op !== 'empty' && rule.op !== 'notEmpty' && (
        <span className="flex min-w-0 flex-1 basis-32 items-center gap-2">
          {options ? (
            <Select size="sm" aria-label={label('Value')} value={rule.value} onChange={(e) => onChange({ ...rule, value: e.target.value })}>
              {field.type !== 'boolean' && <option value="">Choose</option>}
              {options.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </Select>
          ) : (
            <Input size="sm" type={inputType} placeholder={inputType === 'text' ? 'Value' : undefined} aria-label={label(rule.op === 'between' ? 'From' : 'Value')} value={rule.value} onChange={(e) => onChange({ ...rule, value: e.target.value })} />
          )}
          {rule.op === 'between' && (
            <>
              <span className="text-xs text-fg-muted">to</span>
              <Input size="sm" type={inputType} aria-label={label('To')} value={rule.to ?? ''} onChange={(e) => onChange({ ...rule, to: e.target.value })} />
            </>
          )}
        </span>
      )}
      <Button size="sm" variant="ghost" tone="secondary" icon="close" iconOnly aria-label={`Remove rule ${index}`} onClick={() => onChange(null)} />
    </div>
  );
}
