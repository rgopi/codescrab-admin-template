import type { ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface Step {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: string;
  /** Marks a step as failed. */
  error?: boolean;
  optional?: boolean;
}

export interface StepperProps {
  steps: Step[];
  /** Index of the current step. */
  current: number;
  orientation?: 'horizontal' | 'vertical';
  /** Let users jump to completed steps. */
  onStepClick?: (index: number) => void;
  variant?: 'circles' | 'progress';
  className?: string;
}

/** Progress through ordered steps (wizards, checkouts, onboarding). */
export function Stepper({ steps, current, orientation = 'horizontal', onStepClick, variant = 'circles', className }: StepperProps) {
  if (variant === 'progress') {
    const pct = steps.length > 1 ? (current / (steps.length - 1)) * 100 : 100;
    return (
      <div className={className}>
        <div className="mb-2 flex justify-between text-xs text-fg-muted">
          <span>
            Step {current + 1} of {steps.length}
          </span>
          <span className="font-medium text-fg">{steps[current]?.title}</span>
        </div>
        <div className="h-2 rounded-full bg-surface-muted" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={current + 1}>
          <div className="h-2 rounded-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  }

  const vertical = orientation === 'vertical';
  return (
    <ol className={cn(vertical ? 'space-y-0' : 'flex w-full items-start', className)}>
      {steps.map((step, i) => {
        const state = step.error ? 'error' : i < current ? 'done' : i === current ? 'current' : 'todo';
        const clickable = onStepClick && i < current;
        const circle = (
          <span
            className={cn(
              'relative z-10 grid size-9 shrink-0 place-items-center rounded-full border-2 text-sm font-semibold transition-colors',
              state === 'done' && 'border-primary bg-primary text-on-primary',
              state === 'current' && 'border-primary bg-surface text-link ring-4 ring-primary/15',
              state === 'todo' && 'border-border-strong bg-surface text-fg-subtle',
              state === 'error' && 'border-danger bg-danger text-on-danger',
            )}
          >
            {state === 'done' ? (
              <Icon name="check" size={16} strokeWidth={2.5} />
            ) : state === 'error' ? (
              <Icon name="close" size={16} strokeWidth={2.5} />
            ) : step.icon ? (
              <Icon name={step.icon} size={17} />
            ) : (
              i + 1
            )}
          </span>
        );
        const text = (
          <span className={cn('min-w-0', vertical ? 'pt-1.5' : 'mt-2 block px-1 text-center')}>
            <span className={cn('block text-sm font-medium', state === 'todo' ? 'text-fg-muted' : state === 'error' ? 'text-danger-soft-fg' : 'text-fg')}>
              {step.title}
            </span>
            {step.description && <span className="block text-xs text-fg-subtle">{step.description}</span>}
            {step.optional && <span className="block text-xs text-fg-subtle italic">Optional</span>}
          </span>
        );
        const inner = (
          <>
            {circle}
            {text}
          </>
        );
        return (
          <li
            key={step.id}
            aria-current={state === 'current' ? 'step' : undefined}
            className={cn('relative', vertical ? 'flex gap-4 pb-8 last:pb-0' : 'flex flex-1 flex-col items-center')}
          >
            {/* Connector line */}
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={cn(
                  'absolute',
                  vertical ? 'start-[1.0625rem] top-9 bottom-0 w-0.5' : 'start-[calc(50%+1.125rem)] end-[calc(-50%+1.125rem)] top-[1.0625rem] h-0.5',
                  i < current ? 'bg-primary' : 'bg-border-strong',
                )}
              />
            )}
            {clickable ? (
              <button
                type="button"
                onClick={() => onStepClick(i)}
                className={cn('rounded-control', vertical ? 'flex gap-4 text-start' : 'flex flex-col items-center')}
              >
                {inner}
              </button>
            ) : (
              <div className={cn(vertical ? 'contents' : 'flex flex-col items-center')}>{inner}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
