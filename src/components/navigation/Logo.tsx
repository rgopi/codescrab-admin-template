import { Link } from 'react-router-dom';
import { cn } from '@/utilities/cn';

/** CodeScrab brand mark and wordmark. `compact` shows the mark only. */
export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn('flex min-w-0 items-center gap-2.5 rounded-control', className)} aria-label="CodeScrab Admin home">
      <img src="/logo.png" alt="" width={32} height={32} className="size-8 shrink-0 object-contain" />
      {!compact && (
        <span className="truncate text-base font-semibold tracking-tight">
          CodeScrab <span className="font-normal opacity-70">Admin</span>
        </span>
      )}
    </Link>
  );
}
