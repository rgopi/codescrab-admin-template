import { useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Stepper, type Step } from '@/components/navigation/Stepper';
import { cn } from '@/utilities/cn';

export interface WizardStep extends Step {
  content: ReactNode;
  /** Return an error message to block moving forward, or nothing to continue. */
  validate?: () => string | undefined | Promise<string | undefined>;
}

export interface FormWizardProps {
  steps: WizardStep[];
  onFinish: () => void | Promise<void>;
  finishLabel?: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

/** Multi-step form: per-step validation, back/next, jump back to finished steps. */
export function FormWizard({ steps, onFinish, finishLabel = 'Finish', orientation = 'horizontal', className }: FormWizardProps) {
  const [current, setCurrent] = useState(0);
  const [errorAt, setErrorAt] = useState<{ index: number; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const last = current === steps.length - 1;

  const next = async () => {
    setBusy(true);
    try {
      const message = await steps[current]!.validate?.();
      if (message) {
        setErrorAt({ index: current, message });
        return;
      }
      setErrorAt(null);
      if (last) await onFinish();
      else setCurrent((c) => c + 1);
    } finally {
      setBusy(false);
    }
  };

  const vertical = orientation === 'vertical';
  return (
    <div className={cn(vertical ? 'grid gap-8 md:grid-cols-[14rem_minmax(0,1fr)]' : 'space-y-8', className)}>
      <Stepper
        steps={steps.map((s, i) => ({ ...s, error: errorAt?.index === i }))}
        current={current}
        orientation={vertical ? 'vertical' : 'horizontal'}
        onStepClick={(i) => {
          setErrorAt(null);
          setCurrent(i);
        }}
      />
      <div>
        <div key={steps[current]!.id} className="min-h-40">
          {steps[current]!.content}
        </div>
        {errorAt?.index === current && (
          <p role="alert" className="mt-4 rounded-control bg-danger-soft px-3 py-2 text-sm text-danger-soft-fg">
            {errorAt.message}
          </p>
        )}
        <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-5">
          <Button variant="outline" tone="light" icon="arrow-left" disabled={current === 0 || busy} onClick={() => setCurrent((c) => c - 1)}>
            Back
          </Button>
          <span className="text-sm text-fg-subtle">
            Step {current + 1} of {steps.length}
          </span>
          <Button tone={last ? 'success' : 'primary'} iconEnd={last ? 'check' : 'arrow-right'} loading={busy} onClick={next}>
            {last ? finishLabel : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
}
