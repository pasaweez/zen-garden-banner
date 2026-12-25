import { expect, test } from 'vitest';
import {
  parseSearch,
  readAddress,
  readOptions,
  stringifySearch,
  writeOptions,
} from '@/lib/address';
import { DEFAULTS } from '@/lib/garden';

test('options go to the address and come back the same', () => {
  const options = {
    ...DEFAULTS,
    season: 'autumn' as const,
    river: true,
    rings: '4',
    px: 2,
    salt: 7,
  };
  const address = { u: 'octo-cat', o: writeOptions(options) };
  const back = readAddress(parseSearch(stringifySearch(address)));
  expect(back.u).toBe('octo-cat');
  expect(readOptions(back.o)).toEqual(options);
});

test('a name made of digits stays text', () => {
  expect(readAddress(parseSearch('?u=123'))).toEqual({ u: '123' });
});

test('default options and an empty name leave the address clean', () => {
  expect(stringifySearch({ u: '', o: writeOptions(DEFAULTS) })).toBe('');
});

test.each(['season=monsoon', 'px=99', 'nothing=1', '%%%'])(
  'bad options %j give the defaults',
  (o) => {
    expect(readOptions(o)).toEqual(DEFAULTS);
  },
);
