import { Link } from 'react-router-dom';
import { Card } from '@/components/cards/Card';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { THIRD_PARTY } from './data';

const OWN = [
  ['Components and layouts', 'src/components, src/layouts'],
  ['Plugins (date picker, charts, data table, editor, Kanban, calendar, file manager…)', 'src/plugins'],
  ['Icon library (1,300+ original icons)', 'src/icons'],
  ['Themes and design tokens', 'src/themes'],
  ['Pages, sample data and documentation', 'src/pages, src/documentation, README.md'],
] as const;

/** The template's own licence status and a summary of everything it includes from others. */
export default function LicensePage() {
  const byLicence = THIRD_PARTY.reduce<Record<string, number>>((m, t) => ({ ...m, [t.licence]: (m[t.licence] ?? 0) + 1 }), {});
  return (
    <>
      <PageHeader title="License" description="What you may do with CodeScrab Admin, and the licences of the parts it includes." breadcrumbs={[{ label: 'Legal' }, { label: 'License' }]} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="grid min-w-0 content-start gap-6">
          <Card title="CodeScrab Admin licence">
            <Alert tone="warning" title="Licence not chosen yet">
              The project owner has not picked a licence for the template’s own code. Until they do, all rights are reserved by the owner. Add the chosen licence as a LICENSE file in the project root and update this page and section 33 of the README.
            </Alert>
            <p className="mt-4 text-sm text-fg">This covers everything written for the template:</p>
            <ul className="mt-2 divide-y divide-border text-sm">
              {OWN.map(([what, where]) => (
                <li key={what} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2">
                  <span className="text-fg">{what}</span>
                  <code className="text-xs text-fg-muted">{where}</code>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Included from others" subtitle="These keep their own licences, whatever licence you choose for the template.">
            <ul className="divide-y divide-border">
              {THIRD_PARTY.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 text-sm">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium text-fg">{t.name}</span> <span className="text-fg-muted">{t.version}</span>
                    <span className="block text-xs text-fg-muted">{t.usedFor}</span>
                  </span>
                  <Badge size="sm" tone={t.kind === 'Bundled data' ? 'info' : t.kind === 'Build tool' ? 'secondary' : 'primary'} variant="soft">{t.kind}</Badge>
                  <Badge size="sm" tone="success" variant="outline">{t.licence}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="grid content-start gap-6">
          <Card title="At a glance">
            <dl className="space-y-2 text-sm">
              {Object.entries(byLicence).map(([l, n]) => (
                <div key={l} className="flex justify-between"><dt className="text-fg-muted">{l}</dt><dd className="font-medium text-fg">{n}</dd></div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-fg-muted">No third-party UI, chart, date picker or icon library is used. MIT and Apache-2.0 allow commercial use as long as the notices are kept.</p>
          </Card>
          <Card title="More">
            <ul className="space-y-3 text-sm">
              <li><Link to="/legal/third-party" className="flex items-center gap-2 font-medium text-link hover:underline"><Icon name="file-text" size={16} /> Third-party notices and full licence texts</Link></li>
              <li><Link to="/legal/updates" className="flex items-center gap-2 font-medium text-link hover:underline"><Icon name="refresh" size={16} /> Third-party updates</Link></li>
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
