import { setupI18n, type I18n } from '@lingui/core';

export const LOCALES = ['en', 'th', 'ja'] as const;
export type Locale = (typeof LOCALES)[number];

export const isLocale = (text: string): text is Locale =>
  (LOCALES as readonly string[]).includes(text);

/** English has no language part in its address, so its parameter is `undefined`. */
export const localeParam = (locale: string) =>
  locale === 'en' ? undefined : locale;

const loaded = new Map<Locale, I18n>();

export async function loadI18n(locale: Locale): Promise<I18n> {
  const ready = loaded.get(locale);
  if (ready) return ready;
  const { messages } = await import(`../locales/${locale}.po`);
  const i18n = setupI18n({ locale, messages: { [locale]: messages } });
  loaded.set(locale, i18n);
  return i18n;
}
