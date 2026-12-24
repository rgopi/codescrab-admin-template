/** The JSON a form is made of, with checks for imported files and submitted values. */

export type FormFieldType = 'text' | 'email' | 'phone' | 'number' | 'date' | 'textarea' | 'select' | 'radio' | 'checkboxes' | 'switch' | 'rating' | 'file' | 'signature' | 'heading';

export interface FormFieldDef {
  id: string;
  type: FormFieldType;
  label: string;
  /** Key in the submitted values. */
  name: string;
  placeholder?: string;
  help?: string;
  required?: boolean;
  /** Choices of select, radio and checkboxes. */
  options?: string[];
  min?: number;
  max?: number;
  width?: 'full' | 'half';
}
export interface FormSchema {
  title: string;
  description: string;
  submitLabel: string;
  fields: FormFieldDef[];
}
export type FormValue = string | boolean | number | string[] | File | null;
export type FormValues = Record<string, FormValue>;

export const FIELD_TYPES: { type: FormFieldType; label: string; icon: string }[] = [
  { type: 'text', label: 'Short text', icon: 'type' },
  { type: 'textarea', label: 'Long text', icon: 'align-left' },
  { type: 'email', label: 'Email', icon: 'mail' },
  { type: 'phone', label: 'Phone', icon: 'phone' },
  { type: 'number', label: 'Number', icon: 'hash' },
  { type: 'date', label: 'Date', icon: 'calendar' },
  { type: 'select', label: 'Dropdown', icon: 'list' },
  { type: 'radio', label: 'One choice', icon: 'radio-button' },
  { type: 'checkboxes', label: 'Many choices', icon: 'check-square' },
  { type: 'switch', label: 'Yes or no', icon: 'toggle-right' },
  { type: 'rating', label: 'Rating', icon: 'star' },
  { type: 'file', label: 'File upload', icon: 'file-upload' },
  { type: 'signature', label: 'Signature', icon: 'signature' },
  { type: 'heading', label: 'Section title', icon: 'heading' },
];
export const hasOptions = (t: FormFieldType) => t === 'select' || t === 'radio' || t === 'checkboxes';
export const hasPlaceholder = (t: FormFieldType) => ['text', 'textarea', 'email', 'phone', 'number', 'select'].includes(t);

/** "Full name" becomes "full_name", with a number when it is taken. */
export function fieldName(label: string, taken: string[]): string {
  const base = label.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '') || 'field';
  let name = base;
  for (let n = 2; taken.includes(name); n++) name = `${base}_${n}`;
  return name;
}

let next = 0;
const fieldId = () => `field-${Date.now().toString(36)}${(next++).toString(36)}`;

export function newField(type: FormFieldType, existing: FormFieldDef[]): FormFieldDef {
  const label = FIELD_TYPES.find((t) => t.type === type)!.label;
  return {
    id: fieldId(),
    type,
    label,
    name: fieldName(label, existing.map((f) => f.name)),
    ...(hasOptions(type) && { options: ['First choice', 'Second choice', 'Third choice'] }),
  };
}

/** Reads a form from JSON. Throws a message to show when it is not a form. */
export function parseSchema(input: unknown): FormSchema {
  const v = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  if (!Array.isArray(v.fields)) throw new Error('This file is not a form. It needs a "fields" list.');
  const text = (x: unknown, fallback = '') => (typeof x === 'string' ? x.slice(0, 2000) : fallback);
  const fields: FormFieldDef[] = [];
  for (const raw of v.fields as unknown[]) {
    const f = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const type = FIELD_TYPES.find((t) => t.type === f.type)?.type;
    if (!type) throw new Error(`Field ${fields.length + 1} has an unknown type: ${String(f.type)}.`);
    const label = text(f.label, 'Untitled');
    const options = Array.isArray(f.options) ? [...new Set(f.options.map(String).filter(Boolean))] : [];
    fields.push({
      id: fieldId(),
      type,
      label,
      name: fieldName(text(f.name) || label, fields.map((x) => x.name)),
      ...(text(f.placeholder) && { placeholder: text(f.placeholder) }),
      ...(text(f.help) && { help: text(f.help) }),
      ...(f.required === true && { required: true }),
      ...(f.width === 'half' && { width: 'half' as const }),
      ...(hasOptions(type) && { options: options.length ? options : ['First choice'] }),
      ...(typeof f.min === 'number' && { min: f.min }),
      ...(typeof f.max === 'number' && { max: f.max }),
    });
  }
  return { title: text(v.title, 'Untitled form'), description: text(v.description), submitLabel: text(v.submitLabel) || 'Submit', fields };
}

/** JSON to save or send. Ids are left out because they are made again on import. */
export const schemaJson = (s: FormSchema) => JSON.stringify({ ...s, fields: s.fields.map(({ id: _id, ...f }) => f) }, null, 2);

export function initialValues(schema: FormSchema): FormValues {
  return Object.fromEntries(
    schema.fields.filter((f) => f.type !== 'heading').map((f) => [f.name, f.type === 'switch' ? false : f.type === 'rating' ? 0 : f.type === 'checkboxes' ? [] : f.type === 'file' ? null : '']),
  );
}

/** Errors by field name. */
export function checkValues(schema: FormSchema, values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const f of schema.fields) {
    if (f.type === 'heading') continue;
    const v = values[f.name];
    const empty = v === '' || v === null || v === undefined || v === false || v === 0 || (Array.isArray(v) && !v.length);
    if (empty && !(f.type === 'number' && v === 0)) {
      if (f.required) errors[f.name] = hasOptions(f.type) ? 'Choose an answer.' : f.type === 'switch' ? 'Turn this on to continue.' : f.type === 'signature' ? 'Add your signature.' : 'This field is required.';
      continue;
    }
    if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v))) errors[f.name] = 'Enter a valid email address.';
    if (f.type === 'phone' && !/^\+?[\d\s()-]{8,18}$/.test(String(v))) errors[f.name] = 'Enter a valid phone number.';
    if (f.type === 'number') {
      const n = Number(v);
      if (!Number.isFinite(n)) errors[f.name] = 'Enter a number.';
      else if (f.min !== undefined && n < f.min) errors[f.name] = `Must be at least ${f.min}.`;
      else if (f.max !== undefined && n > f.max) errors[f.name] = `Must be at most ${f.max}.`;
    }
  }
  return errors;
}
