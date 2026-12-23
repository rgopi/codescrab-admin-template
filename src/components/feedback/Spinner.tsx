import type { ReactNode } from 'react';
import { Portal } from '@/components/overlays/Portal';
import { cn } from '@/utilities/cn';
import { textTone, type Tone } from '@/utilities/tones';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export const SPINNER_VARIANTS = ['ring', 'dual', 'dashed', 'dots', 'bounce', 'pulse', 'bars', 'grid', 'square'] as const;
export type SpinnerVariant = (typeof SPINNER_VARIANTS)[number];

const SIZE: Record<SpinnerSize, string> = { xs: 'size-3', sm: 'size-4', md: 'size-6', lg: 'size-8', xl: 'size-12' };
const DOT: Record<SpinnerSize, string> = { xs: 'size-1.5', sm: 'size-1.5', md: 'size-2', lg: 'size-3', xl: 'size-4' };

export interface SpinnerProps {
  size?: SpinnerSize;
  /** Inherit currentColor when omitted. */
  tone?: Tone;
  /** Circular (ring, dual, dashed), dots (dots, bounce), pulse, or square shapes (bars, grid, square). */
  variant?: SpinnerVariant;
  label?: string;
  className?: string;
}

/** Loading indicator. Announced to screen readers through role="status". */
export function Spinner({ size = 'md', tone, variant = 'ring', label = 'Loading', className }: SpinnerProps) {
  const color = tone && textTone[tone];
  // An empty label hides the shape, for use next to visible text.
  const a11y = label ? { role: 'status', 'aria-label': label } : { 'aria-hidden': true };

  if (variant === 'dots' || variant === 'bounce') {
    return (
      <span {...a11y} className={cn('inline-flex items-center gap-1', color, className)}>
        {[0, 150, 300].map((delay) => (
          <span key={delay} className={cn('rounded-full bg-current', variant === 'dots' ? 'animate-pulse' : 'animate-bounce', DOT[size])} style={{ animationDelay: `${delay}ms` }} />
        ))}
      </span>
    );
  }
  if (variant === 'pulse') {
    return (
      <span {...a11y} className={cn('relative inline-grid place-items-center', SIZE[size], color, className)}>
        {[0, 800].map((delay) => (
          <span key={delay} className="absolute inset-0 animate-ripple rounded-full bg-current" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </span>
    );
  }
  if (variant === 'bars') {
    return (
      <span {...a11y} className={cn('inline-flex items-stretch justify-between gap-[8%]', SIZE[size], color, className)}>
        {[0, 120, 240, 360].map((delay) => (
          <span key={delay} className="flex-1 animate-bar rounded-[1px] bg-current" style={{ animationDelay: `${delay}ms` }} />
        ))}
      </span>
    );
  }
  if (variant === 'grid') {
    return (
      <span {...a11y} className={cn('inline-grid grid-cols-3 gap-[6%]', SIZE[size], color, className)}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className="animate-tile bg-current" style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 100}ms` }} />
        ))}
      </span>
    );
  }
  if (variant === 'square') return <span {...a11y} className={cn('inline-block animate-flip rounded-[12%] bg-current', SIZE[size], color, className)} />;

  return (
    <svg {...a11y} viewBox="0 0 24 24" fill="none" className={cn('animate-spin', SIZE[size], color, className)}>
      {variant === 'dashed' ? (
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="3" strokeDasharray="4.5 3" />
      ) : (
        <>
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
          <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          {variant === 'dual' && <path d="M2.5 12A9.5 9.5 0 0 0 12 21.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />}
        </>
      )}
    </svg>
  );
}

export interface LoadingOverlayProps {
  show: boolean;
  /** Visible message, also announced. */
  label?: string;
  variant?: SpinnerVariant;
  tone?: Tone;
  size?: SpinnerSize;
  /** Cover the whole window instead of the nearest positioned parent. */
  fullPage?: boolean;
  /** Extra content under the label, such as a Cancel button. */
  children?: ReactNode;
}

/** Covers a card (its parent needs `relative`) or the whole page while something loads. */
export function LoadingOverlay({ show, label = 'Loading…', variant = 'ring', tone = 'primary', size = 'lg', fullPage, children }: LoadingOverlayProps) {
  if (!show) return null;
  const body = (
    <div className={cn('grid animate-fade-in place-items-center bg-surface/80 backdrop-blur-[2px]', fullPage ? 'fixed inset-0 z-[80]' : 'absolute inset-0 z-10')}>
      <div className="flex flex-col items-center gap-3 text-center">
        <Spinner variant={variant} tone={tone} size={size} label="" className="shrink-0" />
        <p role="status" className="text-sm font-medium text-fg">
          {label}
        </p>
        {children}
      </div>
    </div>
  );
  return fullPage ? <Portal>{body}</Portal> : body;
}
