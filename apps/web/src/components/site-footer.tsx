import { Trans, useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { localeParam } from '@/lib/i18n';

const SOURCE = 'https://github.com/pasaweez/zen-garden-banner';

export function SiteFooter() {
  const { i18n } = useLingui();
  const link =
    'inline-flex min-h-11 items-center underline underline-offset-4 hover:text-foreground';
  return (
    <footer className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 pt-6 pb-8 text-sm text-muted-foreground md:px-6">
      <p className="mr-auto py-2">
        <Trans>Uses only public GitHub data. Free and open source.</Trans>
      </p>
      <Link
        to="/{-$locale}/privacy/"
        params={{ locale: localeParam(i18n.locale) }}
        className={link}
      >
        <Trans>Privacy</Trans>
      </Link>
      <a href={SOURCE} className={link}>
        <Trans>Source code</Trans>
      </a>
    </footer>
  );
}
