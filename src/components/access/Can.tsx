import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { actionFor, moduleFor, roleById, useCan, useCanOpen, useRole, MODULES, setRole, type Action, type ModuleId } from '@/services/access';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Icon } from '@/icons/Icon';

export interface CanProps {
  /** Module to check, such as "orders". */
  module: ModuleId;
  /** Default "view". */
  action?: Action;
  /** Shown when the role is not allowed. Default nothing. */
  fallback?: ReactNode;
  children: ReactNode;
}

/** Shows its children only when the signed-in role has the permission. */
export function Can({ module, action = 'view', fallback = null, children }: CanProps) {
  return useCan()(module, action) ? children : fallback;
}

/** Wraps every page: a role that may not open the page sees an explanation instead. */
export function PageAccess({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const canOpen = useCanOpen();
  const role = useRole();
  if (canOpen(pathname)) return children;
  const module = MODULES.find((m) => m.id === moduleFor(pathname));
  return (
    <div className="mx-auto grid max-w-lg justify-items-center py-16 text-center" data-access="denied">
      <span className="grid size-16 place-items-center rounded-full bg-warning-soft text-warning-soft-fg">
        <Icon name="lock" size={30} />
      </span>
      <h1 className="mt-5 text-2xl font-bold text-fg">You don't have access to this page</h1>
      <p className="mt-2 text-fg-muted">
        The {roleById(role).name} role needs the "{actionFor(pathname)}" permission for {module?.label.toLowerCase()}. Ask an administrator to change it.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className={buttonClass()}>
          Go to the start page
        </Link>
        <Button variant="outline" onClick={() => setRole('admin')}>
          Switch back to Administrator
        </Button>
      </div>
    </div>
  );
}
