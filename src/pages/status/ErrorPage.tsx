import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Input } from '@/components/forms/Input';
import { isRegistered } from '@/configuration/pages';
import { Icon } from '@/icons/Icon';
import { CodeArt, StatusShell } from './StatusShell';

export interface ErrorPageProps {
  code: string;
  title: string;
  message: ReactNode;
  tone?: 'primary' | 'danger' | 'warning' | 'info';
  /** Extra actions under the main ones. */
  extra?: ReactNode;
  search?: boolean;
  primary?: { label: string; to?: string; onClick?: () => void; icon?: string };
}

/** Shared layout for 404, 500, 403 and 401 pages. */
export function ErrorPage({ code, title, message, tone = 'primary', extra, search, primary = { label: 'Back to dashboard', to: '/', icon: 'home' } }: ErrorPageProps) {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  return (
    <StatusShell>
      <div className="w-full max-w-lg text-center">
        <CodeArt code={code} tone={tone} />
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-fg">{title}</h1>
        <p className="mt-3 text-fg-muted">{message}</p>
        {search && isRegistered('/pages/search') && (
          <form
            role="search"
            className="mx-auto mt-6 flex max-w-sm gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (q.trim()) navigate(`/pages/search?q=${encodeURIComponent(q.trim())}`);
            }}
          >
            <Input icon="search" aria-label="Search the site" placeholder="Search pages" value={q} onChange={(e) => setQ(e.target.value)} className="flex-1" />
            <Button type="submit" variant="outline" tone="secondary">Search</Button>
          </form>
        )}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {primary.to ? (
            <Link to={primary.to} className={buttonClass({})}>
              {primary.icon && <Icon name={primary.icon} size={16} />}
              {primary.label}
            </Link>
          ) : (
            <Button icon={primary.icon} onClick={primary.onClick}>{primary.label}</Button>
          )}
          <Button variant="outline" tone="secondary" icon="arrow-left" onClick={() => navigate(-1)}>
            Go back
          </Button>
        </div>
        {extra}
      </div>
    </StatusShell>
  );
}
