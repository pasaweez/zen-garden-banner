import {
  DEFAULTS,
  formatOptions,
  parseOptions,
  type Options,
} from '@/lib/garden';

/** `u` is the username and `o` the options, in the text format of the Action. */
export type Address = { u?: string; o?: string };

/** The router reads values as JSON by default. Here `?u=123` must stay text. */
export const parseSearch = (search: string) =>
  Object.fromEntries(new URLSearchParams(search));

export function stringifySearch(search: Record<string, unknown>) {
  const filled = Object.entries(search).filter(([, value]) => value);
  const text = new URLSearchParams(
    filled.map(([key, value]) => [key, String(value)]),
  ).toString();
  return text && `?${text}`;
}

const text = (value: unknown) =>
  typeof value === 'string' && value ? value : undefined;

export const readAddress = (search: Record<string, unknown>): Address => ({
  u: text(search.u),
  o: text(search.o),
});

/** A changed or old link may hold bad options. Then the garden uses the defaults. */
export function readOptions(o?: string): Options {
  try {
    return parseOptions(o);
  } catch {
    return { ...DEFAULTS };
  }
}

export const writeOptions = (options: Options) =>
  formatOptions(options) || undefined;
