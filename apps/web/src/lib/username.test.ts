import { expect, test } from 'vitest';
import { cleanName, nameKey } from '@/lib/username';

test.each([
  [' octo-cat ', 'octo-cat'],
  ['@octo-cat', 'octo-cat'],
  ['https://github.com/octo-cat', 'octo-cat'],
  ['github.com/octo-cat/some-repo', 'octo-cat'],
  ['https://www.github.com/octo-cat?tab=stars', 'octo-cat'],
  ['123', '123'],
])('%j is the name %j', (typed, name) => {
  expect(cleanName(typed)).toBe(name);
});

test('upper and lower case are the same name', () => {
  expect(nameKey('@Octo-Cat')).toBe(nameKey('octo-cat'));
});
