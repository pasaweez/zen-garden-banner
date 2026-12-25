import type { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { BANNER, type Size } from '@/lib/garden';

export type PictureSize = Size & {
  id: 'banner' | 'linkedin-cover' | 'post';
  name: MessageDescriptor;
  /** LinkedIn makes each cover 1400 wide. From exactly twice that size, the edges stay sharp. */
  onlyScale?: number;
  noGif?: boolean;
};

// Why these sizes: specs/picture-sizes/spec.md
export const SIZES: PictureSize[] = [
  { id: 'banner', name: msg`Banner`, ...BANNER },
  {
    id: 'linkedin-cover',
    name: msg`LinkedIn cover`,
    w: 1400,
    h: 350,
    onlyScale: 2,
    noGif: true,
  },
  { id: 'post', name: msg`Post or link picture`, w: 1200, h: 630 },
];

export const SCALES = [1, 2, 3];
export const DEFAULT_SCALE = 2;
