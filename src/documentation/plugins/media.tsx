import { useEffect, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Gallery } from '@/plugins/media/Gallery';
import { ImageCropper, cropImage, type CropResult } from '@/plugins/media/ImageCropper';
import { ImageViewer } from '@/plugins/media/ImageViewer';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import type { ComponentDoc } from '../types';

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

const mediaItemRow = { name: 'items', type: 'MediaItem[]', description: '{ id, src, thumb?, alt, title?, caption?, category?, width, height }. alt is required for accessibility.' };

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
        description: 'Keys: arrows to move, + and − to zoom, 0 to reset, R to rotate, Escape to close.',
        render: () => <ViewerDemo />,
        noHtml: true,
        code: `const [index, setIndex] = useState<number | null>(null);

<Button onClick={() => setIndex(0)}>Open viewer</Button>
<ImageViewer items={photos} index={index} onIndexChange={setIndex} />`,
      },
    ],
    props: [mediaItemRow, { name: 'index / onIndexChange', type: 'number | null', description: 'Open image; null closes.' }, { name: 'thumbnails / loop / download', type: 'boolean', default: 'true', description: 'Strip, wrap-around and download button.' }],
    a11y: ['A modal dialog with a focus trap; focus returns to the opener on close.', 'Position ("3 / 8") is announced; thumbnails mark the current one with aria-current.', 'Every control has a name and a keyboard shortcut.'],
  },
  {
    slug: 'gallery',
    name: 'Gallery',
    category: 'Media',
    icon: 'images',
    description: 'Responsive picture grid or masonry with category filters, captions, lazy loading and the image viewer built in.',
    importCode: "import { Gallery } from '@/plugins/media/Gallery';",
    source: 'src/plugins/media/Gallery.tsx',
    keywords: ['photos', 'masonry', 'grid', 'portfolio', 'album'],
    examples: [
      {
        title: 'Grid with filters',
        render: () => <Gallery items={SAMPLE_IMAGES} filters columns={4} className="w-full" />,
        noHtml: true,
        code: `<Gallery items={photos} filters columns={4} />`,
      },
      {
        title: 'Masonry',
        render: () => <Gallery items={SAMPLE_IMAGES} layout="masonry" columns={3} className="w-full" />,
        noHtml: true,
        code: `<Gallery items={photos} layout="masonry" columns={3} />`,
      },
    ],
    props: [
      mediaItemRow,
      { name: 'layout', type: "'grid' | 'masonry'", default: "'grid'", description: 'Equal tiles or natural shapes.' },
      { name: 'columns', type: '2 | 3 | 4 | 5', default: '4', description: 'Columns on wide screens (fewer on small screens).' },
      { name: 'filters / captions / lightbox', type: 'boolean', default: 'false / true / true', description: 'Category chips, titles and the viewer.' },
    ],
    a11y: ['Each picture is a button named "Open <title>" and keeps its alt text.', 'Filter chips use aria-pressed.', 'Images load lazily with width and height set, so the layout does not jump.'],
  },
];
