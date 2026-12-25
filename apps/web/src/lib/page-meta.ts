import type { I18n } from '@lingui/core';
import { msg } from '@lingui/core/macro';

export const PAGES = ['home', 'privacy'] as const;
export type Page = (typeof PAGES)[number];

const META = {
  home: {
    title: msg`Zen garden banner: your GitHub, as a zen garden`,
    description: msg`Type a GitHub username and see the profile as a raked zen garden. Change it, then save it as a GIF or PNG for any use. Free and open source.`,
  },
  privacy: {
    title: msg`Privacy: Zen garden banner`,
    description: msg`What this site reads, how long it keeps it, and how to ask for removal.`,
  },
};

export const pageMeta = (i18n: I18n, page: Page) => ({
  title: i18n._(META[page].title),
  description: i18n._(META[page].description),
});
