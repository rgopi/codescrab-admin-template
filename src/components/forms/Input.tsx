import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { useFieldControl } from './Field';

export type ControlSize = 'sm' | 'md' | 'lg';

const HEIGHT: Record<ControlSize, string> = { sm: 'h-8 text-sm', md: 'h-10 text-sm', lg: 'h-12 text-base' };
const PAD_X: Record<ControlSize, string> = { sm: 'px-2.5', md: 'px-3', lg: 'px-4' };

/** Shared control surface: border, background, focus ring, invalid and disabled states. */
export const controlClass = (invalid?: boolean) =>
  cn(
    'w-full rounded-control border bg-surface text-fg shadow-xs transition-[border-color,box-shadow] placeholder:text-fg-subtle',
    'focus:ring-3 focus:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-fg-subtle',
    'read-only:bg-surface-muted/60',
    invalid ? 'border-danger focus:border-danger focus:ring-danger/20' : 'border-border-strong focus:border-primary focus:ring-ring/20',
  );

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: ControlSize;
  invalid?: boolean;
  /** Icon inside the input, at the start. */
  icon?: string;
  /** Icon or element inside the input, at the end. */
  end?: ReactNode;
}

/** Text-like input: text, email, password, number, search, url, tel, date... */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ size = 'md', invalid, icon, end, className, ...rest }, ref) {
  const a11y = useFieldControl({ ...rest, invalid });
  const { invalid: isInvalid, ...aria } = a11y;
  const input = (
    <input
      ref={ref}
      {...rest}
      {...aria}
      className={cn(controlClass(isInvalid), HEIGHT[size], PAD_X[size], icon && 'ps-9', end && 'pe-10', !icon && !end && className)}
    />
  );
  if (!icon && !end) return input;
  return (
    <div className={cn('relative', className)}>
      {icon && <Icon name={icon} size={17} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-fg-subtle" />}
      {input}
      {end && <span className="absolute end-1.5 top-1/2 flex -translate-y-1/2 items-center">{end}</span>}
    </div>
  );
});

/** Password input with a show/hide toggle. */
export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputProps, 'type' | 'end'>>(function PasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      ref={ref}
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      {...props}
      end={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-surface-muted hover:text-fg"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={17} />
        </button>
      }
    />
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
  /** Grow with the content. */
  autoResize?: boolean;
  /** Show "used / maxLength" under the field. */
  showCount?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { invalid, autoResize, showCount, className, onChange, rows = 4, ...rest },
  ref,
) {
  const { invalid: isInvalid, ...aria } = useFieldControl({ ...rest, invalid });
  const [count, setCount] = useState(String(rest.value ?? rest.defaultValue ?? '').length);
  return (
    <div className={className}>
      <textarea
        ref={ref}
        rows={rows}
        {...rest}
        {...aria}
        onChange={(e) => {
          setCount(e.target.value.length);
          if (autoResize) {
            e.target.style.height = 'auto';
            e.target.style.height = `${e.target.scrollHeight + 2}px`;
          }
          onChange?.(e);
        }}
        className={cn(controlClass(isInvalid), 'block px-3 py-2 text-sm', autoResize ? 'resize-none overflow-hidden' : 'resize-y')}
      />
      {showCount && rest.maxLength && (
        <p className={cn('mt-1 text-end text-xs', count >= rest.maxLength ? 'text-danger-soft-fg' : 'text-fg-subtle')} aria-live="polite">
          {count} / {rest.maxLength}
        </p>
      )}
    </div>
  );
});

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  size?: ControlSize;
  invalid?: boolean;
  options?: { value: string; label: string; disabled?: boolean }[];
  placeholder?: string;
}

/** Native select with the template's styling (single or `multiple`). */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { size = 'md', invalid, options, placeholder, className, children, multiple, ...rest },
  ref,
) {
  const { invalid: isInvalid, ...aria } = useFieldControl({ ...rest, invalid });
  return (
    <div className={cn('relative', className)}>
      <select
        ref={ref}
        multiple={multiple}
        {...rest}
        {...aria}
        className={cn(
          controlClass(isInvalid),
          'appearance-none',
          multiple ? 'min-h-28 px-2 py-1.5 text-sm' : cn(HEIGHT[size], PAD_X[size], 'pe-9'),
        )}
      >
        {placeholder && !multiple && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options?.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
        {children}
      </select>
      {!multiple && (
        <Icon name="chevron-down" size={16} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
      )}
    </div>
  );
});

/** Input with attached text, icon or button add-ons on either side. */
export function InputGroup({ before, after, children, className }: { before?: ReactNode; after?: ReactNode; children: ReactNode; className?: string }) {
  const addon = 'flex items-center border border-border-strong bg-surface-muted px-3 text-sm text-fg-muted whitespace-nowrap';
  return (
    <div
      className={cn(
        'flex [&>*:not(:first-child)]:-ms-px [&>*:not(:first-child)]:rounded-s-none [&>*:not(:last-child)]:rounded-e-none [&_input]:focus:z-10',
        className,
      )}
    >
      {before !== undefined && (typeof before === 'string' ? <span className={cn(addon, 'rounded-s-control')}>{before}</span> : before)}
      <div className="min-w-0 flex-1 [&_input]:rounded-[inherit]" style={{ borderRadius: 'inherit' }}>
        {children}
      </div>
      {after !== undefined && (typeof after === 'string' ? <span className={cn(addon, 'rounded-e-control')}>{after}</span> : after)}
    </div>
  );
}

/** Label position shared by the floating controls: inside at rest, small at the top when focused or filled. */
const floatLabel = (invalid: boolean, rest: string) =>
  cn(
    'pointer-events-none absolute start-3 max-w-[calc(100%-1.5rem)] origin-[0] truncate text-sm text-fg-muted transition-all rtl:origin-right',
    rest,
    invalid ? 'peer-focus:text-danger-soft-fg' : 'peer-focus:text-link',
  );
const FLOATED = 'top-4 -translate-y-1/2 scale-85';
const FLOAT_ON_INPUT = 'peer-focus:top-4 peer-focus:scale-85 peer-[:not(:placeholder-shown)]:top-4 peer-[:not(:placeholder-shown)]:scale-85';
/** The placeholder stays hidden until focus, so it never sits under the label. */
const FLOAT_PLACEHOLDER = 'placeholder:opacity-0 focus:placeholder:opacity-100';
/** Browsers always draw a format hint (dd/mm/yyyy) or a swatch in these, so the label stays up. */
const ALWAYS_FLOATED = ['date', 'time', 'datetime-local', 'month', 'week', 'color', 'file'];

const Required = ({ show }: { show?: boolean }) =>
  show ? (
    <span className="text-danger" aria-hidden="true">
      {' '}
      *
    </span>
  ) : null;

export interface FloatingInputProps extends Omit<InputProps, 'size' | 'icon'> {
  label: string;
}

/**
 * Input whose label sits inside and floats up on focus or when filled. Put it
 * in a <Field> without a label to add helper text, errors and the required mark.
 */
export const FloatingInput = forwardRef<HTMLInputElement, FloatingInputProps>(function FloatingInput({ label, invalid, className, id: idProp, end, placeholder = ' ', type = 'text', ...rest }, ref) {
  const autoId = useId();
  const { invalid: isInvalid, id, ...aria } = useFieldControl({ ...rest, id: idProp, invalid });
  const inputId = id ?? autoId;
  return (
    <div className={cn('relative', className)}>
      <input
        ref={ref}
        id={inputId}
        type={type}
        placeholder={placeholder}
        {...rest}
        {...aria}
        className={cn(controlClass(isInvalid), 'peer h-14 px-3 pt-5 pb-1.5 text-sm', FLOAT_PLACEHOLDER, end && 'pe-10')}
      />
      <label htmlFor={inputId} className={floatLabel(isInvalid, ALWAYS_FLOATED.includes(type) ? FLOATED : cn('top-1/2 -translate-y-1/2', FLOAT_ON_INPUT))}>
        {label}
        <Required show={aria.required} />
      </label>
      {end && <span className="absolute end-1.5 top-1/2 flex -translate-y-1/2 items-center">{end}</span>}
    </div>
  );
});

/** Floating-label password input with a show/hide toggle. */
export const FloatingPasswordInput = forwardRef<HTMLInputElement, Omit<FloatingInputProps, 'type' | 'end'>>(function FloatingPasswordInput(props, ref) {
  const [visible, setVisible] = useState(false);
  return (
    <FloatingInput
      ref={ref}
      autoComplete="current-password"
      {...props}
      type={visible ? 'text' : 'password'}
      end={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={props.disabled}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-surface-muted hover:text-fg"
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={17} />
        </button>
      }
    />
  );
});

export interface FloatingTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  invalid?: boolean;
}

/** Textarea with a floating label. The label keeps its own strip, so scrolled text never runs under it. */
export const FloatingTextarea = forwardRef<HTMLTextAreaElement, FloatingTextareaProps>(function FloatingTextarea({ label, invalid, className, id: idProp, placeholder = ' ', rows = 4, ...rest }, ref) {
  const autoId = useId();
  const { invalid: isInvalid, id, ...aria } = useFieldControl({ ...rest, id: idProp, invalid });
  const inputId = id ?? autoId;
  return (
    <div className={cn('relative', className)}>
      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        placeholder={placeholder}
        {...rest}
        {...aria}
        className={cn(controlClass(isInvalid), 'peer block resize-y px-3 pt-7 pb-2 text-sm', FLOAT_PLACEHOLDER)}
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-3 top-px h-6 bg-surface peer-read-only:hidden peer-disabled:hidden" />
      <label htmlFor={inputId} className={floatLabel(isInvalid, cn('top-6 -translate-y-1/2', FLOAT_ON_INPUT))}>
        {label}
        <Required show={aria.required} />
      </label>
    </div>
  );
});

export interface FloatingSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'multiple'> {
  label: string;
  invalid?: boolean;
  options?: { value: string; label: string; disabled?: boolean }[];
}

/** Native select with a floating label. It starts empty; the label floats once a choice is made. */
export const FloatingSelect = forwardRef<HTMLSelectElement, FloatingSelectProps>(function FloatingSelect({ label, invalid, className, id: idProp, options, children, ...rest }, ref) {
  const autoId = useId();
  const { invalid: isInvalid, id, ...aria } = useFieldControl({ ...rest, id: idProp, invalid });
  const inputId = id ?? autoId;
  return (
    <div className={cn('relative', className)}>
      <select ref={ref} id={inputId} {...rest} {...aria} className={cn(controlClass(isInvalid), 'peer h-14 appearance-none px-3 pt-5 pb-1.5 pe-9 text-sm')}>
        <option value="" aria-label="Nothing chosen" />
        {options?.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
        {children}
      </select>
      <label
        htmlFor={inputId}
        className={floatLabel(
          isInvalid,
          "top-1/2 -translate-y-1/2 peer-focus:top-4 peer-focus:scale-85 peer-has-[option:checked:not([value=''])]:top-4 peer-has-[option:checked:not([value=''])]:scale-85",
        )}
      >
        {label}
        <Required show={aria.required} />
      </label>
      <Icon name="chevron-down" size={16} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
    </div>
  );
});
