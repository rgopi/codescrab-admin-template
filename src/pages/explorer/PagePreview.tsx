import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Modal } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const DEVICES = { desktop: 1280, tablet: 768, phone: 375 } as const;
type Device = keyof typeof DEVICES;

/** Live preview of a page in a scaled iframe, at desktop, tablet or phone width. */
export function PagePreview({ page, onClose }: { page: { title: string; path: string } | null; onClose: () => void }) {
  const [device, setDevice] = useState<Device>('desktop');
  const [box, setBox] = useState(800);
  const [loaded, setLoaded] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const width = DEVICES[device];
  const scale = Math.min(1, box / width);
  const height = Math.min(560, Math.round(window.innerHeight * 0.6));

  useEffect(() => {
    if (!page) return;
    setLoaded(false);
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [page, device]);

  return (
    <Modal
      open={!!page}
      onClose={onClose}
      size="xl"
      title={page?.title ?? ''}
      description={page?.path}
      footer={
        page && (
          <>
            <SegmentedControl label="Device" size="sm" value={device} onChange={setDevice} options={[{ value: 'desktop', label: 'Desktop', icon: 'monitor' }, { value: 'tablet', label: 'Tablet', icon: 'tablet' }, { value: 'phone', label: 'Phone', icon: 'smartphone' }]} />
            <Link to={page.path} onClick={onClose} className={cn(buttonClass({}), 'ms-auto')}>
              Open page <Icon name="arrow-right" size={16} />
            </Link>
          </>
        )
      }
    >
      <div ref={wrap} className="relative w-full overflow-hidden rounded-card border border-border bg-page" style={{ height }}>
        {!loaded && <p className="absolute inset-0 grid place-items-center text-sm text-fg-muted">Loading preview…</p>}
        {page && (
          <iframe
            key={`${page.path}-${device}`}
            title={`Preview of ${page.title}`}
            src={page.path}
            onLoad={() => setLoaded(true)}
            className="absolute top-0 left-1/2 origin-top border-0 bg-page"
            style={{ width, height: height / scale, transform: `translateX(-50%) scale(${scale})`, transformOrigin: 'top center' }}
          />
        )}
      </div>
    </Modal>
  );
}
