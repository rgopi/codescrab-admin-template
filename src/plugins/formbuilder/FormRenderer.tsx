import { useId, useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Rating } from '@/components/data/Display';
import { Checkbox, Radio, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { FileInput } from '@/components/forms/Upload';
import { SignaturePad } from '@/plugins/signature/SignaturePad';
import { cn } from '@/utilities/cn';
import { checkValues, initialValues, type FormFieldDef, type FormSchema, type FormValue, type FormValues } from './schema';

export interface FormRendererProps {
  schema: FormSchema;
  /** Receives the values when every field is valid. */
  onSubmit: (values: FormValues) => void | Promise<void>;
  /** Hide the title and description. */
  hideHeader?: boolean;
  className?: string;
}

/** Shows a form from its JSON, checks the answers and returns the values. */
export function FormRenderer({ schema, onSubmit, hideHeader, className }: FormRendererProps) {
  const [values, setValues] = useState<FormValues>(() => initialValues(schema));
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const errors = submitted ? checkValues(schema, values) : {};
  const set = (name: string, v: FormValue) => setValues((all) => ({ ...all, [name]: v }));

  return (
    <form
      ref={form}
      noValidate
      className={cn('grid gap-5', className)}
      onSubmit={async (e) => {
        e.preventDefault();
        setSubmitted(true);
        const first = schema.fields.find((f) => checkValues(schema, values)[f.name]);
        if (first) {
          form.current?.querySelector<HTMLElement>(`[data-field="${CSS.escape(first.name)}"] :is(input, select, textarea, button)`)?.focus();
          return;
        }
        setBusy(true);
        try {
          await onSubmit(values);
        } finally {
          setBusy(false);
        }
      }}
    >
      {!hideHeader && (
        <div>
          <h2 className="text-xl font-semibold text-fg">{schema.title}</h2>
          {schema.description && <p className="mt-1 text-sm text-fg-muted">{schema.description}</p>}
        </div>
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-5 sm:grid-cols-2">
        {schema.fields.map((f) => (
          <div key={f.id} data-field={f.name} className={cn('min-w-0', f.width !== 'half' && 'sm:col-span-2')}>
            <FormControl field={f} value={values[f.name] ?? ''} onChange={(v) => set(f.name, v)} error={errors[f.name]} />
          </div>
        ))}
      </div>
      <Button type="submit" loading={busy} className="justify-self-start">
        {schema.submitLabel}
      </Button>
    </form>
  );
}

/** One field of a form. The form builder shows it as a preview. */
export function FormControl({ field: f, value, onChange, error }: { field: FormFieldDef; value: FormValue; onChange: (v: FormValue) => void; error?: string }) {
  const id = useId();
  const text = typeof value === 'string' ? value : '';
  const field = { label: f.label, hint: f.help, required: f.required, error };
  switch (f.type) {
    case 'heading':
      return (
        <div className="border-b border-border pb-2">
          <h3 className="font-semibold text-fg">{f.label}</h3>
          {f.help && <p className="mt-0.5 text-sm text-fg-muted">{f.help}</p>}
        </div>
      );
    case 'textarea':
      return (
        <Field {...field}>
          <Textarea rows={4} placeholder={f.placeholder} value={text} onChange={(e) => onChange(e.target.value)} />
        </Field>
      );
    case 'select':
      return (
        <Field {...field}>
          <Select value={text} onChange={(e) => onChange(e.target.value)}>
            <option value="">{f.placeholder || 'Choose'}</option>
            {f.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>
      );
    case 'switch':
      return (
        <>
          <Switch checked={value === true} onChange={onChange} label={f.required ? `${f.label} *` : f.label} description={f.help} />
          {error && <p role="alert" className="mt-1 text-sm text-danger-soft-fg">{error}</p>}
        </>
      );
    case 'file':
      return (
        <Field {...field}>
          <FileInput onFiles={(files) => onChange(files[0] ?? null)} />
        </Field>
      );
    case 'radio':
    case 'checkboxes':
    case 'rating':
    case 'signature':
      return (
        <fieldset aria-describedby={error || f.help ? `${id}-note` : undefined} className="min-w-0">
          <legend className="mb-2 text-sm font-medium text-fg">
            {f.label}
            {f.required && <span className="text-danger" aria-hidden="true"> *</span>}
          </legend>
          {f.type === 'radio' && (
            <div className="grid gap-2">
              {f.options?.map((o) => <Radio key={o} name={id} label={o} checked={value === o} onChange={() => onChange(o)} />)}
            </div>
          )}
          {f.type === 'checkboxes' && (
            <div className="grid gap-2">
              {f.options?.map((o) => {
                const list = Array.isArray(value) ? value : [];
                return <Checkbox key={o} label={o} checked={list.includes(o)} onChange={(e) => onChange(e.target.checked ? [...list, o] : list.filter((x) => x !== o))} />;
              })}
            </div>
          )}
          {f.type === 'rating' && <Rating value={typeof value === 'number' ? value : 0} onChange={onChange} label={f.label} size={26} />}
          {f.type === 'signature' && <SignaturePad label={f.label} onChange={onChange} />}
          {(error || f.help) && (
            <p id={`${id}-note`} className={cn('mt-1.5 text-sm', error ? 'text-danger-soft-fg' : 'text-fg-muted')}>
              {error ?? f.help}
            </p>
          )}
        </fieldset>
      );
    default:
      return (
        <Field {...field}>
          <Input
            type={f.type === 'phone' ? 'tel' : f.type}
            placeholder={f.placeholder}
            min={f.min}
            max={f.max}
            value={text}
            onChange={(e) => onChange(e.target.value)}
          />
        </Field>
      );
  }
}
