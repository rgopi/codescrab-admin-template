import { useEffect, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { GALLERY_IMAGES } from '@/plugins/gallery/galleryImages';
import { ImageGallery } from '@/plugins/gallery/ImageGallery';
import type { GalleryAspect, GalleryColumns, GalleryRadius, GallerySpacing } from '@/plugins/gallery/types';
import { ImageCropper, cropImage, type CropResult } from '@/plugins/media/ImageCropper';
import { ImageViewer } from '@/plugins/media/ImageViewer';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { jsxProps, type ComponentDoc } from '../types';

function CropperDemo({ round }: { round?: boolean }) {
  const src = SAMPLE_IMAGES[round ? 4 : 0]!.src;
  const [result, setResult] = useState<CropResult | null>(null);
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (!result) return;
    let url: string | undefined;
    const t = setTimeout(async () => {
      const blob = await cropImage(src, result, { maxSize: 480 });
      url = URL.createObjectURL(blob);
      setPreview(url);
    }, 150);
    return () => {
      clearTimeout(t);
      if (url) URL.revokeObjectURL(url);
    };
  }, [result, src]);
  return (
    <div className="grid w-full gap-4 lg:grid-cols-[minmax(0,1fr)_14rem]">
      <ImageCropper src={src} round={round} onChange={setResult} height={round ? 280 : 340} />
      <div className="space-y-2">
        <p className="text-sm font-medium text-fg">Output preview</p>
        <div className="grid min-h-32 place-items-center rounded-card border border-border bg-surface-muted p-2">
          {preview && <img src={preview} alt="Cropped result" className={round ? 'size-40 rounded-full object-cover' : 'max-h-48 rounded-md'} />}
        </div>
        {result && (
          <p className="font-mono text-xs text-fg-muted">
            x {result.area.x}, y {result.area.y}
            <br />
            {result.area.width} × {result.area.height}, {result.rotate}°{result.flipX ? ', flip X' : ''}
            {result.flipY ? ', flip Y' : ''}
          </p>
        )}
      </div>
    </div>
  );
}

function ViewerDemo() {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button icon="maximize" onClick={() => setIndex(0)}>
        Open viewer
      </Button>
      <Button variant="outline" onClick={() => setIndex(2)}>
        Open at the 3rd picture
      </Button>
      <ImageViewer items={SAMPLE_IMAGES} index={index} onIndexChange={setIndex} />
    </div>
  );
}

const mediaItemRow = { name: 'items', type: 'MediaItem[]', description: '{ id, src, thumb?, alt, title?, caption?, description?, category?, tags?, width, height }. alt is required for accessibility; width and height reserve space so nothing jumps.' };

export const mediaPluginDocs: ComponentDoc[] = [
  {
    slug: 'image-cropper',
    name: 'Image cropper',
    category: 'Media',
    icon: 'crop',
    description: 'Crop with drag and resize handles, aspect presets, round avatar mask, rotate, flip and keyboard nudging; export with cropImage() to a PNG, JPEG or WebP blob.',
    importCode: "import { ImageCropper, cropImage } from '@/plugins/media/ImageCropper';",
    source: 'src/plugins/media/ImageCropper.tsx',
    keywords: ['crop', 'avatar', 'resize image', 'rotate', 'flip', 'canvas'],
    examples: [
      {
        title: 'Cover image',
        description: 'Pick an aspect, drag the box or its handles. Rotation and flips apply to the output.',
        render: () => <CropperDemo />,
        noHtml: true,
        code: `const [crop, setCrop] = useState<CropResult | null>(null);

<ImageCropper src={file} onChange={setCrop} />

// When saving:
const blob = await cropImage(file, crop!, { type: 'image/webp', quality: 0.9, maxSize: 1600 });
await upload(blob);`,
      },
      {
        title: 'Round avatar',
        render: () => <CropperDemo round />,
        noHtml: true,
        code: `<ImageCropper src={photo} round onChange={setCrop} />`,
      },
    ],
    props: [
      { name: 'src', type: 'string', description: 'Image URL, object URL or data URL. Remote images need CORS headers to export.' },
      { name: 'aspect / aspects', type: 'number / { label, value? }[]', default: 'free / DEFAULT_ASPECTS', description: 'Starting ratio and the choices shown.' },
      { name: 'round', type: 'boolean', default: 'false', description: 'Circular mask; forces 1:1.' },
      { name: 'minSize', type: 'number', default: '32', description: 'Smallest crop in image pixels.' },
      { name: 'onChange', type: '(result: CropResult) => void', description: '{ area: { x, y, width, height }, rotate, flipX, flipY } in source pixels.' },
      { name: 'height', type: 'number', default: '360', description: 'Work area height in px.' },
    ],
    api: [{ name: 'cropImage(src, result, { type?, quality?, maxSize? })', type: 'Promise<Blob>', description: 'Draws the crop with rotation and flips to a canvas and returns a blob.' }],
    a11y: ['The crop box is focusable: arrow keys move it, Alt plus arrows resize it, Shift moves in bigger steps.', 'Its size and position are read out through aria-valuetext.', 'Tool buttons have names; flips use aria-pressed.'],
  },
  {
    slug: 'image-viewer',
    name: 'Image viewer',
    category: 'Media',
    icon: 'image',
    description: 'Full-screen lightbox with zoom (wheel, buttons, double-click, keys), pan, rotate, previous and next, swipe, thumbnails, captions and download.',
    importCode: "import { ImageViewer } from '@/plugins/media/ImageViewer';",
    source: 'src/plugins/media/ImageViewer.tsx',
    keywords: ['lightbox', 'zoom', 'photo viewer', 'slideshow', 'preview'],
    examples: [
      {
        title: 'Lightbox',
        description: 'Keys: arrows to move, + and − to zoom, 0 to reset, R to rotate, I for details, F for full screen, Escape to close.',
        render: () => <ViewerDemo />,
        noHtml: true,
        code: `const [index, setIndex] = useState<number | null>(null);

<Button onClick={() => setIndex(0)}>Open viewer</Button>
<ImageViewer items={photos} index={index} onIndexChange={setIndex} />`,
      },
    ],
    props: [mediaItemRow, { name: 'index / onIndexChange', type: 'number | null', description: 'Open image; null closes.' }, { name: 'thumbnails / loop / download', type: 'boolean', default: 'true', description: 'Strip, wrap-around and download button.' }, { name: 'details', type: 'boolean', default: 'false', description: 'Info button (key I) that opens a panel with category, size, shape, description and tags.' }, { name: 'fullscreen', type: 'boolean', default: 'true', description: 'Browser full screen button (key F).' }],
    a11y: ['A modal dialog with a focus trap; focus returns to the opener on close.', 'Position ("3 / 8") is announced; thumbnails mark the current one with aria-current.', 'Every control has a name and a keyboard shortcut.'],
  },
  {
    slug: 'gallery',
    name: 'Image gallery',
    category: 'Media',
    icon: 'images',
    description: 'Grid or masonry gallery with category filters, captions, lazy loading and skeletons, empty state, selection mode, upload and a lightbox with keyboard, swipe, zoom, details and full screen.',
    importCode: "import { ImageGallery } from '@/plugins/gallery/ImageGallery';",
    source: 'src/plugins/gallery/ImageGallery.tsx',
    keywords: ['photos', 'masonry', 'grid', 'portfolio', 'album', 'lightbox', 'image gallery', 'selection', 'upload'],
    examples: [
      {
        title: 'Grid with filters',
        description: 'The full demo with selection, upload and a lightbox showcase is on the Image gallery page (/ui/gallery).',
        render: () => <ImageGallery images={GALLERY_IMAGES} showFilters columns={4} className="w-full" />,
        noHtml: true,
        code: `<ImageGallery images={photos} layout="grid" columns={4} showFilters showCaptions enableLightbox />`,
      },
      {
        title: 'Masonry',
        render: () => <ImageGallery images={GALLERY_IMAGES.slice(0, 9)} layout="masonry" columns={3} className="w-full" />,
        noHtml: true,
        code: `<ImageGallery images={photos} layout="masonry" columns={3} />`,
      },
      {
        title: 'Selection and upload',
        render: () => <ImageGallery images={GALLERY_IMAGES.slice(0, 6)} columns={3} aspect="square" selectable onUpload={() => undefined} className="w-full" />,
        noHtml: true,
        code: `<ImageGallery
  images={photos}
  selectable
  onSelectionChange={setSelectedIds}
  selectionActions={(ids, clear) => <Button tone="danger" onClick={() => { remove(ids); clear(); }}>Delete</Button>}
  onUpload={(files) => addFiles(files)}
/>`,
      },
      {
        title: 'Loading and empty states',
        render: () => (
          <div className="grid w-full gap-6 md:grid-cols-2">
            <ImageGallery images={[]} loading columns={2} skeletonCount={4} />
            <ImageGallery images={[]} />
          </div>
        ),
        noHtml: true,
        code: `<ImageGallery images={[]} loading skeletonCount={4} />
<ImageGallery images={[]} emptyState={<MyEmptyState />} />`,
      },
    ],
    playground: {
      controls: [
        { name: 'layout', type: 'select', options: ['grid', 'masonry'], default: 'grid' },
        { name: 'columns', type: 'select', options: ['2', '3', '4', '5'], default: '4' },
        { name: 'spacing', type: 'select', options: ['none', 'sm', 'md', 'lg'], default: 'md' },
        { name: 'radius', type: 'select', options: ['none', 'sm', 'md', 'lg', 'full'], default: 'md' },
        { name: 'aspect', type: 'select', options: ['4/3', 'square', '3/2', '16/9', '3/4'], default: '4/3' },
        { name: 'showFilters', type: 'boolean', default: true },
        { name: 'showCaptions', type: 'boolean', default: true },
        { name: 'enableLightbox', type: 'boolean', default: true },
        { name: 'selectable', type: 'boolean', default: false },
        { name: 'loading', type: 'boolean', default: false },
      ],
      render: (v) => (
        <ImageGallery
          images={GALLERY_IMAGES}
          layout={v.layout as 'grid' | 'masonry'}
          columns={Number(v.columns) as GalleryColumns}
          spacing={v.spacing as GallerySpacing}
          radius={v.radius as GalleryRadius}
          aspect={v.aspect as GalleryAspect}
          showFilters={!!v.showFilters}
          showCaptions={!!v.showCaptions}
          enableLightbox={!!v.enableLightbox}
          selectable={!!v.selectable}
          loading={!!v.loading}
          className="w-full"
        />
      ),
      code: (v) => {
        const { columns, ...rest } = v;
        const attrs = jsxProps(rest, { layout: 'grid', spacing: 'md', radius: 'md', aspect: '4/3', showFilters: false, showCaptions: true, enableLightbox: true, selectable: false, loading: false });
        return `<ImageGallery images={photos}${columns !== '4' ? ` columns={${columns}}` : ''}${attrs ? ` ${attrs}` : ''} />`;
      },
    },
    props: [
      { name: 'images', type: 'GalleryImage[]', description: '{ id, src, thumb?, alt, title?, description?, category?, tags?, width, height }. thumb is used in tiles, src in the lightbox.' },
      { name: 'layout', type: "'grid' | 'masonry'", default: "'grid'", description: 'Equal cropped tiles, or each picture in its own shape (shortest column first).' },
      { name: 'columns', type: '1 | 2 | 3 | 4 | 5', default: '4', description: 'Columns on wide screens; fewer on small screens.' },
      { name: 'spacing', type: "'none' | 'sm' | 'md' | 'lg'", default: "'md'", description: 'Gap between pictures.' },
      { name: 'radius', type: "'none' | 'sm' | 'md' | 'lg' | 'full'", default: "'md'", description: "Corner rounding; 'md' follows the theme's card radius." },
      { name: 'aspect', type: "'square' | '4/3' | '3/2' | '16/9' | '3/4'", default: "'4/3'", description: 'Tile shape in the grid layout.' },
      { name: 'showCaptions', type: "boolean | 'overlay' | 'below'", default: 'true', description: 'Title and description; true means overlay in grid, below in masonry.' },
      { name: 'showFilters / defaultCategory', type: 'boolean / string', default: "false / 'All'", description: 'Category chips with counts, built from each picture\'s category.' },
      { name: 'enableLightbox / lightbox', type: 'boolean / object', default: 'true', description: 'Open the lightbox on click; lightbox passes thumbnails, loop, download, details and fullscreen.' },
      { name: 'selectable / onSelectionChange / selectionActions', type: 'boolean / (ids) => void / (ids, clear) => ReactNode', description: 'Select button; clicks then toggle pictures. Actions show while something is selected.' },
      { name: 'onUpload', type: '(files: File[]) => void', description: 'Adds an Upload button for image files.' },
      { name: 'loading / skeletonCount', type: 'boolean / number', default: 'false / columns × 2', description: 'Skeleton tiles while pictures load.' },
      { name: 'emptyState', type: 'ReactNode', description: 'Replaces the default empty state.' },
      { name: 'showToolbar / minColumnWidth', type: 'boolean / number', default: 'auto / 220', description: 'Toolbar visibility; narrowest masonry column.' },
    ],
    api: [
      { name: 'GalleryGrid, GalleryMasonry', type: 'component', description: 'The two layouts on their own (src/plugins/gallery).' },
      { name: 'GalleryLightbox', type: 'component', description: 'ImageViewer with details and full screen on.' },
      { name: 'GalleryFilter, GalleryToolbar, GalleryEmptyState', type: 'component', description: 'Building blocks for custom gallery layouts.' },
      { name: 'Gallery', type: 'component', description: 'Short form kept for existing code: items, layout, columns, filters, captions, lightbox.' },
    ],
    a11y: [
      'Each picture is a button named "Open <title>"; in selection mode it is a toggle ("Select <title>", aria-pressed).',
      'Filter chips use aria-pressed; the picture count and selection count are announced.',
      'The lightbox traps focus, returns it to the picture on close and supports arrow keys, Escape, + / −, I and F.',
      'Images load lazily with width and height set, so the layout does not jump.',
    ],
  },
];
