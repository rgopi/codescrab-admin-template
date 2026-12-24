import { Badge } from '@/components/feedback/Feedback';
import { Card } from '@/components/cards/Card';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Button } from '@/components/buttons/Button';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { LANGUAGES, useI18n } from '@/i18n';
import { useSwitchLanguage } from '@/layouts/components/LanguageMenu';
import { cn } from '@/utilities/cn';
import { InfoList } from '../ecommerce/shared';

const USE = `import { useI18n } from '@/i18n';

const { t, currency, date } = useI18n();

<h2>{t('Welcome back, {name}', { name: 'Gopi' })}</h2>
<p>{currency(48250)}</p>
<p>{date(new Date())}</p>`;

const ADD = `// src/i18n/fr.ts
export default {
  'Dashboards': 'Tableaux de bord',
  'Save': 'Enregistrer',
} satisfies Record<string, string>;

// src/i18n/index.ts: add 'fr' to Lang, then
{ id: 'fr', name: 'Français', english: 'French', locale: 'fr-FR', dir: 'ltr' },
fr: () => import('./fr'),`;

export default function LanguagesPage() {
  const { t, lang, currency, number, date } = useI18n();
  const change = useSwitchLanguage();
  return (
    <>
      <PageHeader title="Languages" description="Choose the language of the menus, page titles and common labels." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {LANGUAGES.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={l.id === lang}
            onClick={() => void change(l.id)}
            className={cn('rounded-card border p-4 text-start transition', l.id === lang ? 'border-primary bg-primary-soft' : 'border-border bg-surface hover:border-border-strong')}
          >
            <span className="flex items-center justify-between gap-2">
              <span lang={l.id} className="text-lg font-semibold text-fg">
                {l.name}
              </span>
              {l.dir === 'rtl' && <Badge tone="info" size="sm">RTL</Badge>}
            </span>
            <span className="mt-1 block text-sm text-fg-muted">
              {l.english} · {l.locale}
            </span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card title={t('Translated example')} subtitle={t('Welcome back, {name}', { name: 'Gopi' })}>
          <p className="mb-4 text-sm text-fg-muted">{t('You have {count} new orders today.', { count: number(24) })}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t('Name')}>
              <Input defaultValue="Gopi Ram" />
            </Field>
            <Field label={t('Email address')}>
              <Input type="email" defaultValue="gopi@yourdomain.com" />
            </Field>
          </div>
          <div className="mt-4 flex gap-2">
            <Button>{t('Save')}</Button>
            <Button variant="ghost" tone="secondary">
              {t('Cancel')}
            </Button>
          </div>
          <InfoList
            className="mt-6 border-t border-border pt-4"
            items={[
              [t('Number'), number(1234567.89)],
              [t('Currency'), currency(48250)],
              [t('Percentage'), number(0.186, { style: 'percent', maximumFractionDigits: 1 })],
              [t('Date'), date(new Date())],
            ]}
          />
        </Card>
        <div className="grid grid-cols-[minmax(0,1fr)] content-start gap-6">
          <CodeBlock title="Use a translation" code={USE} />
          <CodeBlock title="Add a language" code={ADD} language="ts" />
          <p className="text-sm text-fg-muted">
            The menus, page titles and shared controls are translated. Text inside the sample pages stays in English until you add it to the dictionaries. Ask a native speaker to review the sample translations before you publish.
          </p>
        </div>
      </div>
    </>
  );
}
