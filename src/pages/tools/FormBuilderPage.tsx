import { useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Dropdown } from '@/components/overlays/Menu';
import { downloadFile } from '@/plugins/datatable/exporters';
import { FormBuilder } from '@/plugins/formbuilder/FormBuilder';
import { FormRenderer } from '@/plugins/formbuilder/FormRenderer';
import { parseSchema, schemaJson, type FormSchema, type FormValues } from '@/plugins/formbuilder/schema';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { createStore, useStore } from '@/utilities/store';

const EXAMPLE: FormSchema = parseSchema({
  title: 'Service request',
  description: 'Tell us what you need and we will call you back.',
  submitLabel: 'Send request',
  fields: [
    { type: 'text', label: 'Full name', required: true, width: 'half', placeholder: 'Gopi Ram' },
    { type: 'phone', label: 'Phone', required: true, width: 'half' },
    { type: 'select', label: 'Service', required: true, options: ['Installation', 'Repair', 'Yearly service'] },
    { type: 'radio', label: 'Best time to call', options: ['Morning', 'Afternoon', 'Evening'] },
    { type: 'textarea', label: 'Details', help: 'Mention the product and the problem.' },
    { type: 'switch', label: 'Send me updates on WhatsApp' },
  ],
});
const store = createStore(EXAMPLE, {
  key: 'codescrab:form-builder',
  read: (v) => {
    try {
      return parseSchema(v);
    } catch {
      return undefined;
    }
  },
});

export default function FormBuilderPage() {
  const schema = useStore(store);
  const [view, setView] = useState<'build' | 'preview' | 'json'>('build');
  const [answers, setAnswers] = useState<FormValues | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();
  const dialogs = useDialogs();
  const load = async (file?: File) => {
    if (!file) return;
    try {
      store.set(parseSchema(JSON.parse(await file.text())));
      toast.success('Form opened', file.name);
    } catch (e) {
      toast.error('This form could not be opened', e instanceof SyntaxError ? 'The file is not valid JSON.' : (e as Error).message);
    }
  };
  const replace = async (next: FormSchema, title: string) => {
    if (await dialogs.confirm({ title, message: 'Your current form will be replaced. Export it first to keep a copy.', confirmLabel: 'Replace', tone: 'warning' })) store.set(next);
  };
  return (
    <>
      <PageHeader
        title="Form builder"
        description="Drag fields to build a form, try it, then export it as JSON for your app."
        actions={
          <>
            <SegmentedControl label="View" value={view} onChange={(v) => { setView(v); setAnswers(null); }} options={[{ value: 'build', label: 'Build' }, { value: 'preview', label: 'Preview' }, { value: 'json', label: 'JSON' }]} />
            <Dropdown
              placement="bottom-end"
              items={[
                { id: 'import', label: 'Open JSON file', icon: 'upload', onSelect: () => input.current?.click() },
                { id: 'example', label: 'Load the example', icon: 'refresh', onSelect: () => void replace(EXAMPLE, 'Load the example?') },
                { id: 'clear', label: 'Start an empty form', icon: 'trash', danger: true, onSelect: () => void replace({ title: 'Untitled form', description: '', submitLabel: 'Submit', fields: [] }, 'Start an empty form?') },
              ]}
              trigger={(p) => <Button variant="outline" iconEnd="chevron-down" {...p}>File</Button>}
            />
            <Button icon="download" onClick={() => downloadFile('form.json', schemaJson(schema), 'application/json')}>Export JSON</Button>
            <input ref={input} type="file" accept=".json,application/json" className="sr-only" tabIndex={-1} aria-label="Open a form file" onChange={(e) => { void load(e.target.files?.[0]); e.target.value = ''; }} />
          </>
        }
      />
      {view === 'build' && <FormBuilder value={schema} onChange={store.set} />}
      {view === 'preview' && (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <Card>
            <FormRenderer schema={schema} onSubmit={(v) => { setAnswers(v); toast.success('Form submitted', 'Send the values to your API here.'); }} />
          </Card>
          <CodeBlock title="Submitted values" language="json" code={answers ? JSON.stringify(answers, (_, v: unknown) => (v instanceof File ? { name: v.name, size: v.size } : typeof v === 'string' && v.startsWith('<svg') ? '(signature as SVG)' : v), 2) : '// Submit the form to see its values.'} />
        </div>
      )}
      {view === 'json' && (
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-2">
          <CodeBlock title="form.json" language="json" code={schemaJson(schema)} maxHeight="36rem" />
          <CodeBlock title="Show the form in your app" code={`import form from './form.json';\nimport { FormRenderer } from '@/plugins/formbuilder/FormRenderer';\nimport { parseSchema } from '@/plugins/formbuilder/schema';\n\nconst schema = parseSchema(form);\n\n<FormRenderer\n  schema={schema}\n  onSubmit={(values) => saveRequest(values)}\n/>`} />
        </div>
      )}
    </>
  );
}
