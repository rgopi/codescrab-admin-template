import type { ReactNode } from 'react';
import { cn } from '@/utilities/cn';
import { solidStatic, type Tone } from '@/utilities/tones';

export interface RibbonProps {
  children: ReactNode;
  tone?: Tone;
  /** corner: diagonal band. tag: flat label on the edge. bookmark: hangs from the top. fold: wraps around the side. */
  variant?: 'corner' | 'tag' | 'bookmark' | 'fold';
  /** Which side it sits on; follows the text direction. */
  side?: 'start' | 'end';
  className?: string;
}

/**
 * Label pinned to a card. The parent needs `relative`, plus `overflow-hidden`
 * for the corner variant.
 */
export function Ribbon({ children, tone = 'primary', variant = 'corner', side = 'end', className }: RibbonProps) {
  const end = side === 'end';
  const color = solidStatic[tone];
  if (variant === 'corner')
    return (
      <span className={cn('absolute top-5 z-10 w-36 py-1 text-center text-xs font-semibold shadow-card', color, end ? '-end-10 rotate-45 rtl:-rotate-45' : '-start-10 -rotate-45 rtl:rotate-45', className)}>
        {children}
      </span>
    );
  if (variant === 'bookmark')
    return (
      <span className={cn('absolute top-0 z-10 px-2 pt-2 pb-4 text-xs font-semibold [clip-path:polygon(0_0,100%_0,100%_100%,50%_calc(100%-0.6rem),0_100%)]', color, end ? 'end-4' : 'start-4', className)}>
        {children}
      </span>
    );
  if (variant === 'fold')
    return (
      <span className={cn('absolute top-4 z-10', end ? '-end-2' : '-start-2', className)}>
        <span className={cn('block px-3 py-1 text-xs font-semibold', color, end ? 'rounded-s-md' : 'rounded-e-md')}>{children}</span>
        {/* The darker triangle that makes the band look folded behind the card. */}
        <span
          aria-hidden="true"
          className={cn(
            'absolute top-full size-2 brightness-60',
            color,
            end
              ? 'end-0 [clip-path:polygon(0_0,100%_0,0_100%)] rtl:[clip-path:polygon(0_0,100%_0,100%_100%)]'
              : 'start-0 [clip-path:polygon(0_0,100%_0,100%_100%)] rtl:[clip-path:polygon(0_0,100%_0,0_100%)]',
          )}
        />
      </span>
    );
  return <span className={cn('absolute top-4 z-10 px-3 py-1 text-xs font-semibold', color, end ? 'end-0 rounded-s-full' : 'start-0 rounded-e-full', className)}>{children}</span>;
}
