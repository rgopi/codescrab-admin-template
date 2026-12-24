import { useToast } from '@/components/feedback/Toast';
import { useLayout } from '@/hooks/useLayout';
import { languageById, LANGUAGES, setLanguage, useI18n, type Lang } from '@/i18n';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { NavbarPopover } from './NavbarPopover';

/** Changes the language, and the text direction when the language needs it. */
export function useSwitchLanguage() {
  const { update } = useLayout();
  const { dir } = useI18n();
  const toast = useToast();
  return async (lang: Lang) => {
    try {
      await setLanguage(lang);
      const next = languageById(lang).dir;
      // Keep a direction the person picked by hand unless the languages differ.
      if (next !== dir) update({ direction: next });
    } catch {
      toast.error('The language could not be loaded', 'Check your connection and try again.');
    }
  };
}

/** Navbar button with the list of languages. */
export function LanguageMenu({ triggerClassName }: { triggerClassName?: string }) {
  const { lang, t } = useI18n();
  const change = useSwitchLanguage();
  return (
    <NavbarPopover label={`${t('Language')}: ${languageById(lang).name}`} panelClassName="w-48" triggerClassName={triggerClassName} trigger={<Icon name="translate" />}>
      {(close) => (
        <ul className="p-1.5">
          {LANGUAGES.map((l) => (
            <li key={l.id}>
              <button
                type="button"
                lang={l.id}
                aria-current={l.id === lang ? 'true' : undefined}
                onClick={() => {
                  close();
                  void change(l.id);
                }}
                className={cn('flex w-full items-center justify-between rounded-control px-3 py-2 text-sm hover:bg-surface-muted', l.id === lang ? 'font-semibold text-primary-soft-fg' : 'text-fg')}
              >
                {l.name}
                {l.id === lang && <Icon name="check" size={16} />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </NavbarPopover>
  );
}
