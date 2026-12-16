import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface TabItem {
  id: string;
  label: ReactNode;
  icon?: string;
  badge?: ReactNode;
  disabled?: boolean;
  content: ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  /** Controlled selected id. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  variant?: 'line' | 'pills' | 'enclosed' | 'segmented';
  orientation?: 'horizontal' | 'vertical';
  fitted?: boolean;
  className?: string;
  panelClassName?: string;
}

/** Accessible tabs (arrow keys, Home/End) in line, pill, enclosed and segmented styles. */
export function Tabs({
  tabs,
  value,
  defaultValue,
  onChange,
  variant = 'line',
  orientation = 'horizontal',
  fitted,
  className,
  panelClassName,
}: TabsProps) {
  const [inner, setInner] = useState(defaultValue ?? tabs.find((t) => !t.disabled)?.id);
  const selected = value ?? inner;
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const vertical = orientation === 'vertical';

  const select = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const enabled = tabs.filter((t) => !t.disabled);
    const i = enabled.findIndex((t) => t.id === selected);
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    let target: number | null = null;
    if (e.key === next) target = (i + 1) % enabled.length;
    else if (e.key === prev) target = (i - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') target = 0;
    else if (e.key === 'End') target = enabled.length - 1;
    if (target === null) return;
    e.preventDefault();
    const id = enabled[target]!.id;
    select(id);
    listRef.current?.querySelector<HTMLElement>(`[data-tab="${id}"]`)?.focus();
  };

  const tabClass = (active: boolean) =>
    cn(
      'inline-flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40',
      fitted && 'flex-1',
      variant === 'line' &&
        cn(
          vertical ? '-me-px border-e-2 px-4 py-2 justify-start' : '-mb-px border-b-2 px-4 py-2.5',
          active ? 'border-primary text-link' : 'border-transparent text-fg-muted hover:border-border-strong hover:text-fg',
        ),
      variant === 'pills' && cn('rounded-control px-4 py-2', vertical && 'justify-start', active ? 'bg-primary text-on-primary' : 'text-fg-muted hover:bg-surface-muted hover:text-fg'),
      variant === 'enclosed' &&
        cn(
          '-mb-px rounded-t-control border px-4 py-2.5',
          active ? 'border-border border-b-surface bg-surface text-fg' : 'border-transparent text-fg-muted hover:text-fg',
        ),
      variant === 'segmented' && cn('rounded-md px-3 py-1.5', active ? 'bg-surface text-fg shadow-card' : 'text-fg-muted hover:text-fg'),
    );

  return (
    <div className={cn(vertical && 'flex gap-6', className)}>
      <div
        ref={listRef}
        role="tablist"
        aria-orientation={orientation}
        onKeyDown={onKeyDown}
        className={cn(
          'flex',
          vertical ? 'shrink-0 flex-col' : 'overflow-x-auto overflow-y-hidden',
          variant === 'line' && (vertical ? 'border-e border-border' : 'border-b border-border'),
          variant === 'enclosed' && 'border-b border-border',
          variant === 'pills' && 'gap-1',
          variant === 'segmented' && 'inline-flex rounded-control bg-surface-muted p-1',
          variant === 'segmented' && fitted && 'flex w-full',
        )}
      >
        {tabs.map((t) => {
          const active = t.id === selected;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${t.id}`}
              data-tab={t.id}
              aria-selected={active}
              aria-controls={`${baseId}-panel-${t.id}`}
              tabIndex={active ? 0 : -1}
              disabled={t.disabled}
              onClick={() => select(t.id)}
              className={tabClass(active)}
            >
              {t.icon && <Icon name={t.icon} size={17} />}
              {t.label}
              {t.badge !== undefined && (
                <span className={cn('rounded-full px-1.5 text-xs', active && variant === 'pills' ? 'bg-on-primary/20' : 'bg-surface-muted text-fg-muted')}>
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`${baseId}-panel-${t.id}`}
          aria-labelledby={`${baseId}-tab-${t.id}`}
          hidden={t.id !== selected}
          tabIndex={0}
          className={cn('focus-visible:outline-offset-4', !vertical && 'pt-4', vertical && 'min-w-0 flex-1', panelClassName)}
        >
          {t.id === selected && t.content}
        </div>
      ))}
    </div>
  );
}
