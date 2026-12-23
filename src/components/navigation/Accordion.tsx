import { useId, useState, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface AccordionItem {
  id: string;
  title: ReactNode;
  icon?: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Allow several panels open at once. */
  multiple?: boolean;
  defaultOpen?: string[];
  variant?: 'bordered' | 'separated' | 'flush';
  className?: string;
}

/** Collapsible sections with animated height, single or multiple open. */
export function Accordion({ items, multiple = false, defaultOpen = [], variant = 'bordered', className }: AccordionProps) {
  const [open, setOpen] = useState<string[]>(defaultOpen);
  const baseId = useId();
  const toggle = (id: string) =>
    setOpen((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : multiple ? [...cur, id] : [id]));

  return (
    <div
      className={cn(
        variant === 'bordered' && 'divide-y divide-border overflow-hidden rounded-card border border-border bg-surface',
        variant === 'separated' && 'space-y-3',
        variant === 'flush' && 'divide-y divide-border',
        className,
      )}
    >
      {items.map((item) => {
        const isOpen = open.includes(item.id);
        const headId = `${baseId}-h-${item.id}`;
        const panelId = `${baseId}-p-${item.id}`;
        return (
          <div key={item.id} className={cn(variant === 'separated' && 'rounded-card border border-border bg-surface shadow-card')}>
            <h3>
              <button
                id={headId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.id)}
                className={cn(
                  'flex w-full items-center gap-3 text-start text-sm font-medium text-fg transition-colors disabled:cursor-not-allowed disabled:opacity-50',
                  variant === 'flush' ? 'py-4' : 'px-5 py-4 hover:bg-surface-muted/60',
                  isOpen && variant !== 'flush' && 'bg-surface-muted/40',
                )}
              >
                {item.icon && <Icon name={item.icon} size={18} className="text-fg-subtle" />}
                <span className="flex-1">{item.title}</span>
                <Icon name="chevron-down" size={18} className={cn('shrink-0 text-fg-subtle transition-transform duration-200', isOpen && 'rotate-180')} />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={headId}
              className={cn('grid transition-[grid-template-rows] duration-200 ease-out', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}
            >
              <div className="overflow-hidden" inert={!isOpen}>
                <div className={cn('text-sm text-fg-muted', variant === 'flush' ? 'pb-4' : 'px-5 pt-1 pb-5')}>{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Shows or hides its children with an animated height. Pair it with a button that has aria-expanded and aria-controls. */
export function Collapse({ open, id, children, className }: { open: boolean; id?: string; children: ReactNode; className?: string }) {
  return (
    <div id={id} className={cn('grid transition-[grid-template-rows] duration-200 ease-out', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]', className)}>
      <div className="overflow-hidden" inert={!open}>
        {children}
      </div>
    </div>
  );
}
