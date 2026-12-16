import { createContext, useContext, useId, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
  required: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/** Inside a <Field>, gives a control its id and ARIA attributes. */
export function useFieldControl(props: { id?: string; invalid?: boolean; required?: boolean; 'aria-describedby'?: string }) {
  const field = useContext(FieldContext);
  return {
    id: props.id ?? field?.id,
    'aria-invalid': props.invalid ?? field?.invalid ? true : undefined,
    'aria-describedby': cn(field?.describedBy, props['aria-describedby']) || undefined,
    required: props.required ?? field?.required,
    invalid: props.invalid ?? field?.invalid ?? false,
  };
}

export interface FieldProps {
  label?: ReactNode;
  hint?: ReactNode;
  /** Error message; marks the control invalid. */
  error?: ReactNode;
  /** Message shown when valid (for example after async validation). */
  success?: ReactNode;
  required?: boolean;
  optional?: boolean;
  /** Put label and control side by side on wider screens. */
  horizontal?: boolean;
  className?: string;
  children: ReactNode;
}

/** Label, control, hint and validation message, wired together for assistive tech. */
export function Field({ label, hint, error, success, required = false, optional, horizontal, className, children }: FieldProps) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const msgId = error || success ? `${id}-msg` : undefined;
  return (
    <FieldContext.Provider value={{ id, describedBy: cn(hintId, msgId) || undefined, invalid: !!error, required }}>
      <div className={cn(horizontal ? 'grid gap-1.5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:items-start sm:gap-4' : 'space-y-1.5', className)}>
        {label && (
          <label htmlFor={id} className={cn('flex items-center gap-1 text-sm font-medium text-fg', horizontal && 'sm:pt-2.5')}>
            {label}
            {required && (
              <span className="text-danger" aria-hidden="true">
                *
              </span>
            )}
            {optional && <span className="text-xs font-normal text-fg-subtle">(optional)</span>}
          </label>
        )}
        <div className="space-y-1.5">
          {children}
          {hint && (
            <p id={hintId} className="text-xs text-fg-muted">
              {hint}
            </p>
          )}
          {error ? (
            <p id={msgId} role="alert" className="flex items-center gap-1 text-xs font-medium text-danger-soft-fg">
              <Icon name="alert-triangle" size={13} /> {error}
            </p>
          ) : (
            success && (
              <p id={msgId} className="flex items-center gap-1 text-xs font-medium text-success-soft-fg">
                <Icon name="check-circle" size={13} /> {success}
              </p>
            )
          )}
        </div>
      </div>
    </FieldContext.Provider>
  );
}
