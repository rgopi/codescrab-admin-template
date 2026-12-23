import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Ribbon } from '@/components/cards/Ribbon';
import { RatingChoice, ratingStats, RatingSummary, ReviewCard, type Review } from '@/components/data/Reviews';
import { Collapse } from '@/components/navigation/Accordion';
import { SiteNavbar } from '@/components/navigation/SiteNavbar';
import { Icon } from '@/icons/Icon';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { cn } from '@/utilities/cn';
import type { ComponentDoc } from '../types';

const photo = (id: string) => SAMPLE_IMAGES.find((i) => i.id === id)!;
const hills = photo('hills-dawn');
const sea = photo('sea-noon');

function ObjectFitDemo() {
  const [fit, setFit] = useState<'cover' | 'contain' | 'fill' | 'none' | 'scale-down'>('cover');
  const [at, setAt] = useState<'center' | 'top' | 'bottom' | 'left' | 'right'>('center');
  const FIT = { cover: 'object-cover', contain: 'object-contain', fill: 'object-fill', none: 'object-none', 'scale-down': 'object-scale-down' };
  const AT = { center: 'object-center', top: 'object-top', bottom: 'object-bottom', left: 'object-left', right: 'object-right' };
  return (
    <div className="w-full space-y-4">
      <div className="flex flex-wrap gap-3">
        <SegmentedControl label="Object fit" value={fit} onChange={setFit} options={(Object.keys(FIT) as (keyof typeof FIT)[]).map((v) => ({ value: v, label: v }))} />
        <SegmentedControl label="Object position" value={at} onChange={setAt} options={(Object.keys(AT) as (keyof typeof AT)[]).map((v) => ({ value: v, label: v }))} />
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <img src={hills.src} alt={hills.alt} className={cn('h-40 w-64 max-w-full rounded-control border border-border bg-surface-muted', FIT[fit], AT[at])} />
        <img src={hills.src} alt={hills.alt} className={cn('size-40 rounded-control border border-border bg-surface-muted', FIT[fit], AT[at])} />
        <img src={hills.src} alt={hills.alt} className={cn('h-56 w-32 rounded-control border border-border bg-surface-muted', FIT[fit], AT[at])} />
      </div>
      <code className="text-sm text-fg-muted">{FIT[fit]} {AT[at]}</code>
    </div>
  );
}

function NavDemo() {
  const [at, setAt] = useState('overview');
  const items = [['overview', 'Overview', 'home'], ['orders', 'Orders', 'shopping-cart'], ['team', 'Team', 'users']] as const;
  return (
    <div className="grid w-full gap-8 md:grid-cols-2">
      <nav aria-label="Underlined">
        <ul className="flex gap-6 border-b border-border">
          {items.map(([id, label]) => (
            <li key={id}><button type="button" aria-current={at === id ? 'page' : undefined} onClick={() => setAt(id)} className={cn('-mb-px border-b-2 py-2 text-sm font-medium', at === id ? 'border-primary text-link' : 'border-transparent text-fg-muted hover:text-fg')}>{label}</button></li>
          ))}
        </ul>
      </nav>
      <nav aria-label="Vertical">
        <ul className="max-w-56 space-y-1">
          {items.map(([id, label, icon]) => (
            <li key={id}><button type="button" aria-current={at === id ? 'page' : undefined} onClick={() => setAt(id)} className={cn('flex w-full items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium', at === id ? 'bg-primary-soft text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted hover:text-fg')}><Icon name={icon} size={17} />{label}</button></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

function NavbarDemo({ tone }: { tone: 'surface' | 'primary' | 'muted' }) {
  const [at, setAt] = useState('home');
  return (
    <SiteNavbar
      label={`Example, ${tone}`}
      tone={tone}
      brand={<span className="font-bold">Your Company</span>}
      active={at}
      onSelect={setAt}
      links={[{ id: 'home', label: 'Home' }, { id: 'products', label: 'Products', children: [{ id: 'new', label: 'New in' }, { id: 'sale', label: 'Sale' }] }, { id: 'help', label: 'Help' }]}
    />
  );
}

function CollapseDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="max-w-lg">
      <Button variant="outline" tone="secondary" aria-expanded={open} aria-controls="doc-collapse" iconEnd={open ? 'chevron-up' : 'chevron-down'} onClick={() => setOpen(!open)}>Delivery details</Button>
      <Collapse open={open} id="doc-collapse">
        <p className="mt-3 rounded-control border border-border p-4 text-sm text-fg-muted">Orders placed before 2 pm leave the warehouse the same day. Delivery takes two to four working days.</p>
      </Collapse>
    </div>
  );
}

const REVIEW: Review = { id: 'r', author: 'Meera Iyer', rating: 4, title: 'Soft and well made', body: 'The colour matches the photo and it washed well.', date: '2026-11-20', subject: 'Handloom cotton throw' };
const FIVE: Review[] = [5, 5, 4, 4, 2].map((rating, i) => ({ ...REVIEW, id: String(i), rating }));

function RatingChoiceDemo() {
  const [v, setV] = useState({ hearts: 4, faces: 3, scale: 8 });
  return (
    <div className="grid gap-5">
      <RatingChoice label="Hearts" variant="hearts" value={v.hearts} onChange={(hearts) => setV({ ...v, hearts })} />
      <RatingChoice label="Faces" variant="faces" value={v.faces} onChange={(faces) => setV({ ...v, faces })} />
      <RatingChoice label="Scale" variant="scale" value={v.scale} onChange={(scale) => setV({ ...v, scale })} />
    </div>
  );
}

export const contentDocs: ComponentDoc[] = [
  {
    slug: 'typography',
    name: 'Typography',
    category: 'Content',
    icon: 'type',
    description: 'Headings, body text, lists, quotes and inline styles built from Tailwind classes and theme tokens.',
    importCode: '// No import. These are Tailwind classes on plain HTML.',
    keywords: ['text', 'heading', 'font', 'quote', 'list'],
    examples: [
      {
        title: 'Headings and text',
        render: () => (
          <div className="space-y-3 text-fg">
            <h2 className="text-4xl font-bold tracking-tight">Page heading</h2>
            <h3 className="text-2xl font-semibold">Section heading</h3>
            <h4 className="text-lg font-semibold">Card heading</h4>
            <p className="max-w-prose text-lg text-fg-muted">Lead text introduces a page in one or two sentences.</p>
            <p className="max-w-prose">Body text uses the normal size. Keep lines under about 75 characters with max-w-prose.</p>
            <p className="text-sm text-fg-muted">Small text for hints and captions.</p>
          </div>
        ),
        code: `<h2 className="text-4xl font-bold tracking-tight">Page heading</h2>
<h3 className="text-2xl font-semibold">Section heading</h3>
<p className="max-w-prose text-lg text-fg-muted">Lead text…</p>
<p className="text-sm text-fg-muted">Small text…</p>`,
      },
      {
        title: 'Inline styles',
        render: () => (
          <p className="max-w-prose leading-8 text-fg">
            <strong>Strong</strong>, <em>emphasis</em>, <u>underline</u>, <s>removed</s>, <mark className="rounded-sm bg-warning-soft px-1 text-warning-soft-fg">highlight</mark>, <code className="rounded bg-surface-muted px-1.5 py-0.5 text-sm">code</code>, <abbr title="Goods and Services Tax" className="cursor-help underline decoration-dotted">GST</abbr>, H<sub>2</sub>O and 10 m<sup>2</sup>.
          </p>
        ),
        code: `<mark className="rounded-sm bg-warning-soft px-1 text-warning-soft-fg">highlight</mark>
<code className="rounded bg-surface-muted px-1.5 py-0.5 text-sm">code</code>
<abbr title="Goods and Services Tax" className="cursor-help underline decoration-dotted">GST</abbr>`,
      },
      {
        title: 'Lists and quotes',
        render: () => (
          <div className="grid gap-6 text-fg md:grid-cols-3">
            <ul className="list-disc space-y-1 ps-5"><li>Cotton</li><li>Linen</li><li>Wool</li></ul>
            <ol className="list-decimal space-y-1 ps-5"><li>Measure</li><li>Cut</li><li>Stitch</li></ol>
            <figure><blockquote className="text-lg font-medium text-pretty">“Good work is quiet.”</blockquote><figcaption className="mt-2 text-sm text-fg-muted">Sample quote</figcaption></figure>
          </div>
        ),
        code: `<ul className="list-disc space-y-1 ps-5">…</ul>
<ol className="list-decimal space-y-1 ps-5">…</ol>
<blockquote className="text-lg font-medium text-pretty">…</blockquote>`,
      },
      {
        title: 'Colour, alignment and overflow',
        render: () => (
          <div className="grid gap-4 text-fg sm:grid-cols-2">
            <div className="space-y-1"><p className="text-fg">text-fg</p><p className="text-fg-muted">text-fg-muted</p><p className="text-link">text-link</p><p className="text-success">text-success</p><p className="text-danger">text-danger</p></div>
            <div className="space-y-1 rounded-control border border-border p-3"><p className="text-start">Start</p><p className="text-center">Centre</p><p className="text-end">End</p><p className="truncate">One long line that is cut with an ellipsis when there is no more room for it</p></div>
          </div>
        ),
        code: `<p className="text-fg-muted">…</p>
<p className="text-end">…</p>
<p className="truncate">…</p>
<p className="line-clamp-2">…</p>`,
      },
    ],
    a11y: ['Choose the heading level by structure and the size with classes.', 'Use text-start and text-end, so right-to-left pages mirror.'],
  },
  {
    slug: 'images',
    name: 'Images and figures',
    category: 'Content',
    icon: 'image',
    description: 'Responsive images, shapes, thumbnails, captions and picture layouts.',
    importCode: '// No import. Plain <img> and <figure> with Tailwind classes.',
    keywords: ['picture', 'thumbnail', 'caption', 'figure', 'photo'],
    examples: [
      {
        title: 'Shapes',
        render: () => (
          <div className="flex flex-wrap items-center gap-5">
            <img src={sea.src} alt={sea.alt} className="size-28 rounded-control object-cover" />
            <img src={sea.src} alt={sea.alt} className="size-28 rounded-full object-cover" />
            <img src={sea.src} alt={sea.alt} className="size-28 rounded-control border border-border bg-surface p-1 object-cover" />
            <img src={sea.src} alt={sea.alt} className="h-28 w-20 rounded-full object-cover" />
          </div>
        ),
        code: `<img src={src} alt="…" className="size-28 rounded-control object-cover" />
<img src={src} alt="…" className="size-28 rounded-full object-cover" />
<img src={src} alt="…" className="size-28 rounded-control border border-border bg-surface p-1 object-cover" />`,
      },
      {
        title: 'Figure with a caption',
        render: () => (
          <figure className="max-w-lg">
            <img src={hills.src} width={hills.width} height={hills.height} alt={hills.alt} className="h-auto w-full rounded-card" />
            <figcaption className="mt-2 text-sm text-fg-muted">Sample artwork. The image shrinks with its container and keeps its proportions.</figcaption>
          </figure>
        ),
        code: `<figure className="max-w-lg">
  <img src={src} width={1200} height={800} alt="…" className="h-auto w-full rounded-card" />
  <figcaption className="mt-2 text-sm text-fg-muted">…</figcaption>
</figure>`,
      },
      {
        title: 'Text on an image',
        render: () => (
          <div className="relative max-w-lg overflow-hidden rounded-card">
            <img src={photo('city-night').src} alt={photo('city-night').alt} loading="lazy" className="h-56 w-full object-cover" />
            <p className="absolute inset-x-0 bottom-0 bg-surface/90 p-4 font-medium text-fg">A solid strip keeps the text readable on any image.</p>
          </div>
        ),
        code: `<div className="relative overflow-hidden rounded-card">
  <img src={src} alt="…" loading="lazy" className="h-56 w-full object-cover" />
  <p className="absolute inset-x-0 bottom-0 bg-surface/90 p-4 text-fg">…</p>
</div>`,
      },
    ],
    a11y: ['Describe what the image shows in alt. Use alt="" for decoration.', 'Set width and height, so the page does not jump while loading.', 'Use loading="lazy" for images below the first screen.'],
  },
  {
    slug: 'object-fit',
    name: 'Object fit',
    category: 'Content',
    icon: 'crop',
    description: 'How an image or video fills a box of another shape.',
    importCode: '// No import. Tailwind object-* classes.',
    keywords: ['cover', 'contain', 'fill', 'object position', 'crop'],
    examples: [
      { title: 'Fit and position', description: 'Choose a value to see it in a wide, square and tall box.', render: () => <ObjectFitDemo />, code: `<img src={src} alt="…" className="h-40 w-64 object-cover object-center" />` },
      { title: 'By screen size', description: 'The whole image on phones, a cropped banner from the md breakpoint.', render: () => <img src={sea.src} alt={sea.alt} className="h-48 w-full rounded-control bg-surface-muted object-contain md:object-cover" />, code: `<img src={src} alt="…" className="h-48 w-full object-contain md:object-cover" />` },
    ],
  },
  {
    slug: 'links',
    name: 'Links and interactions',
    category: 'Content',
    icon: 'link',
    description: 'Link styles, stretched links, text selection, cursors and hover or focus states.',
    importCode: "import { Link } from 'react-router-dom';",
    keywords: ['anchor', 'hover', 'focus', 'cursor', 'select', 'stretched link'],
    examples: [
      {
        title: 'Link styles',
        render: () => (
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/ui/components" className="text-link underline hover:text-link-hover">Underlined</Link>
            <Link to="/ui/components" className="text-link hover:underline">Underline on hover</Link>
            <Link to="/ui/components" className="text-fg-muted hover:text-fg">Quiet</Link>
            <Link to="/ui/components" className="group inline-flex items-center gap-1 font-medium text-link">With an arrow<Icon name="arrow-right" size={16} className="transition-transform group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" /></Link>
          </div>
        ),
        code: `<Link to="/path" className="text-link hover:underline">Underline on hover</Link>
<Link to="/path" className="group inline-flex items-center gap-1 text-link">
  With an arrow
  <Icon name="arrow-right" size={16} className="transition-transform group-hover:translate-x-1 rtl:rotate-180" />
</Link>`,
      },
      {
        title: 'Stretched link',
        description: 'The whole card is clickable, but there is only one link to tab to.',
        render: () => (
          <Card className="relative max-w-sm" hoverable>
            <h3 className="font-semibold text-fg"><Link to="/ui/gallery" className="after:absolute after:inset-0 after:rounded-card">Image gallery</Link></h3>
            <p className="mt-1 text-sm text-fg-muted">Browse, filter and open the sample pictures.</p>
          </Card>
        ),
        code: `<Card className="relative" hoverable>
  <Link to="/ui/gallery" className="after:absolute after:inset-0">Image gallery</Link>
  <p>…</p>
</Card>`,
      },
      {
        title: 'Selection, cursors and states',
        render: () => (
          <div className="grid gap-3 text-sm text-fg sm:grid-cols-3">
            <p className="rounded-control border border-border p-3 select-all">select-all: one click selects everything</p>
            <p className="rounded-control border border-border p-3 select-none">select-none: this text cannot be selected</p>
            <p className="cursor-not-allowed rounded-control border border-border p-3">cursor-not-allowed</p>
            <button type="button" className="rounded-control border border-border p-3 text-start hover:border-primary">Hover me</button>
            <button type="button" className="rounded-control border border-border p-3 text-start focus-visible:border-primary focus-visible:bg-primary-soft focus-visible:text-primary-soft-fg">Tab to me</button>
            <button type="button" className="rounded-control border border-border p-3 text-start active:bg-surface-muted">Press me</button>
          </div>
        ),
        code: `<p className="select-all">…</p>
<p className="select-none">…</p>
<button className="hover:border-primary focus-visible:bg-primary-soft active:bg-surface-muted">…</button>`,
      },
    ],
    a11y: ['Links go somewhere, buttons do something.', 'Never remove the focus outline without another visible focus style.'],
  },
  {
    slug: 'nav',
    name: 'Navs',
    category: 'Navigation',
    icon: 'menu',
    description: 'Lists of links for a section: underlined or vertical. Use tabs when the content switches on the same page.',
    importCode: '// No import. A <nav> with a list, styled with Tailwind classes.',
    keywords: ['menu', 'tabs', 'vertical nav', 'pills'],
    examples: [
      {
        title: 'Underlined and vertical',
        render: () => <NavDemo />,
        code: `<nav aria-label="Section">
  <ul className="flex gap-6 border-b border-border">
    <li><NavLink to="/overview" className={({ isActive }) => cn('-mb-px border-b-2 py-2', isActive ? 'border-primary text-link' : 'border-transparent text-fg-muted')}>Overview</NavLink></li>
  </ul>
</nav>`,
      },
    ],
    a11y: ['Name every nav with aria-label and mark the current page with aria-current.'],
  },
  {
    slug: 'navbar',
    name: 'Navbar',
    category: 'Navigation',
    icon: 'layout-top',
    description: 'Website navigation bar with a brand, links, submenus and actions. It folds into a menu when its container is narrow.',
    importCode: "import { SiteNavbar } from '@/components/navigation/SiteNavbar';",
    keywords: ['header', 'menu', 'site navigation', 'hamburger'],
    examples: [
      {
        title: 'Three backgrounds',
        render: () => <div className="w-full space-y-4"><NavbarDemo tone="surface" /><NavbarDemo tone="muted" /><NavbarDemo tone="primary" /></div>,
        code: `<SiteNavbar
  brand={<strong>Your Company</strong>}
  active={active}
  onSelect={setActive}
  links={[
    { id: 'home', label: 'Home' },
    { id: 'products', label: 'Products', children: [{ id: 'new', label: 'New in' }, { id: 'sale', label: 'Sale' }] },
  ]}
  tone="primary"
/>`,
      },
      {
        title: 'In a narrow container',
        description: 'The bar reacts to its own width, not to the screen.',
        render: () => <div className="w-80 max-w-full"><NavbarDemo tone="surface" /></div>,
        code: `<div className="w-80"><SiteNavbar … /></div>`,
      },
    ],
    props: [
      { name: 'brand', type: 'ReactNode', description: 'Logo or name.' },
      { name: 'links', type: '{ id, label, href?, children? }[]', description: 'Links. Without href they call onSelect.' },
      { name: 'active / onSelect', type: 'string / (id) => void', description: 'Current link.' },
      { name: 'actions', type: 'ReactNode', description: 'Buttons at the end.' },
      { name: 'tone', type: "'surface' | 'primary' | 'muted'", default: "'surface'", description: 'Background.' },
      { name: 'align', type: "'start' | 'center' | 'end'", default: "'start'", description: 'Position of the links.' },
      { name: 'sticky', type: 'boolean', description: 'Stay at the top while scrolling.' },
    ],
    a11y: ['The menu button has aria-expanded, and Escape closes the menu.'],
  },
  {
    slug: 'collapse',
    name: 'Collapse',
    category: 'Navigation',
    icon: 'chevrons-up-down',
    description: 'Show and hide one block with a height animation. Use the accordion for a group of blocks.',
    importCode: "import { Collapse } from '@/components/navigation/Accordion';",
    keywords: ['toggle', 'show', 'hide', 'expand'],
    examples: [
      {
        title: 'Toggle',
        render: () => <CollapseDemo />,
        code: `<Button aria-expanded={open} aria-controls="details" onClick={() => setOpen(!open)}>Delivery details</Button>
<Collapse open={open} id="details">…</Collapse>`,
      },
    ],
    props: [
      { name: 'open', type: 'boolean', description: 'Shown or hidden.' },
      { name: 'id', type: 'string', description: 'Target of aria-controls on your button.' },
    ],
    a11y: ['Closed content is inert, so it cannot be reached with Tab.'],
  },
  {
    slug: 'ribbon',
    name: 'Ribbon',
    category: 'Data display',
    icon: 'flag',
    description: 'Labels on the edge of a card: corner, tag, bookmark and fold.',
    importCode: "import { Ribbon } from '@/components/cards/Ribbon';",
    keywords: ['badge', 'label', 'corner', 'sale', 'new'],
    examples: [
      {
        title: 'Styles',
        render: () => (
          <div className="grid w-full gap-6 sm:grid-cols-2">
            {(['corner', 'tag', 'bookmark', 'fold'] as const).map((v, i) => (
              <div key={v} className={cn('relative rounded-card border border-border bg-surface px-5 pt-14 pb-5', v === 'corner' && 'overflow-hidden')}>
                <Ribbon variant={v} tone={(['danger', 'primary', 'success', 'warning'] as const)[i]} side={i % 2 ? 'start' : 'end'}>{['Sale', 'New', 'Top', 'Limited'][i]}</Ribbon>
                <p className="font-medium text-fg">{v}</p>
                <p className="text-sm text-fg-muted">Sample card content.</p>
              </div>
            ))}
          </div>
        ),
        code: `<div className="relative overflow-hidden rounded-card border border-border p-5">
  <Ribbon variant="corner" tone="danger">Sale</Ribbon>
  …
</div>`,
      },
    ],
    props: [
      { name: 'variant', type: "'corner' | 'tag' | 'bookmark' | 'fold'", default: "'corner'", description: 'Shape.' },
      { name: 'side', type: "'start' | 'end'", default: "'end'", description: 'Edge of the card. Mirrors in right-to-left pages.' },
      { name: 'tone', type: 'Tone', default: "'primary'", description: 'Colour.' },
    ],
    a11y: ['The text is read with the card, so keep it meaningful without the colour.'],
  },
  {
    slug: 'reviews',
    name: 'Reviews and rating inputs',
    category: 'Data display',
    icon: 'thumbs-up',
    description: 'Rating summaries, review cards and alternatives to stars.',
    importCode: "import { RatingChoice, ratingStats, RatingSummary, ReviewCard } from '@/components/data/Reviews';",
    keywords: ['rating', 'testimonial', 'feedback', 'hearts', 'faces', 'nps'],
    examples: [
      { title: 'Rating inputs', render: () => <RatingChoiceDemo />, code: `<RatingChoice label="Faces" variant="faces" value={value} onChange={setValue} />` },
      { title: 'Summary', render: () => <RatingSummary stats={ratingStats(FIVE)} />, code: `<RatingSummary stats={ratingStats(reviews)} />` },
      {
        title: 'Review cards',
        render: () => <div className="grid w-full gap-4 md:grid-cols-3">{(['compact', 'detailed', 'quote'] as const).map((v) => <ReviewCard key={v} variant={v} review={REVIEW} />)}</div>,
        code: `<ReviewCard variant="detailed" review={{ id: '1', author: 'Meera Iyer', rating: 4, title: '…', body: '…', date: '2026-11-20' }} />`,
      },
    ],
    a11y: ['Rating inputs are radio groups: use the arrow keys to choose.'],
  },
];
