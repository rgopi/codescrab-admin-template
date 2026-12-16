import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/utilities/cn';
import { useFieldControl } from './Field';

interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
}

const boxBase =
  'peer shrink-0 appearance-none border border-border-strong bg-surface transition-colors checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50';

function ChoiceLabel({ id, label, description, disabled }: { id: string; label?: ReactNode; description?: ReactNode; disabled?: boolean }) {
  if (!label && !description) return null;
  return (
    <label htmlFor={id} className={cn('min-w-0 cursor-pointer select-none', disabled && 'cursor-not-allowed opacity-60')}>
      {label && <span className="block text-sm text-fg">{label}</span>}
      {description && <span className="block text-xs text-fg-muted">{description}</span>}
    </label>
  );
}

/** Checkbox with optional label/description and an indeterminate state. */
export const Checkbox = forwardRef<HTMLInputElement, ChoiceProps & { indeterminate?: boolean }>(function Checkbox(
  { label, description, invalid, indeterminate = false, className, id: idProp, ...rest },
  ref,
) {
  const autoId = useId();
  const inner = useRef<HTMLInputElement | null>(null);
  const { invalid: isInvalid, id, ...aria } = useFieldControl({ ...rest, id: idProp, invalid });
  const inputId = (label || description ? undefined : id) ?? idProp ?? autoId;
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <span className="relative mt-0.5 grid size-4.5 place-items-center">
        <input
          ref={(el) => {
            inner.current = el;
            if (typeof ref === 'function') ref(el);
            else if (ref) ref.current = el;
          }}
          id={inputId}
          type="checkbox"
          aria-checked={indeterminate ? 'mixed' : undefined}
          {...rest}
          {...(label || description ? {} : aria)}
          className={cn(boxBase, 'size-4.5 rounded-[5px]', indeterminate && 'border-primary bg-primary', isInvalid && 'border-danger')}
        />
        <svg viewBox="0 0 16 16" className="pointer-events-none absolute size-3.5 text-on-primary opacity-0 peer-checked:opacity-100" aria-hidden="true">
          {indeterminate ? (
            <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          ) : (
            <path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
        {indeterminate && (
          <svg viewBox="0 0 16 16" className="pointer-events-none absolute size-3.5 text-on-primary" aria-hidden="true">
            <path d="M4 8h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
      </span>
      <ChoiceLabel id={inputId} label={label} description={description} disabled={rest.disabled} />
    </div>
  );
});

/** Radio button. Group several with the same `name` inside a <RadioGroup>. */
export const Radio = forwardRef<HTMLInputElement, ChoiceProps>(function Radio({ label, description, invalid, className, id: idProp, ...rest }, ref) {
  const autoId = useId();
  const inputId = idProp ?? autoId;
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <span className="relative mt-0.5 grid size-4.5 place-items-center">
        <input ref={ref} id={inputId} type="radio" {...rest} className={cn(boxBase, 'size-4.5 rounded-full', invalid && 'border-danger')} />
        <span className="pointer-events-none absolute size-1.5 rounded-full bg-on-primary opacity-0 peer-checked:opacity-100" aria-hidden="true" />
      </span>
      <ChoiceLabel id={inputId} label={label} description={description} disabled={rest.disabled} />
    </div>
  );
});

/** Fieldset for radios or checkboxes with a legend. */
export function ChoiceGroup({
  legend,
  children,
  inline,
  error,
  className,
}: {
  legend?: ReactNode;
  children: ReactNode;
  inline?: boolean;
  error?: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={className} aria-invalid={error ? true : undefined}>
      {legend && <legend className="mb-2 text-sm font-medium text-fg">{legend}</legend>}
      <div className={cn(inline ? 'flex flex-wrap gap-x-6 gap-y-2' : 'space-y-2.5')}>{children}</div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-medium text-danger-soft-fg">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  /** Label position relative to the switch. */
  labelPosition?: 'start' | 'end';
  id?: string;
  className?: string;
  'aria-label'?: string;
}

const TRACK = { sm: 'h-4 w-7', md: 'h-5 w-9', lg: 'h-6 w-11' };
const THUMB = { sm: 'size-3', md: 'size-4', lg: 'size-5' };
const ON = { sm: 'start-3.5', md: 'start-4.5', lg: 'start-5.5' };

/** Toggle switch (role="switch"). */
export function Switch({ checked, onChange, label, description, size = 'md', disabled, labelPosition = 'end', id, className, ...rest }: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  const control = (
    <button
      id={switchId}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={rest['aria-label']}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        TRACK[size],
        checked ? 'bg-primary' : 'bg-border-strong',
      )}
    >
      <span className={cn('absolute top-0.5 rounded-full bg-white shadow transition-all', THUMB[size], checked ? ON[size] : 'start-0.5')} />
    </button>
  );
  if (!label && !description) return <span className={className}>{control}</span>;
  return (
    <div className={cn('flex items-start gap-3', labelPosition === 'start' && 'flex-row-reverse justify-between', className)}>
      <span className="mt-0.5">{control}</span>
      <ChoiceLabel id={switchId} label={label} description={description} disabled={disabled} />
    </div>
  );
}

export interface RangeProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Show min/max labels and the current value. */
  showValue?: boolean;
  format?: (value: number) => string;
}

/** Range slider with a filled track and value readout. */
export function Range({ value, onChange, min = 0, max = 100, step = 1, showValue = true, format = String, className, ...rest }: RangeProps) {
  const pct = ((value - min) / (max - min)) * 100;
  const { invalid: _invalid, ...aria } = useFieldControl(rest);
  return (
    <div className={className}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        {...rest}
        {...aria}
        aria-valuetext={format(value)}
        style={{ backgroundSize: `${pct}% 100%` }}
        className={cn(
          'h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-muted bg-linear-to-r from-primary to-primary bg-no-repeat rtl:bg-right',
          '[&::-webkit-slider-thumb]:size-4.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-surface [&::-webkit-slider-thumb]:shadow',
          '[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-surface',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )}
      />
      {showValue && (
        <div className="mt-1.5 flex justify-between text-xs text-fg-subtle">
          <span>{format(min)}</span>
          <span className="font-medium text-fg">{format(value)}</span>
          <span>{format(max)}</span>
        </div>
      )}
    </div>
  );
}
