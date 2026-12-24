import { useEffect, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { clearOfflineCopy, installApp, offlineFiles, useAppState } from '@/services/offline';
import { InfoList } from '../ecommerce/shared';

export default function OfflinePage() {
  const app = useAppState();
  const toast = useToast();
  const [files, setFiles] = useState(0);
  useEffect(() => void offlineFiles().then(setFiles), [app.offlineReady]);
  return (
    <>
      <PageHeader title="Installable app" description="Install the admin like an app and keep using it without a connection." />
      {import.meta.env.DEV && <Alert tone="info" className="mb-6">Offline use is off while you develop. Run npm run build and npm run preview to try it.</Alert>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card title="Install">
          <div className="flex items-center gap-4"><img src={`${import.meta.env.BASE_URL}app-icon-192.png`} alt="" width={64} height={64} className="rounded-xl" /><div><p className="font-semibold text-fg">CodeScrab Admin</p><p className="text-sm text-fg-muted">{app.installed ? 'You are using the installed app.' : app.canInstall ? 'Ready to install.' : 'Use the menu of your browser to install.'}</p></div></div>
          {!app.installed && (
            <>
              <Button className="mt-5" icon="download" disabled={!app.canInstall} onClick={async () => { if (await installApp()) toast.success('App installed'); }}>Install the app</Button>
              <ul className="mt-5 grid gap-2 text-sm text-fg-muted">{[['Chrome and Edge', 'Select the install icon in the address bar.'], ['iPhone and iPad', 'Tap Share, then Add to Home Screen.'], ['Android', 'Open the browser menu, then Install app.']].map(([a, b]) => <li key={a}><strong className="text-fg">{a}:</strong> {b}</li>)}</ul>
            </>
          )}
        </Card>
        <Card title="Without a connection">
          <InfoList items={[['Connection', <Badge key="c" tone={app.online ? 'success' : 'warning'} dot>{app.online ? 'Online' : 'Offline'}</Badge>], ['Offline use', app.offlineReady ? 'Ready' : 'Not active'], ['Saved files', files]]} />
          <p className="mt-4 text-sm text-fg-muted">Pages you opened before also open offline. Data from your API is never saved, so nobody sees old numbers by mistake.</p>
          <Button className="mt-4" size="sm" variant="outline" icon="trash" disabled={!files} onClick={async () => { await clearOfflineCopy(); setFiles(0); toast.success('Saved files deleted', 'They are saved again when you open pages.'); }}>Delete saved files</Button>
        </Card>
        <Card title="Make it yours" className="lg:col-span-2">
          <ul className="mb-4 grid gap-2 text-sm text-fg-muted">
            {[['public/manifest.webmanifest', 'Name, colours, icons and shortcuts'], ['public/sw.js', 'What is saved. Raise VERSION to delete old copies'], ['public/offline.html', 'Shown when nothing is saved yet'], ['src/services/offline.ts', 'Install button and connection state']].map(([f, t]) => <li key={f} className="flex flex-wrap gap-x-3"><code className="text-fg">{f}</code>{t}</li>)}
          </ul>
          <CodeBlock language="tsx" code={`import { useAppState } from '@/services/offline';\n\nconst { online } = useAppState();\n\n<Button disabled={!online}>Send</Button>`} />
          <p className="mt-4 flex gap-2 text-sm text-fg-muted"><Icon name="lock" size={16} className="mt-0.5 shrink-0" />Browsers allow this only on https and on localhost.</p>
        </Card>
      </div>
    </>
  );
}
