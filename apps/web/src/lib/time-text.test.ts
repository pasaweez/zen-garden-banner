import { expect, test } from 'vitest';
import { agoText, waitText } from '@/lib/time-text';

test.each([
  [0.2, 'in 1 second'],
  [59, 'in 59 seconds'],
  [61, 'in 2 minutes'],
  [3600, 'in 1 hour'],
])('a wait of %d seconds is "%s"', (seconds, text) => {
  expect(waitText(seconds, 'en')).toBe(text);
});

test('the wait is in the language of the page', () => {
  expect(waitText(120, 'th')).toContain('2 นาที');
  expect(waitText(120, 'ja')).toContain('2 分後');
});

test.each([
  [0.4, 'today'],
  [3, '3 days ago'],
  [90, '3 months ago'],
  [1460, '4 years ago'],
])('%d days is "%s"', (days, text) => {
  expect(agoText(days, 'en')).toBe(text);
});
