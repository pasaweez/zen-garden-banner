import {
  garden,
  gif,
  HEIGHT,
  WIDTH,
  type Options,
  type Profile,
  type Theme,
} from '@/lib/garden';
import { paint } from '@/lib/paint';

export type Format = 'gif' | 'png';
export type Picture = { profile: Profile; options: Options; theme: Theme };

const nextTask = () => new Promise<void>((done) => setTimeout(done));

async function makeGif(picture: Picture, onProgress: (done: number) => void) {
  const { profile, options, theme } = picture;
  const bytes = await gif(profile, options, theme, (done) => {
    onProgress(done);
    return nextTask();
  });
  return new Blob([bytes], { type: 'image/gif' });
}

async function makePng({ profile, options, theme }: Picture) {
  const small = document.createElement('canvas');
  paint(small, garden(profile, options), options, theme, 0);
  const full = document.createElement('canvas');
  full.width = WIDTH;
  full.height = HEIGHT;
  const context = full.getContext('2d');
  if (!context) throw new Error('No canvas');
  context.imageSmoothingEnabled = false;
  context.drawImage(small, 0, 0, WIDTH, HEIGHT);
  return new Promise<Blob>((done, fail) =>
    full.toBlob(
      (blob) => (blob ? done(blob) : fail(new Error('No picture'))),
      'image/png',
    ),
  );
}

export async function makeFile(
  format: Format,
  picture: Picture,
  onProgress: (done: number) => void,
) {
  const blob = await (format === 'gif'
    ? makeGif(picture, onProgress)
    : makePng(picture));
  const name = `zen-garden-${picture.profile.label}-${picture.theme}.${format}`;
  return new File([blob], name, { type: blob.type });
}

export function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  // Some browsers read the address after the click, so it lives a little longer.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const canShare = (file: File) =>
  navigator.canShare?.({ files: [file] }) ?? false;

/** False when the browser could not share. A closed share sheet is not an error. */
export async function share(file: File) {
  try {
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError';
  }
}
