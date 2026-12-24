import { useState } from 'react';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { EmptyState } from '@/components/feedback/Feedback';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { useDnd } from '@/plugins/dragdrop/useDnd';
import { cn } from '@/utilities/cn';
import { FormControl } from './FormRenderer';
import { FIELD_TYPES, fieldName, hasOptions, hasPlaceholder, initialValues, newField, type FormFieldDef, type FormFieldType, type FormSchema } from './schema';

export interface FormBuilderProps {
  value: FormSchema;
  onChange: (schema: FormSchema) => void;
  className?: string;
}

const PALETTE = 'palette:';

/** Drag fields onto a form, order them and set their options. Show the result with FormRenderer. */
export function FormBuilder({ value, onChange, className }: FormBuilderProps) {
  const [selected, setSelected] = useState<string | null>(value.fields[0]?.id ?? null);
  const fields = value.fields;
  const field = fields.find((f) => f.id === selected);
  const setFields = (next: FormFieldDef[]) => onChange({ ...value, fields: next });
  const nameOf = (id: string) => (id.startsWith(PALETTE) ? FIELD_TYPES.find((t) => t.type === id.slice(PALETTE.length))!.label : (fields.find((f) => f.id === id)?.label ?? id));

  const insert = (type: FormFieldType, index: number) => {
    const f = newField(type, fields);
    setFields([...fields.slice(0, index), f, ...fields.slice(index)]);
    setSelected(f.id);
  };
  const dnd = useDnd({
    onMove: (from, to, id) => {
      if (from.container === 'palette') insert(id.slice(PALETTE.length) as FormFieldType, to.index);
      else {
        const next = [...fields];
        const [f] = next.splice(from.index, 1);
        next.splice(to.index, 0, f!);
        setFields(next);
      }
    },
    containers: ['palette', 'form'],
    sizes: { palette: FIELD_TYPES.length, form: fields.length },
    itemLabel: nameOf,
    containerLabel: (c) => (c === 'form' ? 'Form' : 'Field types'),
    canDrop: (id, to) => to.container === 'form' || id.startsWith(PALETTE),
  });
  const shown = dnd.arrange({ palette: FIELD_TYPES.map((t) => PALETTE + t.type), form: fields.map((f) => f.id) }, (x) => x).form!;

  const patch = (p: Partial<FormFieldDef>) => setFields(fields.map((f) => (f.id === selected ? { ...f, ...p } : f)));
  const remove = (id: string) => {
    const i = fields.findIndex((f) => f.id === id);
    const next = fields.filter((f) => f.id !== id);
    setFields(next);
    if (id === selected) setSelected(next[Math.min(i, next.length - 1)]?.id ?? null);
  };
  const duplicate = (f: FormFieldDef) => {
    const copy = { ...f, id: newField(f.type, fields).id, name: fieldName(f.name, fields.map((x) => x.name)) };
    const i = fields.indexOf(f);
    setFields([...fields.slice(0, i + 1), copy, ...fields.slice(i + 1)]);
    setSelected(copy.id);
  };

  return (
    <div className={cn('grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[13rem_minmax(0,1fr)] xl:grid-cols-[13rem_minmax(0,1fr)_18rem]', className)}>
      <dnd.Announcer />
      <Card title="Fields" subtitle="Drag onto the form, or press the plus.">
        <div {...dnd.container('palette')} role="list" className="grid gap-1.5 sm:max-lg:grid-cols-3">
          {FIELD_TYPES.map((t, i) => (
            <div key={t.type} {...dnd.item(PALETTE + t.type, { container: 'palette', index: i })} className="flex cursor-grab touch-pan-y items-center gap-2 rounded-control border border-border bg-surface px-2.5 py-1.5 text-sm text-fg outline-none select-none hover:border-border-strong focus-visible:ring-3 focus-visible:ring-ring/40">
              <Icon name={t.icon} size={16} className="shrink-0 text-fg-subtle" />
              <span className="min-w-0 flex-1 truncate">{t.label}</span>
              <button type="button" aria-label={`Add ${t.label.toLowerCase()}`} onClick={() => insert(t.type, fields.length)} className="grid size-6 shrink-0 place-items-center rounded text-fg-muted hover:bg-surface-muted hover:text-fg">
                <Icon name="plus" size={14} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <div className="mb-4 grid gap-2">
          <Input aria-label="Form title" value={value.title} onChange={(e) => onChange({ ...value, title: e.target.value })} className="text-lg font-semibold" />
          <Input aria-label="Form description" placeholder="Description (optional)" value={value.description} onChange={(e) => onChange({ ...value, description: e.target.value })} />
        </div>
        <div {...dnd.container('form')} role="list" className={cn('grid min-h-40 grid-cols-[minmax(0,1fr)] content-start gap-2 rounded-card border border-dashed p-2 sm:grid-cols-2', dnd.state?.to.container === 'form' ? 'border-primary bg-primary-soft/40' : 'border-border-strong')}>
          {!shown.length && <EmptyState compact icon="plus" title="Add your first field" description="Drag a field type here." className="sm:col-span-2" />}
          {shown.map((id) => {
            const f = fields.find((x) => x.id === id);
            if (!f)
              return (
                <div key={id} className="rounded-control border-2 border-dashed border-primary p-4 text-sm font-medium text-primary-soft-fg sm:col-span-2">
                  {nameOf(id)}
                </div>
              );
            const loc = { container: 'form', index: fields.indexOf(f) };
            const p = dnd.item(id, loc, { handle: true });
            return (
              <div
                key={id}
                {...p}
                onClick={() => setSelected(id)}
                className={cn('group relative rounded-control border bg-surface p-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/40', id === selected ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-border-strong', f.width !== 'half' && 'sm:col-span-2', p['data-dragging'] && 'opacity-50')}
              >
                <div className="mb-2 flex items-center gap-1 text-xs text-fg-subtle">
                  <span {...dnd.itemHandle(id, loc)} className="grid size-6 place-items-center rounded hover:bg-surface-muted">
                    <Icon name="dots-vertical" size={14} />
                  </span>
                  <button type="button" aria-pressed={id === selected} aria-label={`Edit ${f.label}`} onClick={() => setSelected(id)} className="truncate hover:text-fg">
                    {FIELD_TYPES.find((t) => t.type === f.type)!.label}
                  </button>
                  <span className="ms-auto flex">
                    <button type="button" aria-label={`Duplicate ${f.label}`} onClick={(e) => { e.stopPropagation(); duplicate(f); }} className="grid size-6 place-items-center rounded hover:bg-surface-muted hover:text-fg">
                      <Icon name="copy" size={14} />
                    </button>
                    <button type="button" aria-label={`Remove ${f.label}`} onClick={(e) => { e.stopPropagation(); remove(id); }} className="grid size-6 place-items-center rounded hover:bg-surface-muted hover:text-danger">
                      <Icon name="trash" size={14} />
                    </button>
                  </span>
                </div>
                {/* Preview only: the real form is shown by FormRenderer. */}
                <div inert className="pointer-events-none">
                  <FormControl field={f} value={initialValues(value)[f.name] ?? ''} onChange={() => undefined} />
                </div>
              </div>
            );
          })}
        </div>
        <Field label="Button text" className="mt-4 max-w-xs">
          <Input value={value.submitLabel} onChange={(e) => onChange({ ...value, submitLabel: e.target.value })} />
        </Field>
      </Card>

      <Card title="Field settings" className="lg:max-xl:col-start-2">
        {!field ? (
          <p className="text-sm text-fg-muted">Choose a field on the form to change it.</p>
        ) : (
          <div className="grid gap-4" key={field.id}>
            <Field label="Label">
              <Input
                value={field.label}
                onChange={(e) => {
                  // The key follows the label until someone edits it.
                  const others = fields.filter((f) => f.id !== field.id).map((f) => f.name);
                  const auto = field.name === fieldName(field.label, others);
                  patch({ label: e.target.value, ...(auto && { name: fieldName(e.target.value, others) }) });
                }}
              />
            </Field>
            {field.type !== 'heading' && (
              <Field label="Key" hint="Name of the value in the submitted data.">
                <Input key={field.name} defaultValue={field.name} onBlur={(e) => patch({ name: fieldName(e.target.value, fields.filter((f) => f.id !== field.id).map((f) => f.name)) })} className="font-mono" />
              </Field>
            )}
            {hasPlaceholder(field.type) && (
              <Field label="Placeholder">
                <Input value={field.placeholder ?? ''} onChange={(e) => patch({ placeholder: e.target.value || undefined })} />
              </Field>
            )}
            <Field label="Help text">
              <Input value={field.help ?? ''} onChange={(e) => patch({ help: e.target.value || undefined })} />
            </Field>
            {hasOptions(field.type) && (
              <Field label="Choices" hint="One on each line.">
                <Textarea rows={4} defaultValue={field.options?.join('\n')} onChange={(e) => patch({ options: [...new Set(e.target.value.split('\n').map((o) => o.trim()).filter(Boolean))] })} />
              </Field>
            )}
            {field.type === 'number' && (
              <div className="grid grid-cols-2 gap-3">
                {(['min', 'max'] as const).map((k) => (
                  <Field key={k} label={k === 'min' ? 'Lowest' : 'Highest'}>
                    <Input type="number" value={field[k] ?? ''} onChange={(e) => patch({ [k]: e.target.value === '' ? undefined : Number(e.target.value) })} />
                  </Field>
                ))}
              </div>
            )}
            {field.type !== 'heading' && (
              <>
                <div>
                  <p className="mb-1.5 text-sm font-medium text-fg">Width</p>
                  <SegmentedControl label="Width" value={field.width ?? 'full'} onChange={(width) => patch({ width })} options={[{ value: 'full', label: 'Full' }, { value: 'half', label: 'Half' }]} />
                </div>
                <Switch checked={!!field.required} onChange={(required) => patch({ required })} label="Required" />
              </>
            )}
            <Field label="Position">
              <Select
                value={fields.indexOf(field)}
                onChange={(e) => {
                  const next = fields.filter((f) => f.id !== field.id);
                  next.splice(Number(e.target.value), 0, field);
                  setFields(next);
                }}
              >
                {fields.map((_, i) => (
                  <option key={i} value={i}>
                    {i + 1} of {fields.length}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        )}
      </Card>
    </div>
  );
}
