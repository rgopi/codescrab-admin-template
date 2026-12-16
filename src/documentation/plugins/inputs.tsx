import { useState } from 'react';
import { Field } from '@/components/forms/Field';
import { ColorPicker } from '@/plugins/inputs/ColorPicker';
import { Autocomplete, MultiSelect, TagInput, type Option } from '@/plugins/inputs/Combobox';
import type { ComponentDoc } from '../types';

const CITIES = [
  'Agra', 'Ahmedabad', 'Amritsar', 'Bengaluru', 'Bhopal', 'Bhubaneswar', 'Chandigarh', 'Chennai', 'Coimbatore', 'Dehradun', 'Delhi', 'Guwahati', 'Hyderabad', 'Imphal', 'Indore',
  'Jaipur', 'Jammu', 'Kanpur', 'Kochi', 'Kolkata', 'Kozhikode', 'Lucknow', 'Ludhiana', 'Madurai', 'Mangaluru', 'Mumbai', 'Mysuru', 'Nagpur', 'Nashik', 'Patna', 'Puducherry',
  'Pune', 'Raipur', 'Ranchi', 'Shillong', 'Shimla', 'Srinagar', 'Surat', 'Thiruvananthapuram', 'Udaipur', 'Vadodara', 'Varanasi', 'Vijayawada', 'Visakhapatnam',
];

/** Pretend server search: waits, honours cancellation. */
const searchCities = (q: string, signal: AbortSignal) =>
  new Promise<Option[]>((resolve, reject) => {
    const t = setTimeout(() => resolve(CITIES.filter((c) => c.toLowerCase().includes(q.trim().toLowerCase())).map((c) => ({ value: c, label: c, icon: 'map-pin' }))), 450);
    signal.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    });
  });

const PAGES: Option[] = [
  { value: 'orders', label: 'Orders', description: 'Sales · list of orders', icon: 'shopping-cart', group: 'Pages' },
  { value: 'invoices', label: 'Invoices', description: 'Billing · GST invoices', icon: 'file-text', group: 'Pages' },
  { value: 'customers', label: 'Customers', description: 'CRM · people and companies', icon: 'users', group: 'Pages' },
  { value: 'new-invoice', label: 'Create invoice', description: 'Action', icon: 'plus', group: 'Actions' },
  { value: 'export', label: 'Export report', description: 'Action', icon: 'download', group: 'Actions' },
  { value: 'settings', label: 'Settings', description: 'Account and workspace', icon: 'settings', group: 'Settings' },
];

const SKILLS: Option[] = [
  { value: 'react', label: 'React', group: 'Frontend' },
  { value: 'ts', label: 'TypeScript', group: 'Frontend' },
  { value: 'tailwind', label: 'Tailwind CSS', group: 'Frontend' },
  { value: 'a11y', label: 'Accessibility', group: 'Frontend' },
  { value: 'node', label: 'Node.js', group: 'Backend' },
  { value: 'laravel', label: 'Laravel', group: 'Backend' },
  { value: 'postgres', label: 'PostgreSQL', group: 'Backend' },
  { value: 'mysql', label: 'MySQL', group: 'Backend' },
  { value: 'figma', label: 'Figma', group: 'Design' },
  { value: 'ux', label: 'UX research', group: 'Design' },
  { value: 'legacy', label: 'Flash (retired)', group: 'Design', disabled: true },
];

function ColorDemo() {
  const [brand, setBrand] = useState('#1d4ed8');
  const [overlay, setOverlay] = useState('rgba(15, 23, 42, 0.6)');
  return (
    <div className="flex w-full flex-wrap items-start gap-8">
      <div className="w-64 space-y-4">
        <Field label="Brand colour">
          <ColorPicker value={brand} onChange={setBrand} />
        </Field>
        <Field label="Overlay (RGB with opacity)">
          <ColorPicker value={overlay} onChange={setOverlay} format="rgb" />
        </Field>
        <div className="grid h-16 place-items-center rounded-card text-sm font-semibold text-white" style={{ background: brand }}>
          Preview
        </div>
      </div>
      <ColorPicker inline value={brand} onChange={setBrand} aria-label="Brand colour, inline" />
    </div>
  );
}

function AutocompleteDemo() {
  const [city, setCity] = useState('');
  const [picked, setPicked] = useState<string>();
  const [q, setQ] = useState('');
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
      <div>
        <Field label="City (async search)" hint="Results arrive after a short delay, like a server search.">
          <Autocomplete value={city} onChange={setCity} onSelect={(o) => setPicked(o.label)} search={searchCities} placeholder="Type a city…" icon="map-pin" />
        </Field>
        {picked && <p className="mt-2 text-xs text-fg-muted">Selected: {picked}</p>}
      </div>
      <Field label="Go to (grouped, static)">
        <Autocomplete value={q} onChange={setQ} options={PAGES} minChars={0} placeholder="Search pages and actions" />
      </Field>
    </div>
  );
}

function MultiDemo() {
  const [skills, setSkills] = useState(['react', 'ts']);
  const [cities, setCities] = useState<string[]>([]);
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
      <Field label="Skills" hint="Grouped, searchable, type a new skill to add it">
        <MultiSelect options={SKILLS} value={skills} onChange={setSkills} creatable placeholder="Choose skills" />
      </Field>
      <Field label="Delivery cities" hint="Up to 3">
        <MultiSelect options={CITIES.map((c) => ({ value: c, label: c }))} value={cities} onChange={setCities} max={3} placeholder="Choose cities" />
      </Field>
    </div>
  );
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function TagDemo() {
  const [tags, setTags] = useState(['admin', 'dashboard']);
  const [emails, setEmails] = useState<string[]>([]);
  return (
    <div className="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
      <Field label="Tags" hint="Enter or comma to add; paste a comma-separated list">
        <TagInput value={tags} onChange={setTags} transform={(t) => t.trim().toLowerCase()} suggestions={['analytics', 'billing', 'crm', 'ecommerce', 'education', 'healthcare', 'hr', 'logistics', 'react', 'tailwind']} max={8} />
      </Field>
      <Field label="Invite by email">
        <TagInput value={emails} onChange={setEmails} validate={(t) => (EMAIL.test(t) ? null : `"${t}" is not a valid email address.`)} placeholder="name@yourdomain.com" separators={['Enter', ',', ' ']} />
      </Field>
    </div>
  );
}

const sizeRow = { name: 'size / disabled / invalid / id / aria-label', type: '…', description: 'Same as the other form controls; works inside <Field>.' };

export const inputPluginDocs: ComponentDoc[] = [
  {
    slug: 'color-picker',
    name: 'Colour picker',
    category: 'Inputs',
    icon: 'palette',
    description: 'Colour field with saturation/brightness area, hue and opacity sliders, hex/RGB/HSL input, swatches, screen eyedropper (where supported) and a contrast readout.',
    importCode: "import { ColorPicker, ColorPanel } from '@/plugins/inputs/ColorPicker';\nimport { parseColor, formatColor } from '@/plugins/inputs/color';",
    source: 'src/plugins/inputs/ColorPicker.tsx',
    keywords: ['colour', 'color', 'hex', 'rgb', 'hsl', 'swatch', 'eyedropper', 'alpha'],
    examples: [
      {
        title: 'Popover and inline',
        description: 'Drag in the area, use arrow keys on any slider (Shift for bigger steps), or type a value.',
        render: () => <ColorDemo />,
        noHtml: true,
        code: `const [brand, setBrand] = useState('#1d4ed8');

<ColorPicker value={brand} onChange={setBrand} />
<ColorPicker value={overlay} onChange={setOverlay} format="rgb" />
<ColorPicker inline value={brand} onChange={setBrand} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string', description: 'Any CSS colour the parser understands: #rgb, #rrggbb(aa), rgb(a)(), hsl(a)().' },
      { name: 'format', type: "'hex' | 'rgb' | 'hsl'", default: "'hex'", description: 'Output format.' },
      { name: 'allowFormatChange', type: 'boolean', default: 'true', description: 'Show the format switch.' },
      { name: 'alpha', type: 'boolean', default: 'true', description: 'Opacity slider.' },
      { name: 'swatches', type: 'string[]', default: 'DEFAULT_SWATCHES', description: 'Preset colours. Pass [] to hide.' },
      { name: 'inline', type: 'boolean', default: 'false', description: 'Render the panel directly instead of in a popover.' },
      sizeRow,
    ],
    api: [
      { name: 'parseColor(text)', type: 'Hsva | null', description: 'Parses hex, rgb and hsl strings.' },
      { name: 'formatColor(hsva, format, alpha?)', type: 'string', description: 'Formats as hex, rgb or hsl.' },
      { name: 'hsvaToRgba / rgbaToHsva / hsvaToHsla', type: 'conversions', description: 'Colour space helpers.' },
      { name: 'contrast(hsva)', type: '{ white, black }', description: 'WCAG contrast ratios against white and black.' },
    ],
    a11y: [
      'The area and both sliders are role="slider" with readable values and full keyboard control.',
      'The trigger is a button with aria-haspopup="dialog"; Escape closes and returns focus.',
      'Each swatch is a button named by its colour value, with aria-pressed for the current one.',
      'A contrast readout helps choose accessible text colours.',
    ],
  },
  {
    slug: 'autocomplete',
    name: 'Autocomplete',
    category: 'Inputs',
    icon: 'search',
    description: 'Search box with suggestions from a static list or an async search (debounced and cancelled when the text changes), with groups, icons, descriptions and match highlighting.',
    importCode: "import { Autocomplete } from '@/plugins/inputs/Combobox';",
    source: 'src/plugins/inputs/Combobox.tsx',
    keywords: ['typeahead', 'search', 'suggestions', 'combobox', 'async'],
    examples: [
      {
        title: 'Async and static',
        render: () => <AutocompleteDemo />,
        noHtml: true,
        code: `const search = async (q: string, signal: AbortSignal) => {
  const res = await fetch('/api/cities?q=' + encodeURIComponent(q), { signal });
  return (await res.json()).map((c) => ({ value: c.id, label: c.name }));
};

<Autocomplete value={text} onChange={setText} onSelect={(o) => setCity(o)} search={search} />
<Autocomplete value={q} onChange={setQ} options={pages} minChars={0} />`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string', description: 'The typed text.' },
      { name: 'onSelect', type: '(option) => void', description: 'Called when an option is chosen.' },
      { name: 'options', type: 'Option[]', description: 'Static options { value, label, description?, group?, icon?, disabled? }.' },
      { name: 'search', type: '(query, signal) => Promise<Option[]>', description: 'Async source; the previous request is aborted.' },
      { name: 'debounce / minChars', type: 'number', default: '250 / 1', description: 'Wait time and characters needed before searching.' },
      { name: 'renderOption', type: '(option, state) => ReactNode', description: 'Custom option content.' },
      { name: 'icon / placeholder / empty', type: '…', description: 'Leading icon, placeholder and empty message.' },
      sizeRow,
    ],
    a11y: ['Follows the ARIA combobox pattern: role="combobox", aria-expanded, aria-controls and aria-activedescendant.', 'Arrow keys move through options, Enter picks, Escape closes then clears.', 'Loading and empty states are announced with role="status".'],
  },
  {
    slug: 'multi-select',
    name: 'Multi-select',
    category: 'Inputs',
    icon: 'list-check',
    description: 'Choose many options shown as removable chips: search, groups, disabled options, select all or matching, limits and user-created options.',
    importCode: "import { MultiSelect } from '@/plugins/inputs/Combobox';",
    source: 'src/plugins/inputs/Combobox.tsx',
    keywords: ['multiselect', 'chips', 'select many', 'checkbox select'],
    examples: [
      {
        title: 'Grouped, creatable and limited',
        render: () => <MultiDemo />,
        noHtml: true,
        code: `<MultiSelect options={skills} value={value} onChange={setValue} creatable />
<MultiSelect options={cities} value={chosen} onChange={setChosen} max={3} />`,
      },
    ],
    props: [
      { name: 'options / value / onChange', type: 'Option[] / string[]', description: 'Options and selected values.' },
      { name: 'searchable', type: 'boolean', default: 'true', description: 'Type to filter.' },
      { name: 'selectAll', type: 'boolean', default: 'true', description: 'Select all (or all matching) and Clear in the list header.' },
      { name: 'max', type: 'number', description: 'Most options that can be chosen; the rest become disabled.' },
      { name: 'creatable / onCreate', type: 'boolean / (label) => Option', description: 'Add options that are not in the list.' },
      { name: 'maxChips', type: 'number', default: '3', description: 'Chips shown before "+N more".' },
      { name: 'keepOpen', type: 'boolean', default: 'true', description: 'Keep the list open after each pick.' },
      sizeRow,
    ],
    a11y: ['role="listbox" with aria-multiselectable and aria-selected on each option.', 'Enter or Space toggles the active option; Backspace in the empty input removes the last chip.', 'The input describes the current selection for screen readers.'],
  },
  {
    slug: 'tag-input',
    name: 'Tag input',
    category: 'Inputs',
    icon: 'tag',
    description: 'Free-text tags: Enter or comma adds, Backspace removes, pasting a list adds many; with validation, duplicates check, limits and suggestions.',
    importCode: "import { TagInput } from '@/plugins/inputs/Combobox';",
    source: 'src/plugins/inputs/Combobox.tsx',
    keywords: ['tags', 'chips', 'tokens', 'emails', 'keywords'],
    examples: [
      {
        title: 'Tags and email list',
        render: () => <TagDemo />,
        noHtml: true,
        code: `<TagInput value={tags} onChange={setTags} suggestions={known} max={8} transform={(t) => t.trim().toLowerCase()} />
<TagInput
  value={emails}
  onChange={setEmails}
  separators={['Enter', ',', ' ']}
  validate={(t) => (EMAIL.test(t) ? null : 'Not a valid email address.')}
/>`,
      },
    ],
    props: [
      { name: 'value / onChange', type: 'string[]', description: 'The tags.' },
      { name: 'separators', type: 'string[]', default: "['Enter', ',']", description: 'Keys that add the typed text.' },
      { name: 'validate', type: '(tag) => string | null', description: 'Return a message to refuse a tag.' },
      { name: 'transform', type: '(tag) => string', default: 'trim', description: 'Clean each tag before adding.' },
      { name: 'max / allowDuplicates', type: 'number / boolean', default: '— / false', description: 'Limits.' },
      { name: 'suggestions', type: 'string[]', description: 'Shown while typing.' },
      sizeRow,
    ],
    a11y: ['Each chip has a labelled remove button.', 'Refused tags show a message in a role="alert" region linked by aria-describedby.', 'With suggestions the input follows the combobox pattern.'],
  },
];
