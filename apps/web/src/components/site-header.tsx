import { useLingui } from '@lingui/react/macro';
import { Link } from '@tanstack/react-router';
import { localeParam, LOCALES } from '@/lib/i18n';
import type { Page } from '@/lib/page-meta';

const NAMES = { en: 'EN', th: 'ไทย', ja: '日本語' };
const PATHS = {
  home: '/{-$locale}/',
  privacy: '/{-$locale}/privacy/',
} as const;

export function SiteHeader({ page }: { page: Page }) {
  const { t, i18n } = useLingui();
  return (
    <header className="flex h-15 items-center justify-between gap-4 px-4 md:px-6">
      <Link
        to="/{-$locale}/"
        params={{ locale: localeParam(i18n.locale) }}
        activeOptions={{ exact: true, includeSearch: false }}
        className="flex min-h-11 items-center gap-2.5 font-semibold"
      >
        <RippleMark />
        <span className="max-sm:sr-only" lang="en">
          ZEN Garden Banner
        </span>
      </Link>
      <nav aria-label={t`Language`} className="flex">
        {LOCALES.map((locale) => (
          <Link
            key={locale}
            to={PATHS[page]}
            params={{ locale: localeParam(locale) }}
            search={true}
            resetScroll={false}
            lang={locale}
            hrefLang={locale}
            activeOptions={{ exact: true, includeSearch: false }}
            data-current={locale === i18n.locale || undefined}
            className="flex min-h-11 min-w-11 items-center justify-center border-b-2 border-transparent px-2.5 text-muted-foreground hover:text-foreground data-current:border-primary data-current:text-foreground"
          >
            {NAMES[locale]}
          </Link>
        ))}
      </nav>
    </header>
  );
}

function RippleMark() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
    >
      <circle cx="13" cy="13" r="12" />
      <circle cx="13" cy="13" r="8" />
      <circle cx="13" cy="13" r="3.5" fill="currentColor" stroke="none" />
    </svg>
  );
}
