import { useState } from 'react';
import { Can } from '@/components/access/Can';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useI18n } from '@/i18n';

/** Sample page: a header, figures, a form and a button only some roles see. Copy it to begin a new page. */
export default function HomePage() {
  const { t, number, currency } = useI18n();
  const toast = useToast();
  const [name, setName] = useState('');
  return (
    <>
      <PageHeader title="Home" description="Your first page. Edit src/pages/HomePage.tsx to begin." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label={t('Orders')} value={number(1284)} change={8.2} icon="shopping-cart" />
        <StatCard label={t('Sales')} value={currency(482500)} change={3.4} icon="rupee" tone="success" />
        <StatCard label={t('Customers')} value={number(362)} change={-1.1} icon="users" tone="info" />
      </div>
      <Card title={t('Profile')} className="max-w-xl">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            toast.success('Saved', 'Send the form to your API here.');
          }}
        >
          <Field label={t('Name')} required>
            <Input value={name} onChange={(e) => setName(e.target.value)} required />
          </Field>
          <Can module="settings" action="edit" fallback={<p className="text-sm text-fg-muted">Your role can view this page but not change it.</p>}>
            <Button type="submit" className="justify-self-start">
              {t('Save')}
            </Button>
          </Can>
        </form>
      </Card>
    </>
  );
}
