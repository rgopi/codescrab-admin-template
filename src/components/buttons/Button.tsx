import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Spinner } from '@/components/feedback/Spinner';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { ghostTone, linkTone, outlineTone, softTone, solidTone, type Tone } from '@/utilities/tones';

export type ButtonVariant = 'solid' | 'outline' | 'soft' | 'ghost' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ButtonShape = 'default' | 'rounded' | 'pill' | 'square';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  tone?: Tone;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  /** Icon name shown before the label. */
  icon?: string;
  /** Icon name shown after the label. */
  iconEnd?: string;
  /** Square button that shows only the icon; pass `aria-label`. */
  iconOnly?: boolean;
  loading?: boolean;
  loadingText?: ReactNode;
  block?: boolean;
}

const SIZE: Record<ButtonSize, string> = {
  xs: 'h-7 gap-1 px-2 text-xs',
  sm: 'h-8 gap-1.5 px-3 text-sm',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-base',
  xl: 'h-13 gap-2.5 px-6 text-base',
};
const ICON_ONLY: Record<ButtonSize, string> = { xs: 'size-7', sm: 'size-8', md: 'size-10', lg: 'size-11', xl: 'size-13' };
const ICON_SIZE: Record<ButtonSize, number> = { xs: 14, sm: 16, md: 18, lg: 20, xl: 22 };
const SHAPE: Record<ButtonShape, string> = {
  default: 'rounded-control',
  rounded: 'rounded-xl',
  pill: 'rounded-full',
  square: 'rounded-none',
};

/** Class string for button styling, also usable on links (`<Link className={buttonClass(...)}>`). */
export function buttonClass({
  tone = 'primary',
  variant = 'solid',
  size = 'md',
  shape = 'default',
  iconOnly = false,
  block = false,
}: Pick<ButtonProps, 'tone' | 'variant' | 'size' | 'shape' | 'iconOnly' | 'block'> = {}): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors select-none',
    'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
    variant !== 'link' && SHAPE[shape],
    variant === 'link' ? cn('h-auto gap-1.5 p-0 underline-offset-4 hover:underline', size === 'xs' || size === 'sm' ? 'text-sm' : 'text-base') : iconOnly ? cn(ICON_ONLY[size], 'p-0') : SIZE[size],
    variant === 'solid' && cn(solidTone[tone], 'shadow-xs'),
    variant === 'outline' && cn('border bg-transparent', outlineTone[tone]),
    variant === 'soft' && softTone[tone],
    variant === 'ghost' && ghostTone[tone],
    variant === 'link' && linkTone[tone],
    block && 'w-full',
  );
}

/**
 * Button with tones, variants, sizes, shapes, icons and a loading state.
 * While `loading`, it is disabled and shows a spinner (aria-busy).
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { tone, variant, size = 'md', shape, icon, iconEnd, iconOnly, loading, loadingText, block, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  const iconPx = ICON_SIZE[size];
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonClass({ tone, variant, size, shape, iconOnly, block }), className)}
      {...rest}
    >
      {loading ? (
        <Spinner size={size === 'xs' || size === 'sm' ? 'xs' : 'sm'} label="" className="shrink-0" />
      ) : (
        icon && <Icon name={icon} size={iconPx} className="shrink-0" />
      )}
      {!iconOnly && (loading && loadingText ? loadingText : children)}
      {iconEnd && !iconOnly && <Icon name={iconEnd} size={iconPx} className="shrink-0 rtl:-scale-x-100" />}
    </button>
  );
});
