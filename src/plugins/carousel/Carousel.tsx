import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { EmptyState } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface CarouselProps {
  /** One node per slide. */
  slides: ReactNode[];
  /** Accessible name, e.g. "Featured products". */
  label: string;
  /** Slides visible at once: one number, or per width of the carousel (base, ≥ 32rem, ≥ 56rem). */
  perView?: number | { base: number; md: number; lg: number };
  /** Space between slides in px. */
  gap?: number;
  /** Seconds between slides. Pauses on hover, on focus and when the user prefers reduced motion. */
  autoplay?: number;
  /** Jump from the last slide to the first. */
  loop?: boolean;
  arrows?: boolean | 'outside';
  dots?: boolean;
  /** Show the position as text, such as "2 of 8". */
  counter?: boolean;
  /** Controls the first visible slide, for example from thumbnails. */
  index?: number;
  /** Shown when there are no slides. */
  empty?: ReactNode;
  /** Called with the first visible slide. */
  onChange?: (index: number) => void;
  className?: string;
}

/**
 * Slider built on native scroll snapping, so touch swipes and trackpads work
 * without extra code, plus dragging with the mouse. Arrow buttons, dots, arrow keys and autoplay drive the
 * same scroll position. Works in right-to-left pages.
 */
export function Carousel({ slides, label, perView = 1, gap = 16, autoplay, loop = true, arrows = true, dots = true, counter, index: wanted, empty, onChange, className }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [hold, setHold] = useState(false);
  const per = typeof perView === 'number' ? perView : width >= 896 ? perView.lg : width >= 512 ? perView.md : perView.base;
  // Last index that can sit at the start edge without empty space after it.
  const lastIndex = Math.max(0, Math.ceil(slides.length - per));

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e!.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stepSize = () => (track.current ? (track.current.clientWidth + gap) / per : 1);
  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const to = loop ? (i < 0 ? lastIndex : i > lastIndex ? 0 : i) : Math.min(Math.max(0, i), lastIndex);
      const dir = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
      el.scrollTo({ left: (dir * to * (el.clientWidth + gap)) / per, behavior: 'smooth' });
    },
    [gap, lastIndex, loop, per],
  );
  // Follow the controlled index, but not while it only echoes our own scrolling.
  const reported = useRef(0);
  useEffect(() => {
    if (wanted !== undefined && wanted !== reported.current) {
      reported.current = wanted;
      goTo(wanted);
    }
  }, [wanted, goTo]);

  // Mouse dragging. Touch and trackpads already scroll natively.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null);
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || slides.length <= per || (e.target as HTMLElement).closest('input, textarea, select')) return;
    drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 6) return;
    if (!d.moved) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      e.currentTarget.style.scrollSnapType = 'none';
    }
    e.currentTarget.scrollLeft = d.left - dx;
  };
  const endDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved) {
      drag.current = null;
      return;
    }
    const el = e.currentTarget;
    const gone = (Math.abs(el.scrollLeft) - Math.abs(d.left)) / stepSize();
    const from = Math.round(Math.abs(d.left) / stepSize());
    // A short pull is enough to change the slide.
    const to = Math.abs(gone) > 0.15 ? from + Math.sign(gone) * Math.max(1, Math.round(Math.abs(gone))) : from;
    goTo(Math.min(lastIndex, Math.max(0, to)));
    setTimeout(() => {
      el.style.scrollSnapType = '';
      drag.current = null;
    }, 350);
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.min(lastIndex, Math.round(Math.abs(el.scrollLeft) / stepSize()));
    if (i !== index) {
      setIndex(i);
      reported.current = i;
      onChange?.(i);
    }
  };

  const playing = !!autoplay && !stopped && !hold && slides.length > per;
  useEffect(() => {
    if (!playing || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => goTo(index + 1 > lastIndex ? 0 : index + 1), autoplay! * 1000);
    return () => clearTimeout(t);
  }, [playing, autoplay, index, lastIndex, goTo]);

  const arrow = (d: 1 | -1) => (
    <button
      type="button"
      aria-label={d < 0 ? 'Previous slide' : 'Next slide'}
      disabled={!loop && (d < 0 ? index === 0 : index >= lastIndex)}
      onClick={() => goTo(index + d)}
      className={cn(
        'grid size-10 shrink-0 place-items-center rounded-full border border-border bg-surface text-fg shadow-card transition hover:bg-surface-muted disabled:opacity-40',
        arrows !== 'outside' && cn('absolute top-1/2 z-10 -translate-y-1/2', d < 0 ? 'start-3' : 'end-3'),
      )}
    >
      <Icon name={d < 0 ? 'chevron-left' : 'chevron-right'} size={18} className="rtl:rotate-180" />
    </button>
  );
  if (!slides.length) return <div className={className}>{empty ?? <EmptyState icon="images" title="No slides yet" description="Slides show here once there is something to display." />}</div>;
  const showArrows = !!arrows && slides.length > per;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className={cn('min-w-0', className)}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHold(false)}
    >
      <div className={cn('relative', arrows === 'outside' && 'flex items-center gap-3')}>
        {showArrows && arrow(-1)}
        <div
          ref={track}
          tabIndex={0}
          role="group"
          aria-label={`${label}, slides`}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDragStart={(e) => e.preventDefault()}
          onClickCapture={(e) => {
            // The click that ends a drag must not open the slide's link.
            if (drag.current?.moved) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onKeyDown={(e) => {
            if (e.target !== e.currentTarget) return;
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            const to = e.key === 'ArrowRight' ? index + (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? index + (rtl ? 1 : -1) : e.key === 'Home' ? 0 : e.key === 'End' ? lastIndex : null;
            if (to === null) return;
            e.preventDefault();
            goTo(to);
          }}
          className="flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto rounded-card outline-offset-2 [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-scrollbar]:hidden"
          style={{ gap }}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              // Slides out of view are skipped by Tab and screen readers.
              inert={i < index || i >= index + Math.ceil(per)}
              className="min-w-0 shrink-0 snap-start"
              style={{ width: `calc((100% - ${gap * (per - 1)}px) / ${per})` }}
            >
              {s}
            </div>
          ))}
        </div>
        {showArrows && arrow(1)}
      </div>
      {(dots || autoplay || counter) && slides.length > per && (
        <div className="mt-3 flex items-center justify-center gap-1">
          {dots &&
            Array.from({ length: lastIndex + 1 }, (_, i) => (
              <button key={i} type="button" aria-label={`Go to slide ${i + 1}`} aria-current={i === index ? 'true' : undefined} onClick={() => goTo(i)} className="grid size-6 place-items-center">
                <span className={cn('h-2 rounded-full transition-all', i === index ? 'w-5 bg-primary' : 'w-2 bg-border-strong')} />
              </button>
            ))}
          {counter && <span role="status" className="mx-2 text-sm text-fg-muted tabular-nums">{index + 1} of {lastIndex + 1}</span>}
          {!!autoplay && (
            <button type="button" aria-label={stopped ? 'Play slides' : 'Pause slides'} onClick={() => setStopped(!stopped)} className="ms-2 grid size-7 place-items-center rounded-full text-fg-muted hover:bg-surface-muted hover:text-fg">
              <Icon name={stopped ? 'play' : 'pause'} size={14} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
