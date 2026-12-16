import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';

/** Starter page: copy this file to begin a new page. */
export default function BlankPage() {
  return (
    <>
      <PageHeader title="Empty page" description="A clean starting point with the standard page header, breadcrumbs and content card." />
      <section className="grid min-h-80 place-items-center rounded-card border border-dashed border-border-strong bg-surface p-8 text-center">
        <div className="max-w-sm">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-primary-soft text-primary-soft-fg">
            <Icon name="file" size={24} />
          </span>
          <h2 className="mt-4 font-semibold text-fg">Your content goes here</h2>
          <p className="mt-1 text-sm text-fg-muted">
            Copy <code className="font-mono">src/pages/system/BlankPage.tsx</code>, register it in{' '}
            <code className="font-mono">src/configuration/pages.ts</code>, and it appears in the menu, breadcrumbs and command palette.
          </p>
        </div>
      </section>
    </>
  );
}
