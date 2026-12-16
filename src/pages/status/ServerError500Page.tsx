import { useState } from 'react';
import { CopyButton } from '@/components/data/CodeBlock';
import { ErrorPage } from './ErrorPage';

export default function ServerError500Page() {
  const [ref] = useState(() => `ERR-${Date.now().toString(36).toUpperCase()}`);
  return (
    <ErrorPage
      code="500"
      tone="danger"
      title="Something went wrong on our side"
      message="The server could not finish your request. It is not your fault. Try again in a minute; if it keeps happening, send us the reference below."
      primary={{ label: 'Try again', icon: 'refresh', onClick: () => window.location.reload() }}
      extra={
        <div className="mx-auto mt-8 flex max-w-xs items-center justify-center gap-2 rounded-control border border-border bg-surface px-3 py-2 text-sm">
          <span className="text-fg-muted">Reference</span>
          <code className="font-mono text-fg">{ref}</code>
          <CopyButton text={ref} label="Copy reference" />
        </div>
      }
    />
  );
}
