import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Kbd } from '@/components/data/Display';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Icon } from '@/icons/Icon';
import { GalleryLightbox } from '@/plugins/gallery/GalleryLightbox';
import { GALLERY_IMAGES, type GalleryImage } from '@/plugins/gallery/galleryImages';
import { ImageGallery } from '@/plugins/gallery/ImageGallery';
import type { GalleryAspect, GalleryCaptions, GalleryColumns, GallerySpacing } from '@/plugins/gallery/types';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';

const COLUMN_OPTIONS = (['2', '3', '4', '5'] as const).map((v) => ({ value: v, label: `${v} columns` }));

function Options({ children }: { children: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-card border border-border bg-surface-muted/50 p-3">{children}</div>;
}

/* ------------------------------------------------------------------ Grid */

function GridDemo() {
  const [columns, setColumns] = useState<'2' | '3' | '4' | '5'>('4');
  const [aspect, setAspect] = useState<GalleryAspect>('4/3');
  const [captions, setCaptions] = useState(true);
  const [filters, setFilters] = useState(true);
  const [empty, setEmpty] = useState(false);
  const [loading, setLoading] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const reload = () => {
    setLoading(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setLoading(false), 1500);
  };

  return (
    <Card title="Grid gallery" subtitle="Equal tiles in 2 to 5 columns, with category filters, captions and a lightbox on click.">
      <Options>
        <SegmentedControl label="Columns" options={COLUMN_OPTIONS} value={columns} onChange={setColumns} />
        <SegmentedControl
          label="Tile shape"
          options={[
            { value: '4/3', label: '4:3' },
            { value: 'square', label: '1:1' },
            { value: '16/9', label: '16:9' },
            { value: '3/4', label: '3:4' },
          ]}
          value={aspect}
          onChange={setAspect}
        />
        <Switch checked={filters} onChange={setFilters} label="Filters" />
        <Switch checked={captions} onChange={setCaptions} label="Captions" />
        <Switch checked={empty} onChange={setEmpty} label="Empty gallery" />
        <Button size="sm" variant="outline" tone="light" icon="refresh" onClick={reload} loading={loading} loadingText="Loading">
          Show loading
        </Button>
      </Options>
      <ImageGallery
        images={empty ? [] : GALLERY_IMAGES}
        layout="grid"
        columns={Number(columns) as GalleryColumns}
        aspect={aspect}
        showFilters={filters}
        showCaptions={captions}
        loading={loading}
        enableLightbox
      />
    </Card>
  );
}

/* ------------------------------------------------------------------ Selection and upload */

function readSize(url: string) {
  return new Promise<{ width: number; height: number }>((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1, height: img.naturalHeight || 1 });
    img.onerror = () => resolve({ width: 4, height: 3 });
    img.src = url;
  });
}

function SelectionDemo() {
  const [images, setImages] = useState<GalleryImage[]>(() => GALLERY_IMAGES.slice(0, 8));
  const urls = useRef<string[]>([]);
  const toast = useToast();
  const dialogs = useDialogs();
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const upload = async (files: File[]) => {
    const added = await Promise.all(
      files.map(async (f, i) => {
        const url = URL.createObjectURL(f);
        urls.current.push(url);
        const size = await readSize(url);
        const name = f.name.replace(/\.[^.]+$/, '');
        return { id: `upload-${Date.now()}-${i}`, src: url, alt: name, title: name, description: `Uploaded from your device (${Math.max(1, Math.round(f.size / 1024))} KB).`, category: 'Uploads', ...size };
      }),
    );
    setImages((list) => [...added, ...list]);
    toast.success(`${added.length} ${added.length === 1 ? 'picture' : 'pictures'} added`, 'Demo only: pictures stay in this browser tab.');
  };

  return (
    <Card title="Selection and upload" subtitle="Select pictures to act on them, or upload your own. Uploads stay in this browser tab.">
      <ImageGallery
        images={images}
        columns={4}
        aspect="square"
        showFilters
        selectable
        onUpload={upload}
        selectionActions={(ids, clear) => (
          <Button
            size="sm"
            tone="danger"
            variant="soft"
            icon="trash"
            onClick={async () => {
              const n = ids.length;
              if (!(await dialogs.confirm({ title: `Delete ${n} ${n === 1 ? 'picture' : 'pictures'}?`, message: 'They are removed from this demo until you reload the page.', confirmLabel: 'Delete', tone: 'danger' }))) return;
              setImages((list) => list.filter((i) => !ids.includes(i.id)));
              clear();
              toast.info(`${n} ${n === 1 ? 'picture' : 'pictures'} deleted`);
            }}
          >
            Delete
          </Button>
        )}
      />
      {images.length < GALLERY_IMAGES.slice(0, 8).length && (
        <Button className="mt-4" size="sm" variant="link" onClick={() => setImages(GALLERY_IMAGES.slice(0, 8))}>
          Restore demo pictures
        </Button>
      )}
    </Card>
  );
}

/* ------------------------------------------------------------------ Masonry */

function MasonryDemo() {
  const [columns, setColumns] = useState<'2' | '3' | '4' | '5'>('4');
  const [captions, setCaptions] = useState<GalleryCaptions>('below');
  const [spacing, setSpacing] = useState<GallerySpacing>('md');
  return (
    <Card title="Masonry gallery" subtitle="Pictures keep their own shape and fill the shortest column first, so there are no awkward gaps and nothing jumps while loading.">
      <Options>
        <SegmentedControl label="Columns" options={COLUMN_OPTIONS} value={columns} onChange={setColumns} />
        <SegmentedControl
          label="Captions"
          options={[
            { value: 'below', label: 'Below' },
            { value: 'overlay', label: 'Overlay' },
            { value: 'none', label: 'None' },
          ]}
          value={captions}
          onChange={setCaptions}
        />
        <SegmentedControl
          label="Spacing"
          options={[
            { value: 'sm', label: 'Tight' },
            { value: 'md', label: 'Normal' },
            { value: 'lg', label: 'Loose' },
          ]}
          value={spacing}
          onChange={setSpacing}
        />
      </Options>
      <ImageGallery
        images={GALLERY_IMAGES}
        layout="masonry"
        columns={Number(columns) as GalleryColumns}
        spacing={spacing}
        showCaptions={captions === 'none' ? false : captions}
        showFilters
        radius="lg"
      />
    </Card>
  );
}

/* ------------------------------------------------------------------ Lightbox */

const SHORTCUTS: [string, string][] = [
  ['← →', 'Previous and next picture'],
  ['Esc', 'Close the lightbox'],
  ['+ −', 'Zoom in and out (0 resets)'],
  ['I', 'Show or hide details'],
  ['F', 'Full screen'],
  ['R', 'Rotate'],
];

function LightboxDemo() {
  const [current, setCurrent] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const items = GALLERY_IMAGES;
  const item = items[current]!;
  const go = (d: number) => setCurrent((c) => (c + d + items.length) % items.length);
  const nav = 'absolute top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white transition hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_18rem]">
      <Card
        title="Lightbox gallery"
        subtitle="A featured picture with thumbnails. Open it to view full screen with zoom, swipe, details and keyboard navigation."
        actions={
          <Button size="sm" icon="maximize" onClick={() => setOpen(current)}>
            Open lightbox
          </Button>
        }
      >
        <div className="relative overflow-hidden rounded-card bg-surface-muted">
          <button type="button" onClick={() => setOpen(current)} aria-label={`Open ${item.title} in the lightbox`} className="group block aspect-[16/10] w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            <img key={item.id} src={item.src} alt={item.alt} className="size-full animate-fade-in object-contain" />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pt-10 pb-3 text-start text-white">
              <span className="block font-semibold">{item.title}</span>
              <span className="block text-sm text-white/80">{item.description}</span>
            </span>
          </button>
          <button type="button" aria-label="Previous picture" onClick={() => go(-1)} className={cn(nav, 'start-3')}>
            <Icon name="chevron-left" size={22} className="rtl:rotate-180" />
          </button>
          <button type="button" aria-label="Next picture" onClick={() => go(1)} className={cn(nav, 'end-3')}>
            <Icon name="chevron-right" size={22} className="rtl:rotate-180" />
          </button>
          <span className="absolute end-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white tabular-nums" aria-live="polite">
            {current + 1} / {items.length}
          </span>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Thumbnails">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Show ${it.title}`}
              aria-current={i === current ? 'true' : undefined}
              className={cn(
                'h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                i === current ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100',
              )}
            >
              <img src={it.thumb ?? it.src} alt="" loading="lazy" className="size-full object-cover" />
            </button>
          ))}
        </div>
      </Card>
      <Card title="Keyboard and touch">
        <ul className="space-y-2.5 text-sm">
          {SHORTCUTS.map(([k, d]) => (
            <li key={k} className="flex items-center justify-between gap-3">
              <span className="text-fg-muted">{d}</span>
              <Kbd>{k}</Kbd>
            </li>
          ))}
          <li className="flex items-center justify-between gap-3">
            <span className="text-fg-muted">Next or previous on phones</span>
            <span className="text-fg">Swipe</span>
          </li>
          <li className="flex items-center justify-between gap-3">
            <span className="text-fg-muted">Zoom</span>
            <span className="text-fg">Wheel or double-click</span>
          </li>
        </ul>
      </Card>
      <GalleryLightbox items={items} index={open} onIndexChange={(i) => {
          setOpen(i);
          if (i !== null) setCurrent(i);
        }} />
    </div>
  );
}

/* ------------------------------------------------------------------ Page */

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        title="Image gallery"
        description="Grid, masonry and lightbox galleries built from one reusable ImageGallery component, with filters, selection, upload, lazy loading and keyboard support."
        actions={
          <Link to="/ui/plugins/gallery" className={buttonClass({ variant: 'outline', tone: 'light', size: 'sm' })}>
            <Icon name="code" size={16} /> Usage and props
          </Link>
        }
      />
      <Tabs
        variant="line"
        tabs={[
          {
            id: 'grid',
            label: 'Grid gallery',
            icon: 'grid',
            content: (
              <div className="space-y-6">
                <GridDemo />
                <SelectionDemo />
              </div>
            ),
          },
          { id: 'masonry', label: 'Masonry gallery', icon: 'layout-columns', content: <MasonryDemo /> },
          { id: 'lightbox', label: 'Lightbox gallery', icon: 'maximize', content: <LightboxDemo /> },
        ]}
        panelClassName="pt-5"
      />
    </>
  );
}
