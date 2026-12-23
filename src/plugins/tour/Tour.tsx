import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Portal } from '@/components/overlays/Portal';
import { computePosition, type Placement } from '@/hooks/useFloating';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { Icon } from '@/icons/Icon';

export interface TourStep {
  /** CSS selector of the element to point at. Leave out for a centred step. */
  target?: string;
  title: ReactNode;
  content: ReactNode;
  placement?: Placement;
}

export interface TourProps {
  steps: TourStep[];
  open: boolean;
  /** `finished` is true after the last step, false when skipped or closed. */
  onClose: (finished: boolean) => void;
  /** Space around the highlighted element in px. */
  padding?: number;
}

/**
 * Guided tour: dims the page, highlights one element per step and explains it.
 * Next, Back, Skip, arrow keys and Escape work; focus stays in the card.
 */
export function Tour({ steps, open, onClose, padding = 6 }: TourProps) {
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();
  const step = steps[i];
  useFocusTrap(card, open);

  useEffect(() => {
    if (open) setI(0);
  }, [open]);

  const measure = useCallback(() => {
    const el = step?.target ? document.querySelector(step.target) : null;
    const c = card.current;
    if (!c) return;
    const size = { width: c.offsetWidth, height: c.offsetHeight };
    if (!el) {
      setRect(null);
      setPos({ top: (window.innerHeight - size.height) / 2, left: (window.innerWidth - size.width) / 2 });
      return;
    }
    const r = el.getBoundingClientRect();
    const box = new DOMRect(r.x - padding, r.y - padding, r.width + padding * 2, r.height + padding * 2);
    setRect(box);
    setPos(computePosition(box, size, step?.placement ?? 'bottom', document.documentElement.dir === 'rtl'));
  }, [step, padding]);

  useLayoutEffect(() => {
    if (!open) return;
    if (step?.target) document.querySelector(step.target)?.scrollIntoView({ block: 'center', inline: 'nearest' });
    measure();
    window.addEventListener('scroll', measure, true);
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure, true);
      window.removeEventListener('resize', measure);
    };
  }, [open, step, measure]);

  if (!open || !step) return null;
  const last = i === steps.length - 1;
  const next = () => (last ? onClose(true) : setI(i + 1));
  const back = () => setI(Math.max(0, i - 1));

  return (
    <Portal>
      {/* Blocks clicks on the page while the tour runs. */}
      <div className={rect ? 'fixed inset-0 z-[90]' : 'fixed inset-0 z-[90] bg-overlay'} aria-hidden="true" />
      {rect && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[90] rounded-control shadow-[0_0_0_200vmax_var(--color-overlay)] ring-2 ring-primary transition-all duration-200"
          style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
        />
      )}
      <div
        ref={card}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        onKeyDown={(e) => {
          const rtl = document.documentElement.dir === 'rtl';
          if (e.key === 'Escape') {
            e.stopPropagation();
            onClose(false);
          } else if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) next();
          else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) back();
        }}
        className="fixed z-[91] w-80 max-w-[calc(100vw-1rem)] rounded-card border border-border bg-surface-raised p-4 text-fg shadow-popover"
        // Transparent, not hidden, before it is placed: a hidden card cannot take focus.
        style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0, opacity: 0 }}
      >
        <div className="flex items-start gap-2">
          <h2 id={titleId} className="flex-1 font-semibold">
            {step.title}
          </h2>
          <button type="button" aria-label="Close tour" onClick={() => onClose(false)} className="-me-1 -mt-1 grid size-7 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg">
            <Icon name="close" size={16} />
          </button>
        </div>
        <div id={bodyId} aria-live="polite" className="mt-1 text-sm text-fg-muted">
          {step.content}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <span className="flex-1 text-xs text-fg-muted">
            Step {i + 1} of {steps.length}
          </span>
          {i > 0 ? (
            <Button size="sm" variant="ghost" tone="secondary" onClick={back}>
              Back
            </Button>
          ) : (
            !last && (
              <Button size="sm" variant="ghost" tone="secondary" onClick={() => onClose(false)}>
                Skip
              </Button>
            )
          )}
          <Button size="sm" data-autofocus="" onClick={next}>
            {last ? 'Finish' : 'Next'}
          </Button>
        </div>
      </div>
    </Portal>
  );
}
