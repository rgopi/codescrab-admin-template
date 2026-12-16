import { useState, type ReactNode } from 'react';
import { Dropdown, type MenuEntry } from '@/components/overlays/Menu';
import type { Placement } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { Button, buttonClass, type ButtonProps } from './Button';

/**
 * Joins buttons into one control. Inner corners are squared and borders
 * collapse; works horizontally or vertically and in RTL.
 */
export function ButtonGroup({
  children,
  vertical = false,
  label,
  className,
}: {
  children: ReactNode;
  vertical?: boolean;
  /** Accessible name for the group. */
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex isolate',
        vertical
          ? 'flex-col [&>*:not(:first-child)]:-mt-px [&>*:not(:first-child)]:rounded-t-none [&>*:not(:last-child)]:rounded-b-none'
          : '[&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none',
        '[&>*]:focus-visible:z-10',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Segmented single-choice control built on ButtonGroup. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  size = 'sm',
  label,
}: {
  options: { value: T; label: string; icon?: string }[];
  value: T;
  onChange: (v: T) => void;
  size?: ButtonProps['size'];
  label: string;
}) {
  return (
    <ButtonGroup label={label}>
      {options.map((o) => (
        <Button
          key={o.value}
          size={size}
          icon={o.icon}
          tone={o.value === value ? 'primary' : 'light'}
          variant={o.value === value ? 'solid' : 'outline'}
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </Button>
      ))}
    </ButtonGroup>
  );
}

export interface DropdownButtonProps extends Omit<ButtonProps, 'onClick'> {
  items: MenuEntry[];
  placement?: Placement;
}

/** Button that opens a menu. */
export function DropdownButton({ items, placement = 'bottom-start', children, ...button }: DropdownButtonProps) {
  return (
    <Dropdown
      items={items}
      placement={placement}
      trigger={(props, open) => (
        <Button {...button} {...props} ref={props.ref as (el: HTMLButtonElement | null) => void}>
          {children}
          <Icon name="chevron-down" size={16} className={cn('-me-1 opacity-70 transition-transform', open && 'rotate-180')} />
        </Button>
      )}
    />
  );
}

export interface SplitButtonProps extends ButtonProps {
  items: MenuEntry[];
  /** Accessible name of the arrow part. */
  menuLabel?: string;
}

/** Primary action plus an attached arrow that opens related actions. */
export function SplitButton({ items, menuLabel = 'More options', tone, variant, size, shape, className, ...button }: SplitButtonProps) {
  return (
    <ButtonGroup className={className}>
      <Button tone={tone} variant={variant} size={size} shape={shape} {...button} />
      <Dropdown
        items={items}
        placement="bottom-end"
        trigger={(props, open) => (
          <button
            type="button"
            {...props}
            ref={props.ref as (el: HTMLButtonElement | null) => void}
            aria-label={menuLabel}
            className={cn(buttonClass({ tone, variant, size, shape, iconOnly: true }), variant !== 'outline' && 'border-s border-black/15')}
          >
            <Icon name="chevron-down" size={16} className={cn('transition-transform', open && 'rotate-180')} />
          </button>
        )}
      />
    </ButtonGroup>
  );
}

/** Floating action button, optionally expanding into a speed-dial of actions. */
export function FloatingActionButton({
  icon = 'plus',
  label,
  actions,
  position = 'bottom-end',
  fixed = true,
  tone = 'primary',
  onClick,
}: {
  icon?: string;
  /** Action when there is no speed-dial. */
  onClick?: () => void;
  label: string;
  actions?: { id: string; label: string; icon: string; onSelect: () => void }[];
  position?: 'bottom-end' | 'bottom-start';
  /** Fixed to the viewport (default) or positioned in its container. */
  fixed?: boolean;
  tone?: ButtonProps['tone'];
}) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className={cn(
        'z-40 flex flex-col items-center gap-3',
        fixed ? 'fixed bottom-6' : 'absolute bottom-4',
        position === 'bottom-end' ? (fixed ? 'end-6' : 'end-4') : fixed ? 'start-6' : 'start-4',
      )}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      {actions && open && (
        <ul className="flex flex-col items-center gap-2" aria-label={`${label} actions`}>
          {actions.map((a) => (
            <li key={a.id} className="group relative">
              <Button
                tone="light"
                shape="pill"
                iconOnly
                icon={a.icon}
                aria-label={a.label}
                className="shadow-popover"
                onClick={() => {
                  setOpen(false);
                  a.onSelect();
                }}
              />
              <span className="pointer-events-none absolute end-full top-1/2 me-2 -translate-y-1/2 rounded-md bg-surface-inverse px-2 py-1 text-xs whitespace-nowrap text-on-surface-inverse opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                {a.label}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Button
        tone={tone}
        shape="pill"
        size="xl"
        iconOnly
        icon={icon}
        aria-label={label}
        aria-expanded={actions ? open : undefined}
        onClick={() => (actions ? setOpen((o) => !o) : onClick?.())}
        className={cn('shadow-popover transition-transform', open && 'rotate-45')}
      />
    </div>
  );
}
