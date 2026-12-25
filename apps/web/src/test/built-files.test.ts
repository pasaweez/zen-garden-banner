import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { describe, expect, test } from 'vitest';

const DIST = `${import.meta.dirname}/../../dist`;
const built = existsSync(`${DIST}/index.html`);
const SITE =
  process.env.SITE_URL || 'https://zen-garden-banner.helix-code-labs.com';

if (!built)
  console.warn(
    'No dist/ here, so the built files are not tested. Build first.',
  );

const PAGES = [
  ['/', 'en', 'Your GitHub, as a zen garden', 'as a zen garden'],
  ['/th/', 'th', 'GitHub ของคุณในรูปสวนเซน', 'สวนเซน'],
  ['/ja/', 'ja', 'あなたのGitHubを枯山水に', '枯山水'],
  ['/privacy/', 'en', 'What the site reads', 'Privacy'],
  ['/th/privacy/', 'th', 'เว็บนี้อ่านอะไร', 'ความเป็นส่วนตัว'],
  ['/ja/privacy/', 'ja', '取得する情報', 'プライバシー'],
] as const;

const read = (path: string) => readFileSync(`${DIST}${path}index.html`, 'utf8');

describe.skipIf(!built)('built files', () => {
  test.each(PAGES)('%s is in its own language', (path, lang, text, title) => {
    const html = read(path);
    expect(html).toContain(`<html lang="${lang}">`);
    expect(/<title>(.*)<\/title>/.exec(html)?.[1]).toContain(title);
    expect(html).toMatch(/<meta name="description" content="[^"]{20,}">/);
    expect(html.slice(html.indexOf('<body>'))).toContain(text);

    const page = path.replace(/^\/(th|ja)\//, '/');
    expect(html).toContain(`<link rel="canonical" href="${SITE}${path}">`);
    const alternates = [
      ...html.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g),
    ].map(([, code, href]) => [code, href]);
    expect(alternates).toEqual([
      ['en', SITE + page],
      ['th', `${SITE}/th${page}`],
      ['ja', `${SITE}/ja${page}`],
      ['x-default', SITE + page],
    ]);
  });

  test.each(PAGES)('%s fits the Content Security Policy', (path) => {
    const html = read(path);
    const scripts = html.match(/<script[^>]*>[^<]*/g) ?? [];
    expect(scripts.length).toBeGreaterThan(0);
    for (const script of scripts)
      expect(script).toMatch(/^<script [^>]*src="\/assets\/[^"]+"[^>]*>$/);
    expect(html).not.toContain('data:');
  });

  test('beside the pages, all files are in /assets/, and each link leads to one', () => {
    const top = readdirSync(DIST).filter((name) => name.includes('.'));
    expect(top.toSorted()).toEqual(['404.html', 'index.html']);
    for (const [path] of PAGES)
      for (const [, file] of read(path).matchAll(/"(\/assets\/[^"]+)"/g))
        expect(existsSync(DIST + file), file).toBe(true);
  });

  test.each(['/', '/th/', '/ja/'])('the first load of %s is small', (path) => {
    const html = read(path);
    const files = new Set(
      [...html.matchAll(/"(\/assets\/[^"]+\.(?:js|css))"/g)].map(
        ([, file]) => file,
      ),
    );
    const locale = path.replaceAll('/', '') || 'en';
    expect([...files].some((file) => file.includes(`/${locale}-`))).toBe(true);
    const bytes = [...files]
      .map((file) => gzipSync(readFileSync(DIST + file)).length)
      .reduce((sum, size) => sum + size, gzipSync(html).length);
    console.info(`${path} first load: ${(bytes / 1000).toFixed(0)} KB`);
    expect(bytes).toBeLessThan(220_000);
  });
});
