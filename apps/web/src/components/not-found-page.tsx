import type { I18n } from '@lingui/core';
import { I18nProvider } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { loadI18n } from '@/lib/i18n';

/** An unknown address has no language, so this page is in English. */
export function NotFoundPage() {
  const [i18n, setI18n] = useState<I18n>();
  useEffect(() => {
    void loadI18n('en').then(setI18n);
  }, []);
  if (!i18n) return null;
  return (
    <I18nProvider i18n={i18n}>
      <main className="mx-auto grid min-h-[80svh] max-w-md content-center gap-3 px-6">
        <h1 className="text-3xl">
          <Trans>Nothing grows here</Trans>
        </h1>
        <p className="text-muted-foreground">
          <Trans>This address has no page.</Trans>
        </p>
        <Link
          to="/{-$locale}/"
          params={{ locale: undefined }}
          className="inline-flex min-h-11 items-center underline underline-offset-4"
        >
          <Trans>Go to the garden</Trans>
        </Link>
      </main>
    </I18nProvider>
  );
}
