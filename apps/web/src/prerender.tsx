// Runs after `vite build`. Writes one HTML file for each page and language into dist/.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router';
import { renderToString } from 'react-dom/server';
import { EXAMPLE } from '@/lib/example';
import { DEFAULTS, gif } from '@/lib/garden';
import { loadI18n, LOCALES, type Locale } from '@/lib/i18n';
import { pageMeta, PAGES, type Page } from '@/lib/page-meta';
import { makeRouter } from './router.ts';

const SITE_URL = (
  process.env.SITE_URL || 'https://zen-garden-banner.helix-code-labs.com'
).replace(/\/+$/, '');

type Manifest = Record<string, { file: string; imports?: string[] }>;

const pathOf = (locale: Locale, page: Page) =>
  (locale === 'en' ? '/' : `/${locale}/`) +
  (page === 'privacy' ? 'privacy/' : '');

const escape = (text: string) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;');

/** Only /assets/ is served beside the pages, and it is kept forever, so names hold a hash. */
function saveAsset(name: string, bytes: Uint8Array) {
  const hash = createHash('sha256').update(bytes).digest('hex').slice(0, 8);
  const path = `/assets/${name.replace('.', `-${hash}.`)}`;
  writeFileSync(`dist${path}`, bytes);
  return path;
}

async function saveAssets() {
  const paths = new Map<string, string>();
  for (const name of ['first-paint.js', 'favicon.svg']) {
    paths.set(`/${name}`, saveAsset(name, readFileSync(`dist/${name}`)));
    rmSync(`dist/${name}`);
  }
  for (const theme of ['light', 'dark'] as const) {
    const still = await gif(EXAMPLE, DEFAULTS, theme, null, 1);
    const name = `example-${theme}.gif`;
    paths.set(`/${name}`, saveAsset(name, still));
  }
  return paths;
}

/** The files the first script asks for, so the browser gets them at the same time. */
function preloads(manifest: Manifest, locale: Locale, page: Page) {
  const route = page === 'home' ? 'index' : page;
  const parts = Object.entries(manifest).filter(
    ([source]) =>
      source.endsWith(`locales/${locale}.po`) ||
      source.includes(`{-$locale}/${route}.tsx?`) ||
      source.includes('{-$locale}/route.tsx?'),
  );
  const files = new Set<string>();
  const add = ({ file, imports = [] }: Manifest[string]) => {
    if (files.has(file)) return;
    files.add(file);
    imports.forEach((source) => add(manifest[source]));
  };
  parts.forEach(([, part]) => add(part));
  return [...files].map((file) => `<link rel="modulepreload" href="/${file}">`);
}

const manifest: Manifest = JSON.parse(
  readFileSync('dist/.vite/manifest.json', 'utf8'),
);
rmSync('dist/.vite', { recursive: true });
const template = readFileSync('dist/index.html', 'utf8');
const assets = await saveAssets();
const withAssets = (html: string) =>
  [...assets].reduce((text, [from, to]) => text.replaceAll(from, to), html);

// The server sends this for an unknown address. The script draws the page.
writeFileSync(
  'dist/404.html',
  withAssets(
    template
      .replace('<!--head-->', '<title>Zen garden banner</title>')
      .replace('<!--app-->', ''),
  ),
);

for (const locale of LOCALES) {
  for (const page of PAGES) {
    const path = pathOf(locale, page);
    const router = makeRouter(createMemoryHistory({ initialEntries: [path] }));
    await router.load();
    const body = renderToString(<RouterProvider router={router} />);
    const { title, description } = pageMeta(await loadI18n(locale), page);
    const head = [
      `<title>${escape(title)}</title>`,
      `<meta name="description" content="${escape(description)}">`,
      `<link rel="canonical" href="${SITE_URL}${path}">`,
      ...LOCALES.map(
        (other) =>
          `<link rel="alternate" hreflang="${other}" href="${SITE_URL}${pathOf(other, page)}">`,
      ),
      `<link rel="alternate" hreflang="x-default" href="${SITE_URL}${pathOf('en', page)}">`,
      ...preloads(manifest, locale, page).filter(
        (link) => !template.includes(link.slice(link.indexOf('href'), -1)),
      ),
    ].join('\n    ');
    const html = template
      .replace('lang="en"', `lang="${locale}"`)
      .replace('<!--head-->', () => head)
      .replace('<!--app-->', () => body);
    mkdirSync(`dist${path}`, { recursive: true });
    writeFileSync(`dist${path}index.html`, withAssets(html));
  }
}
