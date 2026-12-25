import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import type { Options } from '@/lib/garden';

type KeysOf<Value> = {
  [Key in keyof Options]: Options[Key] extends Value ? Key : never;
}[keyof Options];

type Label = { label: MessageDescriptor };
export type ChoiceField = Label & {
  kind: 'choice';
  key: KeysOf<string> | 'px';
  choices: [value: string | number, name: MessageDescriptor | string][];
};
export type RangeField = Label & {
  kind: 'range';
  key: KeysOf<number>;
  min: number;
  max: number;
  step: number;
  percent?: boolean;
};
export type SwitchField = Label & { kind: 'switch'; key: KeysOf<boolean> };
export type Field = ChoiceField | RangeField | SwitchField;

const fromProfile = msg`From profile`;

const SAND: Field[] = [
  {
    kind: 'choice',
    key: 'rake',
    label: msg`Rake pattern`,
    choices: [
      ['auto', fromProfile],
      ['line', msg`Straight (sazanami)`],
      ['wave', msg`Waves (uneri)`],
      ['katao', msg`Peaked waves (kataonami)`],
      ['ajiro', msg`Zigzag (ajironami)`],
      ['seigaiha', msg`Scales (seigaiha)`],
      ['check', msg`Checks (ichimatsu)`],
    ],
  },
  {
    kind: 'choice',
    key: 'rings',
    label: msg`Rings at stones`,
    choices: [
      ['auto', fromProfile],
      ...['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
        (count): [string, string] => [count, count],
      ),
    ],
  },
  {
    kind: 'range',
    key: 'gap',
    label: msg`Groove gap`,
    min: 9,
    max: 21,
    step: 3,
  },
  {
    kind: 'choice',
    key: 'bg',
    label: msg`Ground`,
    choices: [
      ['sand', msg`Sand color`],
      ['github', msg`GitHub page`],
    ],
  },
];

const STONES: Field[] = [
  {
    kind: 'range',
    key: 'max',
    label: msg`Most stones`,
    min: 1,
    max: 15,
    step: 1,
  },
  {
    kind: 'range',
    key: 'size',
    label: msg`Stone size`,
    min: 60,
    max: 150,
    step: 10,
    percent: true,
  },
  {
    kind: 'choice',
    key: 'shape',
    label: msg`Stone shape`,
    choices: [
      ['rock', msg`Sharp`],
      ['round', msg`Round`],
    ],
  },
  {
    kind: 'range',
    key: 'moss',
    label: msg`Moss`,
    min: 0,
    max: 250,
    step: 25,
    percent: true,
  },
];

const OBJECTS: Field[] = [
  { kind: 'switch', key: 'shrub', label: msg`Clipped shrubs` },
  { kind: 'switch', key: 'cone', label: msg`Sand cone` },
  { kind: 'switch', key: 'river', label: msg`Dry stream and bridge` },
  { kind: 'switch', key: 'checker', label: msg`Stone checkerboard` },
  { kind: 'switch', key: 'frame', label: msg`Wall and veranda` },
  { kind: 'switch', key: 'lantern', label: msg`Stone lantern` },
  { kind: 'switch', key: 'steps', label: msg`Stepping stones` },
];

const SEASON: Field[] = [
  {
    kind: 'choice',
    key: 'season',
    label: msg`Season`,
    choices: [
      ['spring', msg`Spring`],
      ['summer', msg`Summer`],
      ['autumn', msg`Autumn`],
      ['winter', msg`Winter`],
    ],
  },
  {
    kind: 'range',
    key: 'leaves',
    label: msg`Leaves or snow`,
    min: 0,
    max: 300,
    step: 25,
    percent: true,
  },
  {
    kind: 'choice',
    key: 'px',
    label: msg`Pixel size`,
    choices: [
      [2, msg`Small`],
      [3, msg`Medium`],
      [4, msg`Large`],
    ],
  },
];

export const TABS = [
  { id: 'sand', name: msg`Sand`, fields: SAND },
  { id: 'stones', name: msg`Stones`, fields: STONES },
  { id: 'objects', name: msg`Objects`, fields: OBJECTS },
  { id: 'season', name: msg`Season`, fields: SEASON },
];
