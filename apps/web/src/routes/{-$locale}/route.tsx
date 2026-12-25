import { I18nProvider } from '@lingui/react';
import { createFileRoute, notFound, Outlet } from '@tanstack/react-router';
import { useLayoutEffect } from 'react';
import { NotFoundPage } from '@/components/not-found-page';
import { isLocale, loadI18n } from '@/lib/i18n';

export const Route = createFileRoute('/{-$locale}')({
  loader: async ({ params: { locale } }) => {
    if (locale === undefined) return { i18n: await loadI18n('en') };
    if (locale === 'en' || !isLocale(locale)) throw notFound();
    return { i18n: await loadI18n(locale) };
  },
  staleTime: Infinity,
  component: LocaleLayout,
  notFoundComponent: NotFoundPage,
});

function LocaleLayout() {
  const { i18n } = Route.useLoaderData();
  useLayoutEffect(() => {
    document.documentElement.lang = i18n.locale;
  }, [i18n]);
  return (
    <I18nProvider i18n={i18n}>
      <Outlet />
    </I18nProvider>
  );
}
