// Types for the shared files at the root. They stay plain JavaScript, because the Action runs them without a build.
import * as shared from '../../../../garden.js';

export type Repo = {
  name: string;
  stars: number;
  commits: number;
  born: number;
  push: number;
  lang: string;
};
export type Profile = {
  label: string;
  age: number;
  active: number;
  repos: Repo[];
};
export type Theme = 'light' | 'dark';
export type Options = {
  rake: 'auto' | 'line' | 'wave' | 'katao' | 'ajiro' | 'seigaiha' | 'check';
  gap: number;
  rings: string;
  max: number;
  size: number;
  shape: 'rock' | 'round';
  moss: number;
  shrub: boolean;
  cone: boolean;
  river: boolean;
  lantern: boolean;
  steps: boolean;
  checker: boolean;
  frame: boolean;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  leaves: number;
  bg: 'sand' | 'github';
  px: number;
  salt: number;
};
/** Output pixels at 1x. */
export type Size = { w: number; h: number };
/** W and H are in garden pixels. `hit` holds the index into `S` of the stone at each pixel, or -1. */
export type Garden = {
  W: number;
  H: number;
  px: number;
  S: Repo[];
  hit: Int8Array;
  frame(seconds: number, dark: boolean, reuse?: Uint8Array | null): Uint8Array;
};

export const LOOP: number = shared.LOOP;
export const BANNER: Size = shared.BANNER;
export const DEFAULTS = shared.DEF as Options;
export const garden = shared.garden as unknown as (
  profile: Profile,
  options: Options,
  size?: Size,
) => Garden;
/** `c` is the output pixels for one garden pixel at 1x. The last garden pixel may be cut. */
export const view = shared.view as unknown as (
  options: Options,
  size: Size,
) => { c: number; W: number; H: number };
export const palette = shared.palette as unknown as (
  theme: Theme,
  options: Options,
) => number[][];
export const gif = shared.gif as unknown as (
  profile: Profile,
  options: Options,
  theme: Theme,
  tick?: ((done: number) => Promise<void>) | null,
  frames?: number,
  size?: Size,
  scale?: number,
) => Promise<Uint8Array<ArrayBuffer>>;
/** Throws on a name or value it does not know. */
export const parseOptions = shared.parseOptions as unknown as (
  text?: string,
) => Options;
export const formatOptions = shared.formatOptions as unknown as (
  options: Options,
) => string;
