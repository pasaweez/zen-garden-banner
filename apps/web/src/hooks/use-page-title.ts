import { useLingui } from '@lingui/react';
import { useEffect } from 'react';
import { pageMeta, type Page } from '@/lib/page-meta';

/** Keeps the title of the browser tab in the language on the screen. */
export function usePageTitle(page: Page) {
  const { i18n } = useLingui();
  useEffect(() => {
    document.title = pageMeta(i18n, page).title;
  }, [i18n, page]);
}
