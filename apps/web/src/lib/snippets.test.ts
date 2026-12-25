import { expect, test } from 'vitest';
import { DEFAULTS, parseOptions } from '@/lib/garden';
import { readmeText, workflowText } from '@/lib/snippets';

test('the workflow has the picked options, and the Action can read them', () => {
  const picked = { ...DEFAULTS, season: 'winter' as const, frame: true };
  const line = /^ {10}options: (.+)$/m.exec(workflowText(picked));
  expect(parseOptions(line?.[1])).toEqual(picked);
});

test('the workflow has no options part when nothing changed', () => {
  expect(workflowText(DEFAULTS)).not.toContain('with:');
  expect(workflowText(DEFAULTS)).toMatch(/zen-garden-banner@v1\n$/);
});

test('the README text uses the four pictures of this person', () => {
  const pictures = readmeText('octo-cat').match(/https:[^"]+/g);
  const raw = 'https://raw.githubusercontent.com/octo-cat/octo-cat/zen-garden/';
  expect(pictures).toEqual([
    `${raw}dark-still.gif`,
    `${raw}light-still.gif`,
    `${raw}dark.gif`,
    `${raw}light.gif`,
  ]);
});
