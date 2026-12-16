import { Field } from '@/components/forms/Field';
import { Input, Textarea } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { COVERS } from './data';

/** Placeholder cover: a gradient with an icon. Swap for <img> once you have images. */
export function PostCover({ cover, icon = 'file-text', className }: { cover: number; icon?: string; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('grid place-items-center bg-gradient-to-br text-white', COVERS[cover % COVERS.length], className)}>
      <Icon name={icon} size={40} className="opacity-70" />
    </div>
  );
}

/** How the page might look in a search engine result. */
export function SearchPreview({ title, description, path }: { title: string; description: string; path: string }) {
  return (
    <div className="min-w-0 rounded-card border border-border bg-surface p-4" aria-label="Search result preview">
      <p className="truncate text-xs text-fg-muted">yourdomain.com{path ? ` › ${path.replace(/^\//, '').split('/').join(' › ')}` : ''}</p>
      <p className="mt-0.5 truncate text-lg text-link">{title || 'Page title'}</p>
      <p className="line-clamp-2 text-sm text-fg-muted">{description || 'Add a meta description to control the text shown here.'}</p>
    </div>
  );
}

const count = (v: string, max: number) => (
  <span className={cn(v.length > max ? 'text-danger-soft-fg' : v.length > max * 0.9 ? 'text-warning-soft-fg' : undefined)}>
    {v.length}/{max}
  </span>
);

/** SEO title and description with length guidance and a live preview. */
export function SeoFields({ title, description, path, onTitle, onDescription }: { title: string; description: string; path: string; onTitle: (v: string) => void; onDescription: (v: string) => void }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      <Field label="SEO title" hint={<>Aim for 50 to 60 characters · {count(title, 60)}</>}>
        <Input value={title} onChange={(e) => onTitle(e.target.value)} />
      </Field>
      <Field label="Meta description" hint={<>Aim for 120 to 155 characters · {count(description, 155)}</>}>
        <Textarea rows={3} value={description} onChange={(e) => onDescription(e.target.value)} />
      </Field>
      <SearchPreview title={title} description={description} path={path} />
    </div>
  );
}
