/**
 * Languages. Write English text in the code and wrap it in `t()`:
 *
 *   const { t } = useI18n();
 *   t('Save');  t('Welcome back, {name}', { name });
 *
 * Add a language: copy ta.ts, translate the values, then add it to LANGUAGES
 * and LOADERS below. Text without a translation is shown in English.
 */
import { createStore, useStore } from '@/utilities/store';

export type Lang = 'en' | 'ta' | 'hi' | 'ar';
export type Messages = Record<string, string>;

export interface Language {
  id: Lang;
  /** Name in the language itself, so people can find it. */
  name: string;
  english: string;
  /** Used for dates, numbers and currency. */
  locale: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: Language[] = [
  { id: 'en', name: 'English', english: 'English', locale: 'en-IN', dir: 'ltr' },
  { id: 'ta', name: 'தமிழ்', english: 'Tamil', locale: 'ta-IN', dir: 'ltr' },
  { id: 'hi', name: 'हिन्दी', english: 'Hindi', locale: 'hi-IN', dir: 'ltr' },
  { id: 'ar', name: 'العربية', english: 'Arabic', locale: 'ar-AE', dir: 'rtl' },
];

/** Each language is its own file, loaded when it is first used. */
const LOADERS: Record<Exclude<Lang, 'en'>, () => Promise<{ default: Messages }>> = {
  ta: () => import('./ta'),
  hi: () => import('./hi'),
  ar: () => import('./ar'),
};

export const languageById = (id: Lang) => LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0]!;
const isLang = (v: unknown): v is Lang => LANGUAGES.some((l) => l.id === v);

const choice = createStore<Lang>('en', { key: 'codescrab:language', read: (v) => (isLang(v) ? v : undefined) });
const active = createStore<{ lang: Lang; messages: Messages }>({ lang: 'en', messages: {} });

/** Looks up a text and fills `{name}` placeholders. */
export function translate(messages: Messages, text: string, values?: Record<string, string | number>): string {
  const found = messages[text] ?? text;
  return values ? found.replace(/\{(\w+)\}/g, (all, key: string) => (key in values ? String(values[key]) : all)) : found;
}

/** Loads a language and shows it. The last choice wins when two overlap. */
export async function setLanguage(lang: Lang): Promise<void> {
  choice.set(lang);
  const messages = lang === 'en' ? {} : (await LOADERS[lang]()).default;
  if (choice.get() !== lang) return;
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
  active.set({ lang, messages });
}

/** Loads the stored language. Await it before the first render to avoid a flash of English. */
export const loadStoredLanguage = () => setLanguage(choice.get()).catch(() => undefined);

export function useI18n() {
  const { lang, messages } = useStore(active);
  const { locale, dir } = languageById(lang);
  return {
    lang,
    locale,
    dir,
    t: (text: string, values?: Record<string, string | number>) => translate(messages, text, values),
    number: (v: number, options?: Intl.NumberFormatOptions) => new Intl.NumberFormat(locale, options).format(v),
    currency: (v: number, currency = 'INR') => new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(v),
    date: (d: Date, options: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) => new Intl.DateTimeFormat(locale, options).format(d),
  };
}
