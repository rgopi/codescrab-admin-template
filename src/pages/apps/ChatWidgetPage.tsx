import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Kbd } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { ChatWidget, type ChatWidgetState } from '@/plugins/chat/ChatWidget';
import { FIRST_TOPICS, scriptedReply } from './chatScript';

const CODE = `import { ChatWidget } from '@/plugins/chat/ChatWidget';

<ChatWidget
  title="Help assistant"
  subtitle="Usually replies in a minute"
  welcome="Hello! How can I help?"
  suggestions={['Track my order', 'Return an item']}
  respond={async (text) => {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: text }),
    });
    if (!res.ok) throw new Error('Chat failed'); // shows a "try again" message
    return res.json(); // { text: string, suggestions?: string[] }
  }}
/>`;

export default function ChatWidgetPage() {
  const [state, setState] = useState<ChatWidgetState>('closed');
  const [slow, setSlow] = useState(false);
  return (
    <>
      <PageHeader
        title="Floating chat"
        description="A support chat popup in the bottom corner of the page."
        breadcrumbs={[{ label: 'Applications' }, { label: 'Chat' }, { label: 'Floating popup' }]}
      />
      {/* The bottom space keeps the last card clear of the floating button. */}
      <div className="grid gap-6 pb-20 lg:grid-cols-2">
        <Card title="Try it" subtitle="The button sits in the bottom corner of this page.">
          <p className="text-sm text-fg-muted">
            Answers come from a short script in the browser. No AI service, support agent or server is connected, and nothing you type leaves this page.
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-fg">
            The chat is <Badge tone={state === 'open' ? 'success' : state === 'minimized' ? 'warning' : 'secondary'}>{state}</Badge>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button icon="chat" disabled={state === 'open'} onClick={() => setState('open')}>{state === 'minimized' ? 'Restore' : 'Open'}</Button>
            <Button variant="outline" tone="secondary" icon="minus" disabled={state !== 'open'} onClick={() => setState('minimized')}>Minimize</Button>
            <Button variant="outline" tone="secondary" icon="close" disabled={state === 'closed'} onClick={() => setState('closed')}>Close</Button>
          </div>
          <Switch className="mt-5" label="Slow replies" description="Minimize the chat while it types to see the unread badge." checked={slow} onChange={setSlow} />
        </Card>
        <Card title="How it behaves">
          <ul className="list-disc space-y-2 ps-5 text-sm text-fg-muted">
            <li>Minimize leaves the title bar on screen and keeps the messages. Close returns to the round button.</li>
            <li>The badge counts replies that arrive while the chat is closed or minimized.</li>
            <li><Kbd>Enter</Kbd> sends, <Kbd>Shift</Kbd> + <Kbd>Enter</Kbd> starts a new line, <Kbd>Esc</Kbd> closes.</li>
            <li>The panel never grows past the window. On phones it uses the full width with a small margin.</li>
            <li>Leave about 5rem of space at the end of a page, as here, so the button does not cover content.</li>
          </ul>
          <p className="mt-4 text-sm text-fg-muted">
            For conversations between people, see the <Link to="/apps/chat" className="text-link hover:underline">full-page chat</Link>.
          </p>
        </Card>
        <Card title="Connect your own service" className="lg:col-span-2">
          <CodeBlock code={CODE} />
        </Card>
      </div>
      <ChatWidget
        state={state}
        onStateChange={setState}
        title="Help assistant"
        tag="Demo"
        subtitle="Scripted answers, not a live agent"
        welcome="Hello! I am a scripted demo assistant. Ask about orders, returns, plans or opening hours."
        suggestions={FIRST_TOPICS}
        respond={scriptedReply}
        typingDelay={slow ? 5000 : 900}
        footnote="Demo chat. Messages stay in this tab."
      />
    </>
  );
}
