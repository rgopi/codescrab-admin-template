import { cn } from '@/utilities/cn';
import { textTone, type Tone } from '@/utilities/tones';

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE: Record<SpinnerSize, string> = { xs: 'size-3', sm: 'size-4', md: 'size-6', lg: 'size-8', xl: 'size-12' };

export interface SpinnerProps {
  size?: SpinnerSize;
  /** Inherit currentColor when omitted. */
  tone?: Tone;
  /** "ring" spins an arc; "dots" pulses three dots. */
  variant?: 'ring' | 'dots';
  label?: string;
  className?: string;
}

/** Loading indicator. Announced to screen readers through role="status". */
export function Spinner({ size = 'md', tone, variant = 'ring', label = 'Loading', className }: SpinnerProps) {
  if (variant === 'dots') {
    return (
      <span role="status" aria-label={label} className={cn('inline-flex items-center gap-1', tone && textTone[tone], className)}>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className={cn('animate-pulse rounded-full bg-current', size === 'xs' || size === 'sm' ? 'size-1.5' : size === 'md' ? 'size-2' : 'size-3')}
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    );
  }
  return (
    <svg
      role="status"
      aria-label={label}
      viewBox="0 0 24 24"
      fill="none"
      className={cn('animate-spin', SIZE[size], tone && textTone[tone], className)}
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
      <path d="M21.5 12A9.5 9.5 0 0 0 12 2.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
