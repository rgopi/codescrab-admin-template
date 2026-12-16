import { cn } from '@/utilities/cn';

/**
 * Four-swatch preview of a theme. The colors are theme metadata shown as data
 * (like a color picker swatch), so they are passed as inline values.
 */
export function ThemeSwatch({
  colors,
  size = 'md',
  className,
}: {
  colors: readonly string[];
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 grid-cols-2 overflow-hidden rounded-md ring-1 ring-black/10',
        size === 'sm' && 'size-4',
        size === 'md' && 'size-8',
        size === 'lg' && 'size-12',
        className,
      )}
    >
      {colors.slice(0, 4).map((c) => (
        <span key={c} style={{ backgroundColor: c }} />
      ))}
    </span>
  );
}
