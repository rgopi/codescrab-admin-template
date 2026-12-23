import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Checkbox, ChoiceGroup, Radio, Range, Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { FormWizard } from '@/components/forms/FormWizard';
import { FloatingInput, FloatingPasswordInput, FloatingSelect, FloatingTextarea, Input, InputGroup, PasswordInput, Select, Textarea } from '@/components/forms/Input';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import { Dropzone, FileInput } from '@/components/forms/Upload';
import { rules, useForm } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { DatePicker, TimePicker } from '@/plugins/datepicker/Pickers';
import { ColorPicker } from '@/plugins/inputs/ColorPicker';
import { Autocomplete, MultiSelect, TagInput } from '@/plugins/inputs/Combobox';
import { formatCurrency } from '@/utilities/format';

const DEPARTMENTS = ['Sales', 'Support', 'Finance', 'Operations', 'Marketing'];
const SKILLS = ['React', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Testing', 'Design', 'SQL', 'DevOps'].map((s) => ({ value: s.toLowerCase(), label: s }));
const CITIES = ['Chennai', 'Coimbatore', 'Bengaluru', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi', 'Kolkata', 'Kochi', 'Madurai'].map((c) => ({ value: c, label: c }));

const contactSchema = {
  name: [rules.required('Enter your name.')],
  email: [rules.required('Enter your email address.'), rules.email()],
  phone: [rules.required('Enter your mobile number.'), rules.phoneIN()],
  department: [rules.required('Choose a department.')],
  message: [rules.required('Write a message.'), rules.minLength(20)],
  terms: [rules.required('Accept the terms to continue.')],
};

const floatingSchema = {
  name: [rules.required('Enter your name.')],
  email: [rules.required('Enter your email address.'), rules.email()],
  password: [rules.required('Choose a password.'), rules.minLength(8)],
  guests: [rules.required('Enter a number.'), rules.min(1), rules.max(20)],
  date: [rules.required('Choose a date.')],
  room: [rules.required('Choose a room.')],
};

function FloatingLabels() {
  const toast = useToast();
  const form = useForm({ name: '', email: '', password: '', guests: '', date: '', room: '', notes: '' }, floatingSchema);
  const submit = form.handleSubmit(() => {
    toast.success('The form is valid', 'Demo only, nothing was sent.');
    form.reset();
  });
  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field required error={form.error('name')}><FloatingInput label="Full name" autoComplete="name" {...form.bind('name')} /></Field>
      <Field required error={form.error('email')} hint="For the confirmation."><FloatingInput label="Email" type="email" autoComplete="email" placeholder="gopi@yourdomain.com" {...form.bind('email')} /></Field>
      <Field required error={form.error('password')} hint="At least 8 characters."><FloatingPasswordInput label="Password" autoComplete="new-password" {...form.bind('password')} /></Field>
      <Field required error={form.error('guests')}><FloatingInput label="Guests" type="number" min={1} max={20} {...form.bind('guests')} /></Field>
      <Field required error={form.error('date')}><FloatingInput label="Date" type="date" {...form.bind('date')} /></Field>
      <Field required error={form.error('room')}><FloatingSelect label="Room" options={['Garden', 'Terrace', 'Hall'].map((r) => ({ value: r, label: r }))} {...form.bind('room')} /></Field>
      <Field className="sm:col-span-2" hint="Optional."><FloatingTextarea label="Notes" rows={3} {...form.bind('notes')} /></Field>
      <FloatingInput label="Booking number" defaultValue="BK-1048" disabled />
      <div className="flex items-center gap-2">
        <Button type="submit">Check the form</Button>
        <Button variant="ghost" tone="secondary" onClick={() => form.reset()}>Clear</Button>
      </div>
    </form>
  );
}

function ValidatedForm() {
  const toast = useToast();
  const form = useForm({ name: '', email: '', phone: '', department: '', message: '', terms: false }, contactSchema);
  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 600));
    toast.success('Message sent', `Thanks, ${v.name}. We will reply to ${v.email}.`);
    form.reset();
  });
  return (
    <form noValidate onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <Field label="Full name" required error={form.error('name')}>
        <Input {...form.bind('name')} autoComplete="name" placeholder="Gopi Ram" />
      </Field>
      <Field label="Email" required error={form.error('email')}>
        <Input {...form.bind('email')} type="email" autoComplete="email" icon="mail" placeholder="gopi@yourdomain.com" />
      </Field>
      <Field label="Mobile number" required hint="10 digits, with or without +91." error={form.error('phone')}>
        <Input {...form.bind('phone')} type="tel" autoComplete="tel" icon="phone" placeholder="+91 9876XXXXXX" />
      </Field>
      <Field label="Department" required error={form.error('department')}>
        <Select {...form.bind('department')}>
          <option value="">Choose…</option>
          {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
        </Select>
      </Field>
      <Field label="Message" required hint={`${String(form.values.message).length}/500`} error={form.error('message')} className="sm:col-span-2">
        <Textarea {...form.bind('message')} rows={4} maxLength={500} placeholder="How can we help?" />
      </Field>
      <div className="sm:col-span-2">
        <Checkbox
          name="terms"
          checked={!!form.values.terms}
          onChange={(e) => form.setValue('terms', e.target.checked)}
          invalid={!!form.error('terms')}
          label="I agree to the terms and privacy policy"
        />
        {form.error('terms') && <p className="mt-1 text-sm text-danger" role="alert">{form.error('terms')}</p>}
      </div>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <Button type="submit" tone="primary" icon="send" loading={form.submitting} loadingText="Sending…">Send message</Button>
        <Button variant="outline" onClick={() => form.reset()}>Reset</Button>
      </div>
    </form>
  );
}

function HorizontalForm() {
  const toast = useToast();
  const [pw, setPw] = useState('');
  return (
    <form
      className="grid gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        toast.info('Settings saved', 'This is a demo form; nothing left the browser.');
      }}
    >
      <Field label="Company" horizontal><Input defaultValue="Your Company/Business Name" /></Field>
      <Field label="Website" horizontal><Input type="url" defaultValue="https://yourdomain.com" icon="globe" /></Field>
      <Field label="New password" horizontal hint="At least 8 characters with a number and a symbol.">
        <div className="grid gap-2">
          <PasswordInput value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
          <PasswordStrength password={pw} showChecks={false} />
        </div>
      </Field>
      <Field label="Plan" horizontal>
        <ChoiceGroup inline>
          <Radio name="plan" label="Starter" defaultChecked />
          <Radio name="plan" label="Business" />
          <Radio name="plan" label="Enterprise" />
        </ChoiceGroup>
      </Field>
      <div className="sm:ps-[calc(33%+1rem)]">
        <Button type="submit" tone="primary">Save settings</Button>
      </div>
    </form>
  );
}

function Controls() {
  const [email, setEmail] = useState(true);
  const [sms, setSms] = useState(false);
  const [budget, setBudget] = useState(45000);
  const [opacity, setOpacity] = useState(70);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="grid gap-4">
        <div className="grid gap-2">
          <p className="text-sm font-medium text-fg">Small, medium and large</p>
          <Input size="sm" placeholder="Small" aria-label="Small input" />
          <Input placeholder="Medium" aria-label="Medium input" />
          <Input size="lg" placeholder="Large" aria-label="Large input" />
        </div>
        <Field label="Amount">
          <InputGroup before="₹" after=".00"><Input type="number" defaultValue={2499} aria-label="Amount in rupees" /></InputGroup>
        </Field>
        <FloatingInput label="Floating label" />
        <Field label="Read only"><Input readOnly value="INV-2026-0142" /></Field>
        <Field label="Disabled"><Input disabled value="Cannot edit" /></Field>
        <Field label="With an error" error="This username is taken."><Input defaultValue="gopi" invalid /></Field>
      </div>
      <div className="grid content-start gap-5">
        <ChoiceGroup legend="Interests">
          <Checkbox label="Product updates" defaultChecked />
          <Checkbox label="Offers and discounts" description="At most one email a week." />
          <Checkbox label="Partial selection" indeterminate />
          <Checkbox label="Disabled option" disabled />
        </ChoiceGroup>
        <ChoiceGroup legend="Delivery speed">
          <Radio name="speed" label="Standard" description="3 to 5 days, free" defaultChecked />
          <Radio name="speed" label="Express" description="Next day, ₹149" />
        </ChoiceGroup>
        <div className="grid gap-3">
          <Switch checked={email} onChange={setEmail} label="Email alerts" />
          <Switch checked={sms} onChange={setSms} label="SMS alerts" description="Standard charges apply." />
        </div>
        <Field label="Monthly budget"><Range value={budget} onChange={setBudget} min={5000} max={100000} step={1000} format={(v) => formatCurrency(v)} aria-label="Monthly budget" /></Field>
        <Field label="Opacity"><Range value={opacity} onChange={setOpacity} format={(v) => `${v}%`} aria-label="Opacity" /></Field>
      </div>
    </div>
  );
}

function AdvancedInputs() {
  const [date, setDate] = useState<Date | null>(new Date());
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null });
  const [time, setTime] = useState<Date | null>(null);
  const [color, setColor] = useState('#2563eb');
  const [skills, setSkills] = useState<string[]>(['react', 'typescript']);
  const [city, setCity] = useState('');
  const [tags, setTags] = useState<string[]>(['gifting', 'festive']);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Date"><DatePicker value={date} onChange={setDate} format="dd/MM/yyyy" /></Field>
      <Field label="Date range"><DatePicker mode="range" value={range} onChange={setRange} placeholder="Choose dates" /></Field>
      <Field label="Time"><TimePicker value={time} onChange={setTime} placeholder="Choose a time" /></Field>
      <Field label="Brand colour"><ColorPicker value={color} onChange={setColor} /></Field>
      <Field label="Skills" hint="Search, pick several, or select all."><MultiSelect options={SKILLS} value={skills} onChange={setSkills} placeholder="Choose skills" /></Field>
      <Field label="City"><Autocomplete value={city} onChange={setCity} options={CITIES} placeholder="Start typing a city" icon="map-pin" /></Field>
      <Field label="Tags" hint="Press Enter or comma to add." className="md:col-span-2"><TagInput value={tags} onChange={setTags} suggestions={['diwali', 'corporate', 'birthday', 'wedding']} max={8} /></Field>
    </div>
  );
}

function Uploads() {
  const [picked, setPicked] = useState<string[]>([]);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field label="Single file" hint={picked.length ? `Chosen: ${picked.join(', ')}` : 'PDF or image, up to 5 MB.'}>
        <FileInput accept=".pdf,image/*" onFiles={(f) => setPicked(f.map((x) => x.name))} />
      </Field>
      <Field label="Drag and drop"><Dropzone accept={["image/*", ".pdf"]} maxFiles={5} /></Field>
    </div>
  );
}

function Wizard() {
  const toast = useToast();
  const [store, setStore] = useState('');
  const [gst, setGst] = useState('');
  return (
    <FormWizard
      onFinish={() => void toast.success('Store created', `${store || 'Your store'} is ready.`)}
      finishLabel="Create store"
      steps={[
        {
          id: 'store',
          title: 'Store',
          description: 'Name and type',
          validate: () => (store.trim() ? undefined : 'Enter a store name.'),
          content: (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Store name" required><Input value={store} onChange={(e) => setStore(e.target.value)} placeholder="Sunrise Gifting Desk" /></Field>
              <Field label="Category"><Select defaultValue="Gifts"><option>Gifts</option><option>Fashion</option><option>Electronics</option></Select></Field>
            </div>
          ),
        },
        {
          id: 'tax',
          title: 'Tax',
          description: 'GST details',
          validate: () => (!gst || /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gst) ? undefined : 'Enter a valid 15-character GSTIN, or leave it empty.'),
          content: (
            <Field label="GSTIN" optional hint="15 characters, for example 33ABCDE1234F1Z5."><Input value={gst} onChange={(e) => setGst(e.target.value.toUpperCase())} maxLength={15} /></Field>
          ),
        },
        {
          id: 'review',
          title: 'Review',
          description: 'Check and finish',
          content: (
            <dl className="grid gap-2 text-sm">
              <div className="flex gap-2"><dt className="w-24 text-fg-muted">Store</dt><dd className="text-fg">{store || '—'}</dd></div>
              <div className="flex gap-2"><dt className="w-24 text-fg-muted">GSTIN</dt><dd className="text-fg">{gst || 'Not given'}</dd></div>
            </dl>
          ),
        },
      ]}
    />
  );
}

/** Form layouts and every form control, in working examples. */
export default function FormsPage() {
  return (
    <>
      <PageHeader
        title="Forms"
        description="Form layouts, validation, every input control and the advanced pickers, all working. Open a component's page for its props and code."
        breadcrumbs={[{ label: 'UI kit', to: '/ui/components' }, { label: 'Forms' }]}
        actions={<Link to="/ui/components" className="inline-flex items-center gap-1 text-sm font-medium text-link hover:underline">All components <Icon name="arrow-right" size={14} className="rtl:rotate-180" /></Link>}
      />
      <div className="grid gap-6">
        <div className="grid gap-6 xl:grid-cols-2">
          <Card title="Validated form" subtitle="Errors show after you leave a field or press Send; focus moves to the first problem.">
            <ValidatedForm />
          </Card>
          <Card title="Horizontal layout" subtitle="Labels beside fields on wider screens, stacked on phones.">
            <HorizontalForm />
          </Card>
        </div>
        <Card title="Inputs, choices, switches and sliders"><Controls /></Card>
        <Card title="Floating labels" subtitle="The label starts inside the field and moves up on focus or when there is a value."><FloatingLabels /></Card>
        <Card title="Pickers and smart inputs" subtitle="Date, time, colour, multi-select, autocomplete and tags from the inputs and date picker plugins."><AdvancedInputs /></Card>
        <Card title="File upload"><Uploads /></Card>
        <Card title="Form wizard" subtitle="Each step validates before you can move on."><Wizard /></Card>
      </div>
    </>
  );
}
