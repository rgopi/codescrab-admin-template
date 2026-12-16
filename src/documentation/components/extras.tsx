import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { CopyButton } from '@/components/data/CodeBlock';
import { Input } from '@/components/forms/Input';
import { OtpInput } from '@/components/forms/OtpInput';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import { Logo } from '@/components/navigation/Logo';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { useLayout } from '@/hooks/useLayout';
import type { ComponentDoc } from '../types';

function OtpDemo() {
  const [code, setCode] = useState('');
  const [done, setDone] = useState('');
  return (
    <div className="space-y-3">
      <OtpInput value={code} onChange={(v) => { setCode(v); setDone(''); }} onComplete={setDone} />
      <p className="text-sm text-fg-muted">{done ? `Complete: ${done}` : 'Type or paste a 6-digit code.'}</p>
    </div>
  );
}
function PinDemo() {
  const [pin, setPin] = useState('');
  return <OtpInput length={4} mask value={pin} onChange={setPin} invalid={pin.length === 4 && pin !== '2580'} label="PIN" />;
}
function StrengthDemo() {
  const [pw, setPw] = useState('Sunrise');
  return (
    <div className="max-w-sm space-y-3">
      <Input type="text" aria-label="Password" value={pw} onChange={(e) => setPw(e.target.value)} />
      <PasswordStrength password={pw} />
    </div>
  );
}
function PaletteDemo() {
  const { setPaletteOpen } = useLayout();
  return (
    <Button icon="search" variant="outline" tone="secondary" onClick={() => setPaletteOpen(true)}>
      Open command palette <kbd className="ms-2 rounded border border-border px-1 text-xs">Ctrl K</kbd>
    </Button>
  );
}

export const extraDocs: ComponentDoc[] = [
  {
    slug: 'otp-input',
    name: 'OTP input',
    category: 'Forms',
    icon: 'key',
    description: 'One box per character for one-time codes and PINs, with paste, arrow keys and backspace across boxes.',
    importCode: "import { OtpInput } from '@/components/forms/OtpInput';",
    source: 'src/components/forms/OtpInput.tsx',
    keywords: ['otp', 'pin', 'verification', 'code', '2fa'],
    examples: [
      { title: 'Six-digit code', render: () => <OtpDemo />, code: `const [code, setCode] = useState('');\n\n<OtpInput value={code} onChange={setCode} onComplete={(c) => verify(c)} />`, noHtml: true },
      { title: 'Masked 4-digit PIN', description: 'Shows the error state when the PIN is wrong (try 2580).', render: () => <PinDemo />, code: `<OtpInput length={4} mask value={pin} onChange={setPin} invalid={wrong} />`, noHtml: true },
    ],
    props: [
      { name: 'value', type: 'string', description: 'Current code.' },
      { name: 'onChange', type: '(value: string) => void', description: 'Called on every change.' },
      { name: 'onComplete', type: '(value: string) => void', description: 'Called once every box is filled.' },
      { name: 'length', type: 'number', default: '6', description: 'Number of boxes.' },
      { name: 'type', type: "'numeric' | 'alphanumeric'", default: "'numeric'", description: 'Allowed characters.' },
      { name: 'mask', type: 'boolean', default: 'false', description: 'Hide typed characters.' },
      { name: 'invalid', type: 'boolean', description: 'Error styling.' },
      { name: 'disabled', type: 'boolean', description: 'Disable all boxes.' },
    ],
    a11y: ['Each box has a label such as “Verification code, character 2 of 6”.', 'The first box uses autocomplete="one-time-code" so phones can fill SMS codes.'],
  },
  {
    slug: 'password-strength',
    name: 'Password strength',
    category: 'Forms',
    icon: 'lock',
    description: 'A four-step meter with a checklist of the rules a password meets.',
    importCode: "import { PasswordStrength, passwordStrength } from '@/components/forms/PasswordStrength';",
    source: 'src/components/forms/PasswordStrength.tsx',
    keywords: ['password', 'meter', 'security'],
    examples: [{ title: 'Live meter', render: () => <StrengthDemo />, code: `<Input type="password" value={pw} onChange={(e) => setPw(e.target.value)} />\n<PasswordStrength password={pw} />` }],
    props: [
      { name: 'password', type: 'string', description: 'The password to score.' },
      { name: 'showChecks', type: 'boolean', default: 'true', description: 'Show the rule checklist under the meter.' },
    ],
    api: [{ name: 'passwordStrength(password)', type: '{ score: 0-4, label, checks }', description: 'The scoring function on its own, for form validation.' }],
  },
  {
    slug: 'copy-button',
    name: 'Copy button',
    category: 'Data display',
    icon: 'copy',
    description: 'Copies text to the clipboard and confirms with a check mark.',
    importCode: "import { CopyButton } from '@/components/data/CodeBlock';",
    source: 'src/components/data/CodeBlock.tsx',
    keywords: ['clipboard', 'copy'],
    examples: [
      {
        title: 'Next to a value',
        render: () => (
          <div className="flex items-center gap-2 rounded-control border border-border px-3 py-2 text-sm">
            <code className="flex-1">CS-API-KEY-XXXX-XXXX</code>
            <CopyButton text="CS-API-KEY-XXXX-XXXX" label="Copy key" />
          </div>
        ),
        code: `<CopyButton text={apiKey} label="Copy key" />`,
      },
    ],
    props: [
      { name: 'text', type: 'string', description: 'Text to copy.' },
      { name: 'label', type: 'string', default: "'Copy'", description: 'Accessible name and tooltip.' },
    ],
  },
  {
    slug: 'logo',
    name: 'Logo',
    category: 'Navigation',
    icon: 'image',
    description: 'The brand mark with name, linking home. Replace public/logo.png and the text to rebrand.',
    importCode: "import { Logo } from '@/components/navigation/Logo';",
    source: 'src/components/navigation/Logo.tsx',
    keywords: ['brand', 'logo'],
    examples: [{ title: 'Full and compact', render: () => <div className="flex items-center gap-8"><Logo /><Logo compact /></div>, code: `<Logo />\n<Logo compact />` }],
    props: [{ name: 'compact', type: 'boolean', default: 'false', description: 'Mark only, for the collapsed sidebar.' }],
  },
  {
    slug: 'theme-controls',
    name: 'Theme controls',
    category: 'Navigation',
    icon: 'palette',
    description: 'The light/dark/system toggle and the six-theme switcher used in the navbar. Both save the choice.',
    importCode: "import { ModeToggle } from '@/components/theme/ModeToggle';\nimport { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';",
    source: 'src/components/theme/',
    keywords: ['dark mode', 'theme', 'switcher'],
    examples: [
      {
        title: 'Mode toggle and theme switcher',
        description: 'These change the whole app, not just this preview.',
        render: () => <div className="flex flex-wrap items-center gap-3"><ModeToggle /><ModeToggle showLabels={false} /><ThemeSwitcher /></div>,
        code: `<ModeToggle />\n<ModeToggle showLabels={false} />\n<ThemeSwitcher />`,
        noHtml: true,
      },
    ],
    props: [
      { name: 'showLabels', type: 'boolean', default: 'true', description: 'ModeToggle: show Light/Dark/System text.' },
      { name: 'variant', type: "'surface' | 'bar'", default: "'surface'", description: 'ThemeSwitcher: style for a card or a colored navbar.' },
    ],
    api: [{ name: 'useTheme()', type: '{ theme, setTheme, mode, setMode, resolvedMode }', description: 'Read or change the theme from any component.' }],
  },
  {
    slug: 'command-palette',
    name: 'Command palette',
    category: 'Navigation',
    icon: 'search',
    description: 'Ctrl+K search over every page and quick action, with keyboard navigation. It is mounted once in the app layout.',
    importCode: "import { useLayout } from '@/hooks/useLayout';",
    source: 'src/components/navigation/CommandPalette.tsx',
    keywords: ['search', 'ctrl k', 'spotlight', 'quick open'],
    examples: [{ title: 'Open from code', render: () => <PaletteDemo />, code: `const { setPaletteOpen } = useLayout();\n\n<Button onClick={() => setPaletteOpen(true)}>Search</Button>`, noHtml: true }],
    api: [{ name: 'setPaletteOpen(open)', type: '(open: boolean) => void', description: 'Open or close it. Pages come from src/configuration/pages.ts.' }],
    a11y: ['Focus is trapped while open and goes back to the trigger on close.', 'Arrow keys move, Enter opens, Escape closes.'],
  },
];
