import { COLOR_MODES, type ColorMode } from '@/configuration/theme.config';
import { useTheme } from '@/hooks/useTheme';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const ICONS: Record<ColorMode, string> = {
  light: 'sun',
  dark: 'moon',
  system: 'monitor',
};

/** Segmented light / dark / system control (a radio group). */
export function ModeToggle({ className, showLabels = true }: { className?: string; showLabels?: boolean }) {
  const { mode, setMode } = useTheme();
  return (
    <div
      role="radiogroup"
      aria-label="Appearance mode"
      className={cn('inline-flex rounded-control bg-surface-muted p-1', className)}
      onKeyDown={(e) => {
        const i = COLOR_MODES.findIndex((m) => m.id === mode);
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!step) return;
        e.preventDefault();
        const next = COLOR_MODES[(i + step + COLOR_MODES.length) % COLOR_MODES.length];
        setMode(next.id);
        (e.currentTarget.querySelector(`[data-mode-option="${next.id}"]`) as HTMLElement | null)?.focus();
      }}
    >
      {COLOR_MODES.map(({ id, label }) => {
        const iconName = ICONS[id];
        const selected = id === mode;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={showLabels ? undefined : label}
            tabIndex={selected ? 0 : -1}
            data-mode-option={id}
            onClick={() => setMode(id)}
            className={cn(
              'inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
              selected ? 'bg-surface text-fg shadow-card' : 'text-fg-muted hover:text-fg',
            )}
          >
            <Icon name={iconName} size={15} />
            {showLabels && label}
          </button>
        );
      })}
    </div>
  );
}
