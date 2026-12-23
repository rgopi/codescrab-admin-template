/** Utility pages: Tailwind classes and theme tokens, with live examples. */
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { copyText } from '@/components/data/CodeBlock';
import { useToast } from '@/components/feedback/Toast';
import { cn } from '@/utilities/cn';
import type { ComponentDoc } from '../types';

const NO_IMPORT = '// No import. These are Tailwind classes that read the theme tokens.';
const Box = ({ children, className }: { children?: ReactNode; className?: string }) => <div className={cn('grid min-h-12 place-items-center rounded-control bg-primary-soft px-3 py-2 text-center text-sm font-medium text-primary-soft-fg', className)}>{children}</div>;

const BREAKPOINTS = [['base', 0, 'Phones'], ['sm', 640, 'Large phones'], ['md', 768, 'Tablets'], ['lg', 1024, 'Small laptops'], ['xl', 1280, 'Laptops and desktops'], ['2xl', 1536, 'Wide screens']] as const;

function BreakpointDemo() {
  const [w, setW] = useState(() => window.innerWidth);
  useEffect(() => {
    const f = () => setW(window.innerWidth);
    window.addEventListener('resize', f);
    return () => window.removeEventListener('resize', f);
  }, []);
  const at = [...BREAKPOINTS].reverse().find(([, min]) => w >= min)![0];
  return (
    <div className="w-full">
      <p className="mb-3 text-sm text-fg" role="status">This window is {w}px wide, so <strong>{at}</strong> applies.</p>
      <table className="w-full max-w-xl text-sm">
        <thead><tr className="text-fg-muted"><th scope="col" className="py-2 text-start font-medium">Prefix</th><th scope="col" className="py-2 text-start font-medium">From</th><th scope="col" className="py-2 text-start font-medium">Typical use</th></tr></thead>
        <tbody>{BREAKPOINTS.map(([n, min, use]) => <tr key={n} className={cn('border-t border-border', n === at && 'bg-primary-soft text-primary-soft-fg')}><th scope="row" className="px-2 py-2 text-start font-mono font-medium">{n === 'base' ? 'none' : `${n}:`}</th><td className="py-2">{min}px</td><td className="py-2">{use}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

const TONE_SWATCHES: [name: string, solid: string, soft: string][] = [
  ['primary', 'bg-primary text-on-primary', 'bg-primary-soft text-primary-soft-fg'],
  ['accent', 'bg-accent text-on-accent', 'bg-accent-soft text-accent-soft-fg'],
  ['secondary', 'bg-secondary text-on-secondary', 'bg-secondary-soft text-secondary-soft-fg'],
  ['success', 'bg-success text-on-success', 'bg-success-soft text-success-soft-fg'],
  ['danger', 'bg-danger text-on-danger', 'bg-danger-soft text-danger-soft-fg'],
  ['warning', 'bg-warning text-on-warning', 'bg-warning-soft text-warning-soft-fg'],
  ['info', 'bg-info text-on-info', 'bg-info-soft text-info-soft-fg'],
];
const SURFACES = [['bg-page', 'bg-page'], ['bg-surface', 'bg-surface'], ['bg-surface-muted', 'bg-surface-muted'], ['bg-surface-raised', 'bg-surface-raised'], ['bg-surface-inverse', 'bg-surface-inverse text-on-surface-inverse']] as const;

function Colors() {
  const toast = useToast();
  const copy = async (c: string) => { await copyText(c); toast.success('Copied', c); };
  return (
    <div className="grid w-full gap-2">
      {TONE_SWATCHES.map(([n, solid, soft]) => (
        <div key={n} className="grid grid-cols-2 gap-2">
          {[solid, soft].map((c) => <button key={c} type="button" onClick={() => void copy(c)} className={cn('rounded-control px-3 py-3 text-start font-mono text-xs break-words', c)}>{c}</button>)}
        </div>
      ))}
    </div>
  );
}

const GAPS = { 0: 'gap-0', 2: 'gap-2', 4: 'gap-4', 6: 'gap-6', 10: 'gap-10' } as const;
function Gutters() {
  const [x, setX] = useState<'0' | '2' | '4' | '6' | '10'>('4');
  return (
    <div className="w-full space-y-4">
      <SegmentedControl label="Gap" value={x} onChange={setX} options={(['0', '2', '4', '6', '10'] as const).map((v) => ({ value: v, label: `gap-${v}` }))} />
      <div className={cn('grid grid-cols-3', GAPS[Number(x) as keyof typeof GAPS])}>{Array.from({ length: 6 }, (_, i) => <Box key={i}>{i + 1}</Box>)}</div>
    </div>
  );
}

const JUSTIFY = { start: 'justify-start', center: 'justify-center', end: 'justify-end', between: 'justify-between', evenly: 'justify-evenly' };
const ITEMS = { start: 'items-start', center: 'items-center', end: 'items-end', stretch: 'items-stretch' };
function FlexDemo() {
  const [j, setJ] = useState<keyof typeof JUSTIFY>('between');
  const [a, setA] = useState<keyof typeof ITEMS>('center');
  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl label="Justify" value={j} onChange={setJ} options={(Object.keys(JUSTIFY) as (keyof typeof JUSTIFY)[]).map((v) => ({ value: v, label: v }))} />
        <SegmentedControl label="Align items" value={a} onChange={setA} options={(Object.keys(ITEMS) as (keyof typeof ITEMS)[]).map((v) => ({ value: v, label: v }))} />
      </div>
      <div className={cn('flex h-40 gap-3 rounded-control border border-dashed border-border-strong p-3', JUSTIFY[j], ITEMS[a])}><Box>1</Box><Box className="py-6">2</Box><Box>3</Box></div>
      <code className="text-sm text-fg-muted">flex {JUSTIFY[j]} {ITEMS[a]}</code>
    </div>
  );
}

const u = (slug: string, name: string, icon: string, description: string, examples: ComponentDoc['examples'], extra: Partial<ComponentDoc> = {}): ComponentDoc => ({ slug, name, icon, description, category: 'Utilities', importCode: NO_IMPORT, examples, ...extra });

export const UTILITY_DOCS: ComponentDoc[] = [
  u('borders', 'Borders', 'square', 'Border sides, widths, colours and corner radius.', [
    {
      title: 'Sides and widths',
      render: () => <div className="flex flex-wrap gap-4 text-sm text-fg">{[['border', 'border'], ['border-2', 'border-2'], ['border-t', 'border-t'], ['border-b-4', 'border-b-4'], ['border-s-4', 'border-s-4'], ['border-dashed', 'border border-dashed']].map(([l, c]) => <div key={l} className={cn('grid h-20 w-32 place-items-center border-border-strong bg-surface-muted', c)}>{l}</div>)}</div>,
      code: `<div className="border border-border">…</div>
<div className="border-s-4 border-primary">…</div>
<div className="border border-dashed border-border-strong">…</div>`,
    },
    {
      title: 'Colours',
      render: () => <div className="flex flex-wrap gap-4 text-sm text-fg">{['border-border', 'border-border-strong', 'border-primary', 'border-success', 'border-warning', 'border-danger'].map((c) => <div key={c} className={cn('grid h-20 w-36 place-items-center rounded-control border-2', c)}>{c}</div>)}</div>,
      code: `<div className="rounded-control border-2 border-primary">…</div>`,
    },
    {
      title: 'Corners',
      description: 'rounded-control and rounded-card follow the radius chosen in the theme builder.',
      render: () => <div className="flex flex-wrap gap-4 text-xs text-fg">{['rounded-none', 'rounded-sm', 'rounded-control', 'rounded-card', 'rounded-2xl', 'rounded-full'].map((c) => <div key={c} className={cn('grid size-24 place-items-center bg-surface-muted text-center', c)}>{c}</div>)}</div>,
      code: `<div className="rounded-card">…</div>
<button className="rounded-control">…</button>`,
    },
  ], { keywords: ['radius', 'rounded', 'outline'], a11y: ['Use border-s and border-e instead of left and right, so right-to-left pages mirror.'] }),
  u('breakpoints', 'Breakpoints', 'monitor', 'Screen widths where layouts change. Unprefixed classes apply everywhere, and a prefix applies from that width up.', [
    { title: 'Current breakpoint', description: 'Resize the window to see it change.', render: () => <BreakpointDemo />, noHtml: true, code: `<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4">…</div>` },
    {
      title: 'Show and hide',
      render: () => <div className="flex flex-wrap gap-3"><Box className="md:hidden">Only below md</Box><Box className="max-md:hidden">Only from md</Box><Box className="max-lg:hidden">Only from lg</Box></div>,
      code: `<div className="md:hidden">Only below md</div>
<div className="max-md:hidden">Only from md</div>`,
    },
    {
      title: 'Container queries',
      description: 'Use these when a component should react to its own width. Both boxes hold the same markup.',
      render: () => <div className="flex w-full flex-wrap gap-4">{['w-full max-w-md', 'w-48'].map((w) => <div key={w} className={cn('@container', w)}><div className="grid gap-2 @xs:grid-cols-3"><Box>A</Box><Box>B</Box><Box>C</Box></div></div>)}</div>,
      code: `<div className="@container">
  <div className="grid gap-2 @xs:grid-cols-3">…</div>
</div>`,
    },
  ], { keywords: ['responsive', 'media query', 'screen'] }),
  u('colors', 'Colors', 'palette', 'Theme tokens for tones, surfaces and text. They change with the theme and with dark mode.', [
    { title: 'Tones', description: 'Click a swatch to copy its classes. Each background has a matching text colour with enough contrast.', render: () => <Colors />, code: `<div className="bg-primary text-on-primary">…</div>
<div className="bg-success-soft text-success-soft-fg">…</div>` },
    {
      title: 'Surfaces',
      render: () => <div className="grid w-full gap-3 sm:grid-cols-5">{SURFACES.map(([l, c]) => <div key={l} className={cn('rounded-control border border-border p-4 text-xs', !c.includes('text-') && 'text-fg', c)}>{l}</div>)}</div>,
      code: `<main className="bg-page"><section className="bg-surface text-fg">…</section></main>`,
    },
    {
      title: 'Opacity and gradients',
      render: () => <div className="grid w-full gap-3 sm:grid-cols-4"><div className="h-20 rounded-control bg-primary/10" /><div className="h-20 rounded-control bg-primary/40" /><div className="h-20 rounded-control bg-primary/70" /><div className="h-20 rounded-control bg-linear-to-r from-primary to-accent" /></div>,
      code: `<div className="bg-primary/10" />
<div className="bg-linear-to-r from-primary to-accent" />`,
    },
  ], { keywords: ['colour', 'background', 'tokens', 'theme', 'swatch'], a11y: ['Do not use colour as the only signal. Add text or an icon.', 'npm run contrast checks every theme against WCAG AA.'] }),
  u('columns', 'Columns', 'layout-columns', 'Grid columns, spans, automatic grids and text columns.', [
    { title: 'Equal columns', render: () => <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((n) => <Box key={n}>{n}</Box>)}</div>, code: `<div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">…</div>` },
    { title: 'Twelve columns with spans', render: () => <div className="grid w-full grid-cols-12 gap-3"><Box className="col-span-12 md:col-span-8">8 of 12</Box><Box className="col-span-12 md:col-span-4">4 of 12</Box><Box className="col-span-6 md:col-span-3">3</Box><Box className="col-span-6 md:col-span-3">3</Box><Box className="col-span-12 md:col-span-6">6</Box></div>, code: `<div className="grid grid-cols-12 gap-3">
  <div className="col-span-12 md:col-span-8">…</div>
  <div className="col-span-12 md:col-span-4">…</div>
</div>` },
    { title: 'As many as fit', description: 'No breakpoints needed: each column is at least 10rem wide.', render: () => <div className="grid w-full grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">{[1, 2, 3, 4, 5].map((n) => <Box key={n}>{n}</Box>)}</div>, code: `<div className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3">…</div>` },
    { title: 'Text columns', render: () => <p className="text-sm text-fg-muted sm:columns-2 sm:gap-8">Long text is easier to read in short lines. Text columns fill from the top of the first to the bottom of the last, like a newspaper. Use them for reference text that people scan, and not for long articles, because readers would have to scroll back up.</p>, code: `<div className="sm:columns-2 sm:gap-8">…</div>` },
  ], { keywords: ['grid', 'layout', 'row', 'span'] }),
  u('flex', 'Flex', 'layout-sidebar', 'One-dimensional layouts: direction, alignment, wrapping and growth.', [
    { title: 'Alignment', render: () => <FlexDemo />, code: `<div className="flex items-center justify-between gap-3">…</div>` },
    { title: 'Grow, shrink and push', render: () => <div className="w-full space-y-3"><div className="flex gap-3"><Box>Fixed</Box><Box className="flex-1">flex-1 takes the rest</Box><Box>Fixed</Box></div><div className="flex gap-3"><Box>1</Box><Box>2</Box><Box className="ms-auto">ms-auto</Box></div></div>, code: `<div className="flex gap-3"><div>Fixed</div><div className="flex-1">…</div></div>
<div className="flex gap-3"><div>1</div><div className="ms-auto">Pushed to the end</div></div>` },
    { title: 'Column on phones, row on wider screens', render: () => <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap">{['One', 'Two', 'Three', 'Four'].map((n) => <Box key={n} className="sm:w-36">{n}</Box>)}</div>, code: `<div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">…</div>` },
  ], { keywords: ['flexbox', 'align', 'justify', 'wrap', 'order'], a11y: ['Changing the order with classes does not change the reading order. Keep them the same.'] }),
  u('gutters', 'Gutters', 'arrows-expand', 'Space between and inside boxes. One step is 0.25rem.', [
    { title: 'Gap', render: () => <Gutters />, code: `<div className="grid grid-cols-3 gap-4">…</div>` },
    { title: 'Different rows and columns', render: () => <div className="grid w-full grid-cols-3 gap-x-8 gap-y-2">{[1, 2, 3, 4, 5, 6].map((n) => <Box key={n}>{n}</Box>)}</div>, code: `<div className="grid grid-cols-3 gap-x-8 gap-y-2">…</div>` },
    { title: 'Responsive gutters', description: 'Tighter on phones, wider on large screens.', render: () => <div className="grid w-full grid-cols-2 gap-2 md:gap-4 xl:gap-8">{[1, 2, 3, 4].map((n) => <Box key={n}>{n}</Box>)}</div>, code: `<div className="grid grid-cols-2 gap-2 md:gap-4 xl:gap-8">…</div>` },
  ], { keywords: ['gap', 'spacing', 'margin', 'padding'] }),
  u('helpers', 'Helpers', 'puzzle', 'Small classes for sizes, visibility, overflow, shadows and proportions.', [
    { title: 'Shadow and opacity', render: () => <div className="flex flex-wrap gap-6 text-sm text-fg"><div className="rounded-card bg-surface p-5 shadow-card">shadow-card</div><div className="rounded-card bg-surface p-5 shadow-popover">shadow-popover</div><div className="rounded-card border border-border bg-surface p-5 opacity-60">opacity-60</div></div>, code: `<div className="shadow-card">…</div>
<div className="shadow-popover">…</div>` },
    { title: 'Proportions', render: () => <div className="flex flex-wrap items-start gap-4"><Box className="aspect-square w-28">1 : 1</Box><Box className="aspect-[4/3] w-36">4 : 3</Box><Box className="aspect-video w-48">16 : 9</Box></div>, code: `<div className="aspect-video w-full">…</div>` },
    { title: 'Overflow and truncation', render: () => <div className="grid w-full gap-4 text-sm text-fg sm:grid-cols-3"><p className="truncate rounded-control border border-border p-3">truncate keeps long text on one line</p><p className="line-clamp-2 rounded-control border border-border px-3 pt-3">line-clamp-2 stops after two lines and hides everything that comes after them, however long the text is.</p><div tabIndex={0} role="region" aria-label="Scrolling example" className="h-20 overflow-y-auto rounded-control border border-border p-3">overflow-y-auto adds a scrollbar when the content is taller than the box. This text is long enough to need one on most screens.</div></div>, code: `<p className="truncate">…</p>
<p className="line-clamp-2">…</p>
<div className="h-20 overflow-y-auto" tabIndex={0} role="region" aria-label="…">…</div>` },
    { title: 'Text for screen readers only', render: () => <p className="text-fg">There is hidden text after this full stop.<span className="sr-only"> Only screen readers announce this sentence.</span></p>, code: `<span className="sr-only">Opens in a new tab</span>` },
    { title: 'Joining classes', description: 'cn() skips false values, so conditions stay readable.', render: () => <Box className={cn('px-6', true && 'ring-2 ring-primary')}>cn()</Box>, code: `import { cn } from '@/utilities/cn';

<div className={cn('px-6', active && 'ring-2 ring-primary', className)} />` },
  ], { keywords: ['shadow', 'aspect ratio', 'visibility', 'sr-only', 'overflow', 'cn'] }),
  u('position', 'Position', 'pin', 'Relative, absolute, sticky and fixed elements, and stacking order.', [
    { title: 'Corners and centre', render: () => <div className="relative h-48 w-full max-w-lg rounded-card border border-dashed border-border-strong"><Box className="absolute start-2 top-2">start top</Box><Box className="absolute end-2 top-2">end top</Box><Box className="absolute start-2 bottom-2">start bottom</Box><Box className="absolute end-2 bottom-2">end bottom</Box><Box className="absolute top-1/2 left-1/2 -translate-1/2">centre</Box></div>, code: `<div className="relative">
  <div className="absolute end-2 top-2">…</div>
  <div className="absolute top-1/2 left-1/2 -translate-1/2">…</div>
</div>` },
    { title: 'Sticky', description: 'Scroll inside the box.', render: () => <div tabIndex={0} role="region" aria-label="Sticky example" className="h-48 w-full max-w-lg overflow-y-auto rounded-card border border-border text-sm text-fg"><p className="sticky top-0 border-b border-border bg-surface-raised p-3 font-medium">This heading stays</p>{Array.from({ length: 10 }, (_, i) => <p key={i} className="p-3 text-fg-muted">Row {i + 1}</p>)}</div>, code: `<div className="h-48 overflow-y-auto">
  <p className="sticky top-0 bg-surface-raised">This heading stays</p>
  …
</div>` },
    { title: 'Stacking order', render: () => <div className="relative h-28 w-64"><Box className="absolute start-0 top-0 z-10 size-20 bg-primary text-on-primary">z-10</Box><Box className="absolute start-12 top-6 size-20 border border-border">auto</Box><Box className="absolute start-24 top-0 z-20 size-20 bg-accent text-on-accent">z-20</Box></div>, code: `<div className="relative z-10">…</div>` },
  ], { keywords: ['absolute', 'sticky', 'fixed', 'z-index'], a11y: ['Use start and end instead of left and right, so the layout mirrors in right-to-left pages.'] }),
  u('additional-content', 'Additional content', 'puzzle', 'Extras for cards and long pages: dividers with text, media rows, stacks and notes.', [
    { title: 'Divider with text', render: () => <div className="flex w-full max-w-md items-center gap-3 text-sm text-fg-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or</div>, code: `<div className="flex items-center gap-3 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">or</div>` },
    { title: 'Media row', render: () => <div className="flex max-w-md gap-4"><Box className="size-14 shrink-0">A</Box><div className="min-w-0"><p className="font-medium text-fg">Title beside a picture</p><p className="text-sm text-fg-muted">min-w-0 lets long text wrap or truncate instead of pushing the row wider.</p></div></div>, code: `<div className="flex gap-4">
  <img className="size-14 shrink-0" … />
  <div className="min-w-0">…</div>
</div>` },
    { title: 'Stack with dividers', render: () => <ul className="w-full max-w-md divide-y divide-border rounded-card border border-border text-sm text-fg">{['First row', 'Second row', 'Third row'].map((t) => <li key={t} className="px-4 py-3">{t}</li>)}</ul>, code: `<ul className="divide-y divide-border rounded-card border border-border">…</ul>` },
    { title: 'Native details', description: 'Works without JavaScript. Use the accordion when you need animation.', render: () => <details className="w-full max-w-md rounded-card border border-border p-4 text-sm text-fg"><summary className="cursor-pointer font-medium">More information</summary><p className="mt-2 text-fg-muted">This content is part of the page and can be found with the browser search.</p></details>, code: `<details className="rounded-card border border-border p-4">
  <summary className="cursor-pointer font-medium">More information</summary>
  …
</details>` },
    { title: 'Avatars', description: 'Avatars are a component with their own page.', noHtml: true, render: () => <Link to="/ui/components/avatar" className="font-medium text-link hover:underline">Open the avatar page</Link>, code: `import { Avatar, AvatarGroup } from '@/components/data/Display';` },
  ], { keywords: ['divider', 'media object', 'stack', 'details'] }),
];
