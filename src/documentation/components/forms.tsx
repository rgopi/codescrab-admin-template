import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Checkbox, ChoiceGroup, Radio, Range, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { FormWizard } from '@/components/forms/FormWizard';
import { FloatingInput, FloatingPasswordInput, FloatingSelect, FloatingTextarea, Input, InputGroup, PasswordInput, Select, Textarea } from '@/components/forms/Input';
import { Dropzone, FileInput } from '@/components/forms/Upload';
import { passwordStrength, rules, useForm } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { cn } from '@/utilities/cn';
import { formatCurrency } from '@/utilities/format';
import { jsxProps, type ComponentDoc } from '../types';

const STATES = [
  { value: 'KA', label: 'Karnataka' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'DL', label: 'Delhi' },
  { value: 'WB', label: 'West Bengal' },
];

function ChoicesDemo() {
  const [items, setItems] = useState({ email: true, sms: false, push: true });
  const all = Object.values(items).every(Boolean);
  const some = Object.values(items).some(Boolean) && !all;
  const [plan, setPlan] = useState('pro');
  return (
    <div className="grid gap-8 sm:grid-cols-2">
      <ChoiceGroup legend="Notifications">
        <Checkbox
          label="All channels"
          checked={all}
          indeterminate={some}
          onChange={() => setItems({ email: !all, sms: !all, push: !all })}
        />
        <div className="ms-6 space-y-2">
          {(['email', 'sms', 'push'] as const).map((k) => (
            <Checkbox key={k} label={k === 'sms' ? 'SMS' : k[0]!.toUpperCase() + k.slice(1)} checked={items[k]} onChange={(e) => setItems((s) => ({ ...s, [k]: e.target.checked }))} />
          ))}
        </div>
      </ChoiceGroup>
      <ChoiceGroup legend="Plan">
        {[
          ['starter', 'Starter', 'Up to 3 projects'],
          ['pro', 'Pro', 'Unlimited projects and reports'],
          ['team', 'Team', 'Everything plus roles and audit log'],
        ].map(([v, l, d]) => (
          <Radio key={v} name="plan" value={v} label={l} description={d} checked={plan === v} onChange={() => setPlan(v!)} />
        ))}
      </ChoiceGroup>
    </div>
  );
}

function SwitchDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [c, setC] = useState(true);
  return (
    <div className="space-y-4">
      <Switch checked={a} onChange={setA} label="Email alerts" description="Get an email when an order ships." />
      <Switch checked={b} onChange={setB} label="Small switch" size="sm" />
      <Switch checked={c} onChange={setC} label="Large switch" size="lg" />
      <Switch checked={false} onChange={() => {}} label="Disabled" disabled />
    </div>
  );
}

function RangeDemo() {
  const [v, setV] = useState(40);
  const [budget, setBudget] = useState(250000);
  return (
    <div className="max-w-md space-y-6">
      <Field label="Volume">
        <Range value={v} onChange={setV} />
      </Field>
      <Field label="Budget">
        <Range value={budget} onChange={setBudget} min={50000} max={1000000} step={10000} format={(n) => formatCurrency(n)} />
      </Field>
    </div>
  );
}

function ValidationDemo() {
  const toast = useToast();
  const schema = {
    name: [rules.required('Enter your name.')],
    email: [rules.required('Enter your email.'), rules.email()],
    phone: [rules.phoneIN()],
    password: [rules.required('Choose a password.'), rules.minLength(8)],
    confirm: [rules.required('Confirm the password.'), rules.matches('password', 'Passwords do not match.')],
    terms: [rules.required('Accept the terms to continue.')],
  };
  const form = useForm({ name: '', email: '', phone: '', password: '', confirm: '', terms: false }, schema);
  const strength = passwordStrength(String(form.values.password));
  return (
    <form
      noValidate
      onSubmit={form.handleSubmit(async (v) => {
        await new Promise((r) => setTimeout(r, 700));
        toast.success('Account created', `Welcome, ${v.name}.`);
        form.reset();
      })}
      className="grid max-w-2xl gap-4 sm:grid-cols-2"
    >
      <Field label="Full name" required error={form.error('name')}>
        <Input {...form.bind('name')} autoComplete="name" />
      </Field>
      <Field label="Email" required error={form.error('email')}>
        <Input {...form.bind('email')} type="email" icon="mail" autoComplete="email" />
      </Field>
      <Field label="Mobile" optional hint="10 digits, e.g. 9876XXXXXX" error={form.error('phone')}>
        <Input {...form.bind('phone')} type="tel" icon="phone" />
      </Field>
      <div className="hidden sm:block" />
      <Field label="Password" required error={form.error('password')}>
        <PasswordInput {...form.bind('password')} autoComplete="new-password" />
      </Field>
      <Field label="Confirm password" required error={form.error('confirm')}>
        <PasswordInput {...form.bind('confirm')} autoComplete="new-password" />
      </Field>
      <div className="sm:col-span-2">
        <div className="flex gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map((i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 flex-1 rounded-full',
                strength.score >= i ? (strength.score <= 1 ? 'bg-danger' : strength.score === 2 ? 'bg-warning' : 'bg-success') : 'bg-surface-muted',
              )}
            />
          ))}
        </div>
        <p className="mt-1 text-xs text-fg-muted">Password strength: {strength.label}</p>
      </div>
      <div className="sm:col-span-2">
        <Checkbox
          name="terms"
          label="I agree to the terms and privacy policy"
          checked={Boolean(form.values.terms)}
          onChange={(e) => form.setValue('terms', e.target.checked)}
          invalid={!!form.error('terms')}
        />
        {form.error('terms') && <p className="mt-1 text-sm text-danger-soft-fg">{form.error('terms')}</p>}
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" loading={form.submitting}>
          Create account
        </Button>
        <Button variant="ghost" tone="secondary" onClick={() => form.reset()}>
          Reset
        </Button>
      </div>
    </form>
  );
}

function WizardDemo() {
  const toast = useToast();
  const [company, setCompany] = useState('');
  const [plan, setPlan] = useState('pro');
  return (
    <FormWizard
      onFinish={() => void toast.success('Workspace created', company)}
      finishLabel="Create workspace"
      steps={[
        {
          id: 'company',
          title: 'Company',
          description: 'Basic details',
          validate: () => (company.trim() ? undefined : 'Enter a company name to continue.'),
          content: (
            <div className="grid max-w-lg gap-4">
              <Field label="Company name" required>
                <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Your Company/Business Name" />
              </Field>
              <Field label="State">
                <Select options={STATES} placeholder="Choose a state" />
              </Field>
            </div>
          ),
        },
        {
          id: 'plan',
          title: 'Plan',
          description: 'Pick a plan',
          content: (
            <ChoiceGroup legend="Plan">
              {['starter', 'pro', 'team'].map((p) => (
                <Radio key={p} name="wiz-plan" label={p[0]!.toUpperCase() + p.slice(1)} checked={plan === p} onChange={() => setPlan(p)} />
              ))}
            </ChoiceGroup>
          ),
        },
        {
          id: 'review',
          title: 'Review',
          description: 'Confirm',
          content: (
            <dl className="grid max-w-sm grid-cols-2 gap-2 text-sm">
              <dt className="text-fg-muted">Company</dt>
              <dd className="font-medium text-fg">{company || '—'}</dd>
              <dt className="text-fg-muted">Plan</dt>
              <dd className="font-medium text-fg capitalize">{plan}</dd>
            </dl>
          ),
        },
      ]}
    />
  );
}

const inputDefaults = { size: 'md', placeholder: 'Type here…', icon: '', invalid: false, disabled: false };

export const formDocs: ComponentDoc[] = [
  {
    slug: 'input',
    name: 'Text input',
    category: 'Forms',
    icon: 'type',
    description: 'Text, email, number and search fields with labels, hints, errors, icons, sizes, password reveal and floating labels.',
    importCode: "import { Input, PasswordInput, FloatingInput, FloatingPasswordInput, FloatingSelect, FloatingTextarea } from '@/components/forms/Input';\nimport { Field } from '@/components/forms/Field';",
    keywords: ['text field', 'textbox', 'password', 'floating label', 'form control'],
    examples: [
      {
        title: 'With a label and hint',
        render: () => (
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <Field label="Full name" hint="As it appears on your PAN card." required>
              <Input placeholder="Gopi Ram" />
            </Field>
            <Field label="Email" optional>
              <Input type="email" icon="mail" placeholder="gopi@yourdomain.com" />
            </Field>
          </div>
        ),
        code: `<Field label="Full name" hint="As it appears on your PAN card." required>
  <Input placeholder="Gopi Ram" />
</Field>
<Field label="Email" optional>
  <Input type="email" icon="mail" placeholder="gopi@yourdomain.com" />
</Field>`,
      },
      {
        title: 'Validation states',
        render: () => (
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <Field label="Username" error="This username is already taken.">
              <Input defaultValue="gopi" />
            </Field>
            <Field label="GSTIN" success="GSTIN verified.">
              <Input defaultValue="29ABCDE1234F1Z5" />
            </Field>
          </div>
        ),
        code: `<Field label="Username" error="This username is already taken.">
  <Input defaultValue="gopi" />
</Field>
<Field label="GSTIN" success="GSTIN verified.">
  <Input defaultValue="29ABCDE1234F1Z5" />
</Field>`,
      },
      {
        title: 'Sizes',
        render: () => (
          <div className="max-w-sm space-y-3">
            <Input size="sm" placeholder="Small" aria-label="Small input" />
            <Input placeholder="Medium" aria-label="Medium input" />
            <Input size="lg" placeholder="Large" aria-label="Large input" />
          </div>
        ),
        code: `<Input size="sm" placeholder="Small" aria-label="Small input" />
<Input placeholder="Medium" aria-label="Medium input" />
<Input size="lg" placeholder="Large" aria-label="Large input" />`,
      },
      {
        title: 'Password and floating label',
        render: () => (
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <Field label="Password">
              <PasswordInput defaultValue="secret-pass" />
            </Field>
            <div className="pt-6">
              <FloatingInput label="Company name" />
            </div>
          </div>
        ),
        code: `<Field label="Password">
  <PasswordInput />
</Field>
<FloatingInput label="Company name" />`,
      },
      {
        title: 'Floating labels',
        description: 'Wrap a control in Field without a label to add a hint, an error or the required mark.',
        render: () => (
          <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
            <Field required hint="We reply to this address."><FloatingInput label="Email" type="email" /></Field>
            <Field error="Use at least 8 characters."><FloatingPasswordInput label="Password" defaultValue="short" autoComplete="off" /></Field>
            <FloatingSelect label="City" options={['Chennai', 'Kochi', 'Pune'].map((c) => ({ value: c, label: c }))} />
            <FloatingInput label="Date" type="date" />
            <div className="sm:col-span-2"><FloatingTextarea label="Notes" rows={3} /></div>
          </div>
        ),
        code: `<Field required hint="We reply to this address.">
  <FloatingInput label="Email" type="email" />
</Field>
<FloatingPasswordInput label="Password" />
<FloatingSelect label="City" options={cities} />
<FloatingTextarea label="Notes" rows={3} />`,
      },
      {
        title: 'Horizontal field',
        render: () => (
          <div className="max-w-xl space-y-3">
            <Field label="Display name" horizontal>
              <Input defaultValue="Gopi" />
            </Field>
            <Field label="Website" horizontal hint="Include https://">
              <Input icon="globe" placeholder="https://" />
            </Field>
          </div>
        ),
        code: `<Field label="Display name" horizontal>
  <Input defaultValue="Gopi" />
</Field>`,
      },
    ],
    playground: {
      controls: [
        { name: 'placeholder', type: 'text', default: 'Type here…' },
        { name: 'size', type: 'select', options: ['sm', 'md', 'lg'], default: 'md' },
        { name: 'icon', type: 'select', options: ['', 'search', 'mail', 'user', 'lock', 'phone'], default: '' },
        { name: 'invalid', type: 'boolean', default: false },
        { name: 'disabled', type: 'boolean', default: false },
      ],
      render: (v) => (
        <div className="w-full max-w-sm">
          <Input
            aria-label="Playground input"
            placeholder={v.placeholder as string}
            size={v.size as never}
            icon={(v.icon as string) || undefined}
            invalid={v.invalid as boolean}
            disabled={v.disabled as boolean}
          />
        </div>
      ),
      code: (v) => `<Input${jsxProps({ ...v, placeholder: v.placeholder }, { ...inputDefaults, placeholder: '' })} />`,
    },
    props: [
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Control height.' },
      { name: 'icon', type: 'string', description: 'Icon at the start of the field.' },
      { name: 'end', type: 'ReactNode', description: 'Content at the end (unit, button, shortcut).' },
      { name: 'invalid', type: 'boolean', description: 'Error styling. Set automatically inside a Field with an error.' },
      { name: 'Field.label / hint / error / success', type: 'ReactNode', description: 'Linked to the control with htmlFor and aria-describedby.' },
      { name: 'Field.required / optional', type: 'boolean', description: 'Shows a required star or an "Optional" tag.' },
      { name: 'Field.horizontal', type: 'boolean', description: 'Label beside the control on wider screens.' },
    ],
    a11y: ['Field links label, hint and error to the control automatically.', 'Errors set aria-invalid and are read by screen readers.', 'The password toggle is a real button with a changing label.'],
  },
  {
    slug: 'textarea',
    name: 'Textarea',
    category: 'Forms',
    icon: 'file',
    description: 'Multi-line text with optional auto-resize and character counter.',
    importCode: "import { Textarea } from '@/components/forms/Input';",
    examples: [
      {
        title: 'Auto-resize with counter',
        render: () => (
          <div className="max-w-xl">
            <Field label="Description" hint="Shown on the product page.">
              <Textarea autoResize showCount maxLength={280} rows={3} placeholder="Describe the product…" />
            </Field>
          </div>
        ),
        code: `<Field label="Description" hint="Shown on the product page.">
  <Textarea autoResize showCount maxLength={280} rows={3} />
</Field>`,
      },
    ],
    props: [
      { name: 'autoResize', type: 'boolean', default: 'false', description: 'Grows with its content.' },
      { name: 'showCount', type: 'boolean', default: 'false', description: 'Shows characters used (and the maxLength when set).' },
      { name: 'invalid', type: 'boolean', description: 'Error styling.' },
    ],
  },
  {
    slug: 'select',
    name: 'Select',
    category: 'Forms',
    icon: 'chevron-down',
    description: 'Native select styled to match, with placeholder, sizes, disabled options and multiple selection.',
    importCode: "import { Select } from '@/components/forms/Input';",
    keywords: ['dropdown', 'picker', 'options'],
    examples: [
      {
        title: 'Basic',
        render: () => (
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <Field label="State">
              <Select options={STATES} placeholder="Choose a state" />
            </Field>
            <Field label="Small, invalid" error="Pick a state.">
              <Select size="sm" options={STATES} placeholder="Choose…" />
            </Field>
          </div>
        ),
        code: `const states = [
  { value: 'KA', label: 'Karnataka' },
  { value: 'MH', label: 'Maharashtra' },
];

<Field label="State">
  <Select options={states} placeholder="Choose a state" />
</Field>`,
      },
      {
        title: 'Multiple',
        render: () => (
          <div className="max-w-xs">
            <Field label="Regions" hint="Hold Ctrl or Cmd to select several.">
              <Select multiple options={STATES} />
            </Field>
          </div>
        ),
        code: `<Select multiple options={states} />`,
      },
    ],
    props: [
      { name: 'options', type: '{ value, label, disabled? }[]', description: 'Options; children also work.' },
      { name: 'placeholder', type: 'string', description: 'Disabled first option shown when empty.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Height.' },
      { name: 'multiple', type: 'boolean', description: 'Native multi-select list.' },
    ],
  },
  {
    slug: 'checkbox-radio',
    name: 'Checkbox and radio',
    category: 'Forms',
    icon: 'check-square',
    description: 'Checkboxes (with indeterminate state) and radios with labels, descriptions and fieldset groups.',
    importCode: "import { Checkbox, Radio, ChoiceGroup } from '@/components/forms/Choice';",
    keywords: ['tick', 'option', 'indeterminate'],
    examples: [
      {
        title: 'Groups',
        render: () => <ChoicesDemo />,
        code: `<ChoiceGroup legend="Notifications">
  <Checkbox label="All channels" checked={all} indeterminate={some} onChange={toggleAll} />
  <Checkbox label="Email" checked={email} onChange={(e) => setEmail(e.target.checked)} />
</ChoiceGroup>

<ChoiceGroup legend="Plan">
  <Radio name="plan" label="Starter" description="Up to 3 projects" checked={plan === 'starter'} onChange={() => setPlan('starter')} />
  <Radio name="plan" label="Pro" description="Unlimited projects" checked={plan === 'pro'} onChange={() => setPlan('pro')} />
</ChoiceGroup>`,
      },
      {
        title: 'Inline and disabled',
        render: () => (
          <ChoiceGroup legend="Delivery" inline>
            <Radio name="d" label="Standard" defaultChecked />
            <Radio name="d" label="Express" />
            <Radio name="d" label="Same day" disabled />
          </ChoiceGroup>
        ),
        code: `<ChoiceGroup legend="Delivery" inline>
  <Radio name="d" label="Standard" defaultChecked />
  <Radio name="d" label="Express" />
  <Radio name="d" label="Same day" disabled />
</ChoiceGroup>`,
      },
    ],
    props: [
      { name: 'label / description', type: 'ReactNode', description: 'Clickable label and helper text.' },
      { name: 'indeterminate', type: 'boolean', description: 'Checkbox only: partly selected.' },
      { name: 'invalid', type: 'boolean', description: 'Error styling.' },
      { name: 'ChoiceGroup.legend / inline / error', type: '…', description: 'Fieldset wrapper with legend, row layout and group error.' },
    ],
  },
  {
    slug: 'switch',
    name: 'Switch',
    category: 'Forms',
    icon: 'sliders',
    description: 'On/off toggle in three sizes with label, description and label position.',
    importCode: "import { Switch } from '@/components/forms/Choice';",
    keywords: ['toggle'],
    examples: [
      {
        title: 'Sizes and states',
        render: () => <SwitchDemo />,
        code: `const [on, setOn] = useState(true);

<Switch checked={on} onChange={setOn} label="Email alerts" description="Get an email when an order ships." />
<Switch checked={on} onChange={setOn} label="Small switch" size="sm" />
<Switch checked={on} onChange={setOn} label="Large switch" size="lg" />`,
      },
    ],
    props: [
      { name: 'checked / onChange', type: 'boolean / (checked) => void', description: 'Controlled value.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Track size.' },
      { name: 'labelPosition', type: "'start' | 'end'", default: "'end'", description: 'Label before or after the track.' },
    ],
    a11y: ['Uses role="switch" with aria-checked; Space toggles it.'],
  },
  {
    slug: 'range',
    name: 'Range slider',
    category: 'Forms',
    icon: 'sliders',
    description: 'Slider with a filled track, value display and custom formatting.',
    importCode: "import { Range } from '@/components/forms/Choice';",
    keywords: ['slider'],
    examples: [
      {
        title: 'Basic and formatted',
        render: () => <RangeDemo />,
        code: `<Range value={volume} onChange={setVolume} />
<Range value={budget} onChange={setBudget} min={50000} max={1000000} step={10000}
  format={(n) => formatCurrency(n)} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'number / (n) => void', description: 'Controlled value.' },
      { name: 'min / max / step', type: 'number', default: '0 / 100 / 1', description: 'Bounds.' },
      { name: 'format', type: '(n) => string', description: 'Formats the shown value.' },
    ],
  },
  {
    slug: 'input-group',
    name: 'Input group',
    category: 'Forms',
    icon: 'layers',
    description: 'Inputs joined with text, icons or buttons before and after.',
    importCode: "import { InputGroup, Input } from '@/components/forms/Input';",
    keywords: ['addon', 'prefix', 'suffix'],
    examples: [
      {
        title: 'Addons',
        render: () => (
          <div className="max-w-md space-y-3">
            <InputGroup before="https://">
              <Input aria-label="Website" placeholder="yourdomain.com" />
            </InputGroup>
            <InputGroup before="₹" after=".00">
              <Input aria-label="Amount" type="number" placeholder="0" />
            </InputGroup>
            <InputGroup after={<Button icon="search">Search</Button>}>
              <Input aria-label="Search orders" placeholder="Search orders…" />
            </InputGroup>
          </div>
        ),
        code: `<InputGroup before="https://">
  <Input aria-label="Website" placeholder="yourdomain.com" />
</InputGroup>
<InputGroup before="₹" after=".00">
  <Input aria-label="Amount" type="number" />
</InputGroup>
<InputGroup after={<Button icon="search">Search</Button>}>
  <Input aria-label="Search orders" />
</InputGroup>`,
      },
    ],
    props: [{ name: 'before / after', type: 'ReactNode', description: 'Addons; buttons are joined seamlessly.' }],
  },
  {
    slug: 'file-upload',
    name: 'File upload',
    category: 'Forms',
    icon: 'cloud-upload',
    description: 'A styled file input and a drag-and-drop zone with type and size checks, image previews, progress and remove.',
    importCode: "import { Dropzone, FileInput } from '@/components/forms/Upload';",
    keywords: ['dropzone', 'drag and drop', 'attachment', 'image upload'],
    examples: [
      {
        title: 'File input',
        render: () => (
          <div className="max-w-md">
            <Field label="Invoice PDF">
              <FileInput accept=".pdf" />
            </Field>
          </div>
        ),
        code: `<Field label="Invoice PDF">
  <FileInput accept=".pdf" onFiles={(files) => console.log(files)} />
</Field>`,
      },
      {
        title: 'Dropzone',
        description: 'Images and PDFs up to 2 MB, at most 4 files. The upload progress here is simulated.',
        render: () => <Dropzone accept={['image/*', '.pdf']} maxSize={2 * 1024 * 1024} maxFiles={4} />,
        code: `<Dropzone
  accept={['image/*', '.pdf']}
  maxSize={2 * 1024 * 1024}
  maxFiles={4}
  onChange={(files) => setFiles(files)}
/>`,
      },
    ],
    props: [
      { name: 'accept', type: 'string[]', description: 'MIME types (image/*) or extensions (.pdf).' },
      { name: 'maxSize', type: 'number', default: '5 MB', description: 'Bytes per file.' },
      { name: 'maxFiles', type: 'number', default: '10', description: 'Upper limit.' },
      { name: 'simulateUpload', type: 'boolean', default: 'true', description: 'Demo progress. Replace with your upload call.' },
      { name: 'onChange', type: '(files: File[]) => void', description: 'Valid files after each change.' },
    ],
    a11y: ['The drop area is a button: Enter or Space opens the file picker.', 'Each file has a labelled remove button.'],
  },
  {
    slug: 'form-validation',
    name: 'Form validation',
    category: 'Forms',
    icon: 'shield-check',
    description: 'useForm hook with rule builders: required, email, length, Indian mobile, matches and custom rules, plus password strength.',
    importCode: "import { useForm, rules, passwordStrength } from '@/components/forms/validation';",
    keywords: ['validate', 'useForm', 'errors', 'password strength', 'sign up'],
    examples: [
      {
        title: 'Sign-up form',
        description: 'Errors show after a field is left or on submit; focus moves to the first invalid field.',
        render: () => <ValidationDemo />,
        code: `const form = useForm(
  { name: '', email: '', password: '', confirm: '' },
  {
    name: [rules.required('Enter your name.')],
    email: [rules.required(), rules.email()],
    password: [rules.required(), rules.minLength(8)],
    confirm: [rules.matches('password', 'Passwords do not match.')],
  },
);

<form noValidate onSubmit={form.handleSubmit(async (values) => save(values))}>
  <Field label="Email" required error={form.error('email')}>
    <Input {...form.bind('email')} type="email" />
  </Field>
  <Button type="submit" loading={form.submitting}>Create account</Button>
</form>`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'useForm(initial, schema)', type: 'hook', description: 'Returns values, errors, error(key), bind(key), setValue, handleSubmit, submitting, isValid, reset.' },
      { name: 'rules.*', type: 'Rule', description: 'required, email, minLength, maxLength, pattern, min, max, url, phoneIN, matches, custom.' },
      { name: 'passwordStrength(pw)', type: '{ score, label, checks }', description: 'Score 0–4 for meters.' },
    ],
  },
  {
    slug: 'form-wizard',
    name: 'Form wizard',
    category: 'Forms',
    icon: 'arrow-right',
    description: 'Multi-step form with a stepper, per-step validation, back/next and jumping back to finished steps.',
    importCode: "import { FormWizard } from '@/components/forms/FormWizard';",
    keywords: ['steps', 'multi step', 'onboarding', 'checkout'],
    examples: [
      {
        title: 'Create a workspace',
        description: 'Try Next with the name empty to see step validation.',
        render: () => <WizardDemo />,
        code: `<FormWizard
  onFinish={create}
  finishLabel="Create workspace"
  steps={[
    { id: 'company', title: 'Company', validate: () => (name ? undefined : 'Enter a company name.'), content: <CompanyStep /> },
    { id: 'plan', title: 'Plan', content: <PlanStep /> },
    { id: 'review', title: 'Review', content: <ReviewStep /> },
  ]}
/>`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'steps', type: 'WizardStep[]', description: 'id, title, description, icon, content and optional validate() returning an error message.' },
      { name: 'onFinish', type: '() => void | Promise<void>', description: 'Called after the last step validates.' },
      { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Stepper position.' },
    ],
  },
];
