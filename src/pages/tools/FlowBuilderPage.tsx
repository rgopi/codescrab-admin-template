import { useRef, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { emptyFlow, parseFlow, SAMPLE_FLOW, validateFlow, type Flow } from '@/plugins/flow/flow';
import { FlowBuilder } from '@/plugins/flow/FlowBuilder';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { createStore } from '@/utilities/store';

const saved = createStore<Flow>(SAMPLE_FLOW, { key: 'codescrab:flow', read: (v) => { try { return parseFlow(v); } catch { return undefined; } } });

export default function FlowBuilderPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const [flow, setFlow] = useState(saved.get);
  const file = useRef<HTMLInputElement>(null);
  const replace = async (next: Flow, title: string) => {
    if (flow !== saved.get() && !(await dialogs.confirm({ title, message: 'Changes you did not save are lost.', confirmLabel: 'Replace', tone: 'warning' }))) return;
    setFlow(next);
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(flow, null, 2)], { type: 'application/json' }));
    Object.assign(document.createElement('a'), { href: url, download: `${flow.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'flow'}.json` }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const save = () => {
    saved.set(flow);
    const n = validateFlow(flow).length;
    toast.success('Flow saved in this browser', n ? `${n} ${n === 1 ? 'thing is' : 'things are'} still to fix.` : undefined);
  };
  return (
    <>
      <PageHeader
        title="Flow builder"
        description="Draw a process with decisions, approvals and waiting times, then try it with sample values."
        actions={
          <>
            <Button variant="outline" onClick={() => void replace(SAMPLE_FLOW, 'Load the sample?')}>Sample</Button>
            <Button variant="outline" onClick={() => void replace(emptyFlow(), 'Start a new flow?')}>New</Button>
            <Button variant="outline" icon="upload" onClick={() => file.current?.click()}>Open</Button>
            <Button variant="outline" icon="download" onClick={download}>Export</Button>
          </>
        }
      />
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        aria-label="Open a flow file"
        tabIndex={-1}
        className="sr-only"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (!f) return;
          try {
            await replace(parseFlow(await f.text()), `Open ${f.name}?`);
          } catch {
            toast.error('That file could not be opened', 'Choose a JSON file made with this builder.');
          }
        }}
      />
      <FlowBuilder value={flow} onChange={setFlow} height={560} actions={<Button size="sm" icon="save" disabled={flow === saved.get()} onClick={save}>Save</Button>} />
    </>
  );
}
