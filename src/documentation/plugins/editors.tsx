import { useState } from 'react';
import { Field } from '@/components/forms/Field';
import { CodeBlock } from '@/components/data/CodeBlock';
import { CodeEditor, type CodeLanguage } from '@/plugins/editor/CodeEditor';
import { PROSE, RichTextEditor } from '@/plugins/editor/RichTextEditor';
import { cn } from '@/utilities/cn';
import type { ComponentDoc } from '../types';

const START = `<h2>Diwali sale: launch notes</h2><p>The sale opens on <strong>20 October</strong> at 10:00 AM IST. Prices include <em>GST</em>.</p><ul><li>Free shipping above ₹999</li><li>UPI cashback up to ₹150</li></ul><blockquote>Check stock levels before the banner goes live.</blockquote><p>Questions? Read the <a href="https://example.in/help">help page</a>.</p>`;

function RichDemo() {
  const [html, setHtml] = useState(START);
  return (
    <div className="grid w-full gap-6 lg:grid-cols-2">
      <Field label="Announcement">
        <RichTextEditor value={html} onChange={setHtml} maxLength={600} />
      </Field>
      <div className="min-w-0 space-y-3">
        <p className="text-sm font-medium text-fg">Saved HTML (sanitized)</p>
        <CodeBlock code={html.replace(/></g, '>\n<')} language="html" />
        <p className="text-sm font-medium text-fg">Rendered with PROSE</p>
        <div className={cn(PROSE, 'rounded-card border border-border p-4')} dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}

function MinimalDemo() {
  const [html, setHtml] = useState('');
  return (
    <div className="w-full max-w-xl">
      <Field label="Reply">
        <RichTextEditor value={html} onChange={setHtml} tools={[['bold', 'italic', 'code'], ['insertUnorderedList', 'link']]} minHeight="6rem" placeholder="Write a reply…" />
      </Field>
    </div>
  );
}

const SAMPLES: Record<CodeLanguage, string> = {
  tsx: `import { useState } from 'react';

export function Counter({ start = 0 }: { start?: number }) {
  const [count, setCount] = useState(start);
  // Try Ctrl+/ on this line, Tab and Shift+Tab, or Enter after {
  return (
    <button type="button" onClick={() => setCount((c) => c + 1)}>
      Clicked {count} times
    </button>
  );
}
`,
  html: `<section class="hero">
  <h1>CodeScrab Admin</h1>
  <!-- A comment -->
  <a href="/getting-started">Get started</a>
</section>
`,
  css: `:root {
  --color-primary: #1d4ed8;
}
/* Cards */
.card {
  border-radius: 12px;
  padding: 1rem;
}
`,
  json: `{
  "name": "codescrab-admin",
  "private": true,
  "themes": ["ocean", "forest", "sunset", "graphite"],
  "version": 2
}
`,
  text: 'Plain text, no highlighting.\nLine numbers and indentation still work.\n',
};

function CodeDemo() {
  const [lang, setLang] = useState<CodeLanguage>('tsx');
  const [code, setCode] = useState(SAMPLES);
  const [wrap, setWrap] = useState(false);
  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        {(Object.keys(SAMPLES) as CodeLanguage[]).map((l) => (
          <button
            key={l}
            type="button"
            aria-pressed={lang === l}
            onClick={() => setLang(l)}
            className={cn('rounded-full border px-3 py-1 text-xs font-medium uppercase', lang === l ? 'border-primary bg-primary-soft text-primary-soft-fg' : 'border-border text-fg-muted hover:text-fg')}
          >
            {l}
          </button>
        ))}
        <label className="ms-auto flex items-center gap-2 text-xs text-fg-muted">
          <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} /> Wrap lines
        </label>
      </div>
      <CodeEditor key={lang} value={code[lang]} onChange={(v) => setCode((c) => ({ ...c, [lang]: v }))} language={lang} wrap={wrap} title={`example.${lang === 'text' ? 'txt' : lang}`} />
    </div>
  );
}

export const editorPluginDocs: ComponentDoc[] = [
  {
    slug: 'rich-text-editor',
    name: 'Rich text editor',
    category: 'Editors',
    icon: 'file-text',
    description: 'WYSIWYG editor with headings, quotes, code blocks, lists, alignment, links, dividers, HTML source view, word and character counts. Paste and output are sanitized.',
    importCode: "import { RichTextEditor, PROSE } from '@/plugins/editor/RichTextEditor';\nimport { sanitizeHtml, htmlToText } from '@/plugins/editor/sanitize';",
    source: 'src/plugins/editor/RichTextEditor.tsx',
    keywords: ['wysiwyg', 'html editor', 'contenteditable', 'text editor', 'formatting'],
    examples: [
      {
        title: 'Full toolbar',
        description: 'Select text and use the toolbar or shortcuts: Ctrl+B, I, U, Ctrl+K for links, Ctrl+E for inline code, Tab in lists to nest.',
        render: () => <RichDemo />,
        noHtml: true,
        code: `const [html, setHtml] = useState('<p>Hello</p>');

<RichTextEditor value={html} onChange={setHtml} maxLength={600} />

// Show saved content with the same typography:
<div className={PROSE} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />`,
      },
      {
        title: 'Custom toolbar',
        render: () => <MinimalDemo />,
        noHtml: true,
        code: `<RichTextEditor
  value={reply}
  onChange={setReply}
  tools={[['bold', 'italic', 'code'], ['insertUnorderedList', 'link']]}
  minHeight="6rem"
/>`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string (HTML)', description: 'Sanitized on the way in and out.' },
      { name: 'tools', type: 'Tool[][]', default: 'DEFAULT_TOOLS', description: "Toolbar groups: undo, redo, block, bold, italic, underline, strikeThrough, code, insertUnorderedList, insertOrderedList, justifyLeft/Center/Right, link, hr, clear, source." },
      { name: 'maxLength', type: 'number', description: 'Character limit; the counter turns red past it (text is not cut).' },
      { name: 'placeholder', type: 'string', default: "'Start writing…'", description: 'Shown when empty.' },
      { name: 'minHeight / maxHeight', type: 'CSS length', default: "'10rem' / '28rem'", description: 'Editing area size.' },
      { name: 'readOnly / stickyToolbar / invalid', type: 'boolean', description: 'Behaviour and state.' },
    ],
    api: [
      { name: 'sanitizeHtml(html)', type: 'string', description: 'Allow-list sanitizer: keeps headings, paragraphs, lists, quotes, code, safe links (http, https, mailto, tel, relative) and text alignment. Removes scripts, event handlers, styles and frames.' },
      { name: 'htmlToText(html)', type: 'string', description: 'Plain text for previews, search and SMS.' },
      { name: 'textToHtml(text)', type: 'string', description: 'Escapes text and makes paragraphs.' },
      { name: 'PROSE', type: 'string', description: 'Class list for showing saved HTML with matching typography.' },
    ],
    a11y: [
      'The editing area is role="textbox" with aria-multiline and the field label.',
      'The toolbar is role="toolbar"; toggles use aria-pressed and every button has a name and shortcut hint.',
      'Pasted content is cleaned, so hidden scripts or tracking styles never reach the saved HTML.',
      'Counts are shown below the editor and linked with aria-describedby.',
    ],
  },
  {
    slug: 'code-editor',
    name: 'Code editor',
    category: 'Editors',
    icon: 'code',
    description: 'Lightweight code editor with highlighting for TSX, HTML, CSS and JSON, line numbers, auto-indent, Tab indenting, bracket pairs, comment toggling, word wrap and copy.',
    importCode: "import { CodeEditor } from '@/plugins/editor/CodeEditor';",
    source: 'src/plugins/editor/CodeEditor.tsx',
    keywords: ['code', 'syntax highlighting', 'json editor', 'html editor', 'css editor', 'textarea'],
    examples: [
      {
        title: 'Languages',
        description: 'Tab indents, Shift+Tab outdents, Enter keeps indentation, Ctrl+/ comments lines, brackets and quotes close themselves. Press Escape then Tab to move focus out.',
        render: () => <CodeDemo />,
        noHtml: true,
        code: `const [code, setCode] = useState(source);

<CodeEditor value={code} onChange={setCode} language="tsx" title="Counter.tsx" />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string', description: 'The code.' },
      { name: 'language', type: "'tsx' | 'html' | 'css' | 'json' | 'text'", default: "'tsx'", description: 'Highlighting and comment style.' },
      { name: 'tabSize', type: 'number', default: '2', description: 'Spaces per indent.' },
      { name: 'lineNumbers / wrap / readOnly', type: 'boolean', default: 'true / false / false', description: 'Display options.' },
      { name: 'height / maxHeight', type: 'CSS length', default: "auto / '28rem'", description: 'Fixed height, or grow with content up to maxHeight.' },
      { name: 'toolbar / title', type: 'boolean / string', default: 'true', description: 'Header with title, cursor position and copy.' },
    ],
    a11y: [
      'Built on a real textarea, so screen readers, selection, spell-check settings and native undo all work.',
      'Tab is captured for indenting; press Escape, then Tab, to leave the editor (no keyboard trap).',
      'The cursor position is announced politely in the header.',
    ],
  },
];
