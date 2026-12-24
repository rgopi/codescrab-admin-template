import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Carousel } from '@/plugins/carousel/Carousel';
import { moveItem, useDnd } from '@/plugins/dragdrop/useDnd';
import { MediaPlayer } from '@/plugins/media/MediaPlayer';
import { tuneUrl } from '@/plugins/media/sampleAudio';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { Tour } from '@/plugins/tour/Tour';
import type { ComponentDoc } from '../types';

const wide = SAMPLE_IMAGES.filter((i) => i.width > i.height).slice(0, 4);
const slides = wide.map((i) => <img key={i.id} src={i.src} alt={i.alt} className="h-56 w-full rounded-card object-cover sm:h-72" />);
const small = SAMPLE_IMAGES.map((i) => (
  <figure key={i.id} className="overflow-hidden rounded-card border border-border bg-surface">
    <img src={i.src} alt="" loading="lazy" className="h-32 w-full object-cover" />
    <figcaption className="truncate p-3 text-sm text-fg">{i.alt}</figcaption>
  </figure>
));

function TourDemo() {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState('');
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} className="w-full max-w-lg space-y-4">
      <div className="flex flex-wrap gap-3">
        <span id="tour-search" className="rounded-control border border-border px-4 py-2 text-sm text-fg">Search</span>
        <span id="tour-filter" className="rounded-control border border-border px-4 py-2 text-sm text-fg">Filters</span>
        <span id="tour-export" className="rounded-control border border-border px-4 py-2 text-sm text-fg">Export</span>
      </div>
      <Button icon="compass" onClick={() => setOpen(true)}>Start the tour</Button>
      <p role="status" className="text-sm text-fg-muted">{result}</p>
      <Tour
        open={open}
        onClose={(finished) => { setOpen(false); setResult(finished ? 'Tour finished.' : 'Tour skipped.'); }}
        steps={[
          { title: 'Welcome', content: 'Three stops, less than a minute.' },
          { target: '#tour-search', title: 'Search', content: 'Find an order by number or name.' },
          { target: '#tour-filter', title: 'Filters', content: 'Show only what you need today.' },
          { target: '#tour-export', title: 'Export', content: 'Take the list with you as CSV.' },
        ]}
      />
    </div>
  );
}

function DraggableCards() {
  const [cols, setCols] = useState({ cards: [{ id: 'sales', title: 'Sales', text: '₹4,82,300 this month' }, { id: 'orders', title: 'Orders', text: '1,842 this month' }, { id: 'visits', title: 'Visits', text: '28,410 this month' }, { id: 'tickets', title: 'Tickets', text: '37 open' }] } as Record<string, { id: string; title: string; text: string }[]>);
  const cards = cols.cards!;
  const dnd = useDnd({
    onMove: (from, to) => setCols((c) => moveItem(c, from, to)),
    sizes: { cards: cards.length },
    itemLabel: (id) => cards.find((c) => c.id === id)?.title ?? id,
    containerLabel: () => 'Cards',
    orientation: () => 'horizontal',
  });
  return (
    <div className="w-full">
      <dnd.Announcer />
      <div {...dnd.container('cards')} role="list" className="flex w-full snap-x gap-4 overflow-x-auto p-1 pb-3">
        {dnd.arrange(cols, (c) => c.id).cards!.map((c) => (
          <div key={c.id} {...dnd.item(c.id, { container: 'cards', index: cards.indexOf(c) })} className="w-52 shrink-0 cursor-grab rounded-card focus-visible:outline-2 focus-visible:outline-ring">
            <Card title={c.title}><p className="text-sm text-fg-muted">{c.text}</p></Card>
          </div>
        ))}
      </div>
    </div>
  );
}

export const showcasePluginDocs: ComponentDoc[] = [
  {
    slug: 'carousel',
    name: 'Carousel',
    category: 'Media',
    icon: 'images',
    description: 'One or several slides per view with swipe, arrows, dots, looping and autoplay. No library is needed.',
    importCode: "import { Carousel } from '@/plugins/carousel/Carousel';",
    keywords: ['slider', 'slick', 'slideshow', 'swiper', 'multi slide'],
    source: 'src/plugins/carousel/Carousel.tsx',
    examples: [
      { title: 'One slide with autoplay', description: 'Autoplay stops on hover, on focus and with the pause button.', render: () => <Carousel label="Sample pictures" slides={slides} autoplay={4000} loop />, code: `<Carousel label="Sample pictures" slides={slides} autoplay={4000} loop />` },
      { title: 'Several slides per view', description: 'One on phones, two on tablets and three on wide screens, in the style of a slick carousel.', render: () => <Carousel label="Pictures, several per view" slides={small} perView={{ base: 1, md: 2, lg: 3 }} arrows="outside" />, code: `<Carousel label="Pictures" slides={cards} perView={{ base: 1, md: 2, lg: 3 }} arrows="outside" />` },
    ],
    props: [
      { name: 'slides', type: 'ReactNode[]', description: 'Any content.' },
      { name: 'label', type: 'string', description: 'Accessible name.' },
      { name: 'perView', type: 'number | { base, md, lg }', default: '1', description: 'Slides visible at once.' },
      { name: 'gap', type: 'number', description: 'Space between slides in pixels.' },
      { name: 'autoplay', type: 'number', description: 'Milliseconds per slide. Off by default.' },
      { name: 'loop', type: 'boolean', description: 'Go from the last slide to the first.' },
      { name: 'arrows / dots', type: "boolean | 'outside' / boolean", default: 'true', description: 'Controls.' },
      { name: 'index / onChange', type: 'number / (index) => void', description: 'Control the slide yourself, or follow it.' },
      { name: 'counter / empty', type: 'boolean / ReactNode', description: 'Shows the position, and what to show without slides.' },
    ],
    a11y: ['Arrow keys move between slides.', 'Autoplay does not start when the visitor prefers reduced motion.'],
  },
  {
    slug: 'media-player',
    name: 'Media player',
    category: 'Media',
    icon: 'play',
    description: 'Audio and video with the same controls: seek, volume, speed, captions, full screen and picture in picture.',
    importCode: "import { MediaPlayer } from '@/plugins/media/MediaPlayer';",
    keywords: ['video', 'audio', 'music', 'sound', 'player'],
    source: 'src/plugins/media/MediaPlayer.tsx',
    examples: [
      { title: 'Video', description: 'An 8-second silent sample clip made for this template.', render: () => <div className="w-full max-w-xl"><MediaPlayer kind="video" title="Sample clip" src="/assets/media/sample-clip.webm" /></div>, code: `<MediaPlayer kind="video" title="Sample clip" src="/assets/media/sample-clip.webm" />` },
      { title: 'Audio', description: 'A short tune generated in the browser.', render: () => <div className="w-full max-w-xl"><MediaPlayer kind="audio" title="Morning" subtitle="Generated sample tune" src={tuneUrl('morning')} /></div>, code: `<MediaPlayer kind="audio" title="Morning" subtitle="Generated sample tune" src={url} />` },
    ],
    props: [
      { name: 'kind', type: "'video' | 'audio'", description: 'Type of media.' },
      { name: 'src / title / subtitle', type: 'string', description: 'File and text.' },
      { name: 'poster / captions', type: 'string', description: 'Picture before playback, and a WebVTT file.' },
      { name: 'loop / autoPlay', type: 'boolean', description: 'Playback options.' },
      { name: 'onPrevious / onNext / onEnded', type: '() => void', description: 'For playlists.' },
    ],
    a11y: ['Add captions to video that has speech.', 'Space plays and pauses, and the arrow keys seek.'],
  },
  {
    slug: 'tour',
    name: 'Guided tour',
    category: 'Notifications and dialogs',
    icon: 'compass',
    description: 'Highlights parts of a page one after another, with next, back and skip.',
    importCode: "import { Tour } from '@/plugins/tour/Tour';",
    keywords: ['onboarding', 'walkthrough', 'intro', 'coach marks'],
    source: 'src/plugins/tour/Tour.tsx',
    examples: [
      {
        title: 'Four steps',
        render: () => <TourDemo />,
        noHtml: true,
        code: `<Tour
  open={open}
  onClose={(finished) => setOpen(false)}
  steps={[
    { title: 'Welcome', content: 'Three stops, less than a minute.' },
    { target: '#search', title: 'Search', content: 'Find an order by number or name.' },
  ]}
/>`,
      },
    ],
    props: [
      { name: 'steps', type: '{ target?, title, content, placement? }[]', description: 'Without a target the step is centred.' },
      { name: 'open / onClose', type: 'boolean / (finished) => void', description: 'onClose gets false when the tour is skipped.' },
      { name: 'padding', type: 'number', description: 'Space around the highlighted element.' },
    ],
    a11y: ['Focus stays in the step. Arrow keys move and Escape ends the tour.'],
  },
  {
    slug: 'draggable-cards',
    name: 'Draggable cards',
    category: 'Boards and trees',
    icon: 'layers',
    description: 'Cards that can be put in another order by mouse, touch or keyboard, with the same hook as sortable lists.',
    importCode: "import { moveItem, useDnd } from '@/plugins/dragdrop/useDnd';",
    keywords: ['sortable', 'reorder', 'drag and drop', 'dashboard'],
    source: 'src/plugins/dragdrop/useDnd.tsx',
    examples: [
      {
        title: 'Reorder a row of cards',
        description: 'Drag a card, or focus it, press Space, move with the arrow keys and press Space again.',
        render: () => <DraggableCards />,
        code: `const dnd = useDnd({
  onMove: (from, to) => setCols((c) => moveItem(c, from, to)),
  sizes: { cards: cols.cards.length },
  orientation: () => 'horizontal',
});

<dnd.Announcer />
<div {...dnd.container('cards')} role="list" className="flex gap-4 overflow-x-auto">
  {dnd.arrange(cols, (c) => c.id).cards.map((c) => (
    <div key={c.id} {...dnd.item(c.id, { container: 'cards', index: cols.cards.indexOf(c) })}><Card title={c.title} /></div>
  ))}
</div>`,
      },
    ],
  },
  {
    slug: 'chat-widget',
    name: 'Chat widget',
    category: 'Notifications and dialogs',
    icon: 'chat',
    description: 'A floating chat window with a launcher, unread badge, typing indicator and suggestions. You supply the answers.',
    importCode: "import { ChatWidget } from '@/plugins/chat/ChatWidget';",
    keywords: ['support', 'bot', 'assistant', 'popup', 'messenger'],
    source: 'src/plugins/chat/ChatWidget.tsx',
    examples: [
      {
        title: 'Usage',
        description: 'The launcher is fixed to the corner of the screen, so the live version has its own page.',
        render: () => <Link to="/apps/chat-widget" className="font-medium text-link hover:underline">Open the chat widget page</Link>,
        noHtml: true,
        code: `<ChatWidget
  title="Shop helper"
  tag="Scripted demo"
  welcome="Hello. What do you need?"
  suggestions={['Track an order', 'Opening hours']}
  respond={(text) => 'We are open from 9 am to 6 pm.'}
/>`,
      },
    ],
    props: [
      { name: 'title / subtitle / tag', type: 'string', description: 'Header text. Use tag to say what answers, such as "Scripted demo".' },
      { name: 'welcome / suggestions', type: 'string / string[]', description: 'First message and quick replies.' },
      { name: 'respond', type: '(text) => reply', description: 'Your answer. Connect a service here.' },
      { name: 'state / onStateChange', type: "'closed' | 'open' | 'minimized'", description: 'Control the window yourself.' },
      { name: 'typingDelay / initialUnread / footnote', type: 'number / number / string', description: 'Details.' },
    ],
    a11y: ['New messages are announced, and focus returns to the launcher when the window closes.'],
  },
  {
    slug: 'server-table',
    name: 'Server table',
    category: 'Data',
    icon: 'server',
    description: 'A table whose search, filters, sorting and pages run on your API, with loading, empty and error states.',
    importCode: "import { ServerTable } from '@/plugins/datatable/ServerTable';\nimport { useServerTable } from '@/plugins/datatable/useServerTable';",
    keywords: ['api', 'ajax', 'json', 'pagination', 'remote', 'datatable'],
    source: 'src/plugins/datatable/useServerTable.ts',
    examples: [
      {
        title: 'Usage',
        description: 'The live version works on 200 records and shows each request.',
        render: () => <Link to="/ui/data-tables" className="font-medium text-link hover:underline">Open the API data tables page</Link>,
        noHtml: true,
        code: `const table = useServerTable<Customer>({ url: '/api/customers', pageSize: 25, filters: { status: '' } });

<Input value={table.search} onChange={(e) => table.setSearch(e.target.value)} />
<ServerTable table={table} columns={columns} rowKey={(r) => r.id} caption="Customers" />`,
      },
    ],
    props: [
      { name: 'url', type: 'string', description: 'Endpoint. See docs/data-table-api.md for the contract.' },
      { name: 'fetcher', type: 'typeof fetch', default: 'fetch', description: 'Replace it to add headers or to use mock data.' },
      { name: 'pageSize / sort / direction / filters', type: '…', description: 'First request.' },
      { name: 'debounce', type: 'number', description: 'Delay of the search and of typed filters in milliseconds.' },
      { name: 'exportPageSize', type: 'number', default: '200', description: 'Page size used by fetchAll. Your API must allow it.' },
      { name: 'ServerTable: selected / onSelectedChange / rowLabel', type: 'Map / (map) => void / (row) => string', description: 'Row checkboxes. The choice stays when the page or filters change.' },
    ],
    api: [
      { name: 'setPage, setPageSize, setSort, setSearch, setFilter', type: 'functions', description: 'Change the request. All but setPage return to page 1. setFilter(key, value, true) waits for a pause in typing.' },
      { name: 'fetchAll', type: '(signal?) => Promise<T[]>', description: 'Loads every matching record, page by page. Pass it to ExportMenu.' },
      { name: 'reset / reload', type: '() => void', description: 'Clear everything, or repeat the last request.' },
      { name: 'rows, total, status, error, request, response', type: 'state', description: 'What came back.' },
    ],
  },
];
