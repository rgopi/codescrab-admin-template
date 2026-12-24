import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SwipeViewer } from '@/plugins/carousel/SwipeViewer';
import { MessageText } from '@/plugins/chat/MessageText';
import { SAMPLE_FLOW } from '@/plugins/flow/flow';
import { FlowBuilder } from '@/plugins/flow/FlowBuilder';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { SeatMap } from '@/plugins/seats/SeatMap';
import { createPlan, paintRow, priceOfSeats, toggleSeat } from '@/plugins/seats/seats';
import { Uploader, UploadModal } from '@/plugins/upload/Uploader';
import type { ComponentDoc } from '../types';

const link = 'font-medium text-link hover:underline';
const PLAN = paintRow(createPlan('demo', 'Small hall', 4, 9, [4]), 3, 'premium');
function SeatDemo() {
  const [seats, setSeats] = useState<string[]>([]);
  return <div className="w-full"><SeatMap plan={PLAN} label="Seats" selected={seats} taken={['B2', 'B3']} onToggle={(id) => setSeats(toggleSeat(seats, id, 4))} format={(p) => `₹${p}`} /><p role="status" className="mt-4 text-center text-sm text-fg-muted">{seats.length ? `${seats.join(', ')} for ₹${priceOfSeats(PLAN, seats)}` : 'Choose up to four seats.'} <Link to="/cinema/halls" className={link}>Open the hall builder</Link></p></div>;
}
function UploadDemo() {
  const [open, setOpen] = useState(false);
  return <><Button icon="upload" onClick={() => setOpen(true)}>Upload files</Button><UploadModal open={open} onClose={() => setOpen(false)} backdrop={false} /></>;
}
function FlowDemo() {
  const [flow, setFlow] = useState(SAMPLE_FLOW);
  return <div className="w-full"><FlowBuilder value={flow} onChange={setFlow} height={380} /></div>;
}
const TEXT = 'Three steps:\n\n1. **Plan** the week\n2. Write it down\n3. Run `npm test`\n\n```ts\nconst done = true;\n```';

export const advancedPluginDocs: ComponentDoc[] = [
  {
    slug: 'flow-builder', name: 'Flow builder', category: 'Builders and tools', icon: 'git-fork',
    description: 'Draw a decision flow with and, or, not and nested rules, an otherwise path, checks, a test run and JSON.',
    importCode: "import { FlowBuilder } from '@/plugins/flow/FlowBuilder';\nimport { parseFlow, runFlow, validateFlow } from '@/plugins/flow/flow';", keywords: ['decision', 'flowchart', 'logic', 'diagram', 'node editor'], source: 'src/plugins/flow/FlowBuilder.tsx',
    examples: [{ title: 'Usage', description: 'Drag from a dot to connect two steps.', render: () => <FlowDemo />, noHtml: true, code: `const [flow, setFlow] = useState(() => parseFlow(json));\n\n<FlowBuilder value={flow} onChange={setFlow} height={560} />\n\nvalidateFlow(flow);            // [{ message, node }]\nrunFlow(flow, { amount: 900 }); // the path for these values` }],
    props: [
      { name: 'value / onChange', type: 'Flow / (flow) => void', description: 'Fields, nodes and edges as plain JSON.' },
      { name: 'height', type: 'number', description: 'Height of the drawing area.' },
      { name: 'minimap', type: 'boolean', description: 'Small overview in the corner.' },
      { name: 'actions', type: 'ReactNode', description: 'More buttons for the toolbar.' },
    ],
    a11y: ['Steps can be selected, moved and deleted with the keyboard, and connected from the side panel.', 'Problems are listed as text.'],
  },
  {
    slug: 'seat-map', name: 'Seat map', category: 'Builders and tools', icon: 'layout-columns',
    description: 'Seat plans for halls and buses. One data model for drawing a plan and for booking.',
    importCode: "import { SeatMap } from '@/plugins/seats/SeatMap';\nimport { createPlan, parsePlan, validatePlan, planTotals } from '@/plugins/seats/seats';", keywords: ['cinema', 'bus', 'theatre', 'booking', 'ticket'], source: 'src/plugins/seats/SeatMap.tsx',
    examples: [{ title: 'Choose seats', render: () => <SeatDemo />, noHtml: true, code: `const plan = createPlan('h1', 'Small hall', 4, 9, [4]); // aisle in the fifth place\n\n<SeatMap plan={plan} label="Seats" selected={seats} taken={taken}\n  onToggle={(id) => setSeats(toggleSeat(seats, id, 4))} format={(p) => \`₹\${p}\`} />` }],
    props: [
      { name: 'plan', type: 'SeatPlan', description: 'Seat types with prices, and rows of seats. null is an aisle.' },
      { name: 'mode', type: "'book' | 'edit'", default: "'book'", description: 'Choose seats, or draw the plan with onPaint.' },
      { name: 'selected / taken / marked', type: 'string[]', description: 'Seat numbers.' },
      { name: 'onToggle', type: '(id) => void', description: 'A seat was pressed.' },
      { name: 'onPaintStart / onPaint', type: '() => void / (row, column) => void', description: 'Edit mode: once for each stroke, and for each place.' },
      { name: 'format / legend', type: '(price) => string / boolean', description: 'How prices look, and the explanation below.' },
    ],
    a11y: ['Arrow keys move between seats, and Space chooses.', 'Each seat says its number, type, price and whether it is taken.', 'Taken seats have a cross, not only another colour.'],
  },
  {
    slug: 'swipe-viewer', name: 'Swipe viewer', category: 'Media', icon: 'image',
    description: 'One image at a time with swiping, thumbnails, position and a full-screen view.',
    importCode: "import { SwipeViewer } from '@/plugins/carousel/SwipeViewer';", keywords: ['gallery', 'swiper', 'lightbox', 'photos'], source: 'src/plugins/carousel/SwipeViewer.tsx',
    examples: [{ title: 'Usage', render: () => <div className="w-full max-w-xl"><SwipeViewer items={SAMPLE_IMAGES.slice(0, 5)} label="Sample pictures" /></div>, noHtml: true, code: '<SwipeViewer items={photos} label="Photos of the flat" ratio="16 / 9" />' }],
    props: [
      { name: 'items', type: 'MediaItem[]', description: 'id, src, alt, title and caption.' },
      { name: 'fit / ratio', type: "'cover' | 'contain' / string", default: "'cover' / '16 / 9'", description: 'How images fill the frame.' },
      { name: 'thumbnails / captions / lightbox', type: 'boolean', default: 'true', description: 'Parts to show.' },
      { name: 'autoplay / loop', type: 'number / boolean', description: 'Seconds for each image, and starting again.' },
    ],
    a11y: ['Arrow keys move between images.', 'Autoplay has a pause button and stays off with reduced motion.'],
  },
  {
    slug: 'uploader', name: 'Uploader', category: 'Inputs', icon: 'upload',
    description: 'Drag and drop, a queue, progress for each file and in total, cancel and retry. Also as a dialog.',
    importCode: "import { Uploader, UploadModal } from '@/plugins/upload/Uploader';\nimport { xhrTransport } from '@/plugins/upload/uploads';", keywords: ['upload', 'progress', 'file', 'dropzone', 'modal'], source: 'src/plugins/upload/Uploader.tsx',
    examples: [
      { title: 'On a page', description: 'The demo only pretends to send files. A file with "fail" in its name fails once.', render: () => <div className="w-full max-w-xl"><Uploader accept={['image/*', '.pdf']} maxFiles={5} /></div>, noHtml: true, code: `<Uploader transport={xhrTransport('/api/files')} accept={['image/*', '.pdf']} maxFiles={5} />` },
      { title: 'In a dialog without a backdrop', description: 'With backdrop={false} the page behind stays visible and a click outside does not close the dialog.', render: () => <UploadDemo />, noHtml: true, code: '<UploadModal open={open} onClose={close} backdrop={false} transport={xhrTransport(\'/api/files\')} />' },
    ],
    props: [
      { name: 'transport', type: '(file, { signal, onProgress }) => Promise<void>', description: 'Sends one file. The default is a simulation.' },
      { name: 'accept / maxSize / maxFiles', type: 'string[] / number / number', default: 'any / 10 MB / 10', description: 'Rules. Refused files are listed with the reason.' },
      { name: 'parallel / autoStart', type: 'number / boolean', default: '2 / false', description: 'Files at the same time, and starting at once.' },
      { name: 'backdrop', type: "'blur' | 'dim' | 'transparent' | false", description: 'UploadModal only.' },
    ],
    a11y: ['Files can be chosen with a button.', 'Progress and results are text as well as bars.'],
  },
  {
    slug: 'message-text', name: 'Message text', category: 'Notifications and dialogs', icon: 'chat',
    description: 'Shows chat messages with lists, bold text and code. Text is never used as HTML.',
    importCode: "import { MessageText } from '@/plugins/chat/MessageText';", keywords: ['markdown', 'ai', 'chat', 'assistant'], source: 'src/plugins/chat/MessageText.tsx',
    examples: [{ title: 'Usage', render: () => <div className="w-full max-w-xl"><MessageText text={TEXT} /></div>, noHtml: true, code: '<MessageText text={message.text} />' }],
    props: [{ name: 'text', type: 'string', description: 'Paragraphs, lists, headings, **bold**, `code` and code blocks. Everything else is shown as written.' }],
  },
];
