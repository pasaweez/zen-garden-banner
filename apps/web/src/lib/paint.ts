import { palette, type Garden, type Options, type Theme } from '@/lib/garden';

/** Puts one moment of the garden on a canvas, one canvas pixel for each garden pixel. */
export function paint(
  canvas: HTMLCanvasElement,
  garden: Garden,
  options: Options,
  theme: Theme,
  seconds: number,
) {
  if (canvas.width !== garden.W) canvas.width = garden.W;
  if (canvas.height !== garden.H) canvas.height = garden.H;
  const context = canvas.getContext('2d');
  if (!context) return;
  const colors = palette(theme, options);
  const image = context.createImageData(garden.W, garden.H);
  garden.frame(seconds, theme === 'dark').forEach((slot, i) => {
    image.data.set(colors[slot], i * 4);
    image.data[i * 4 + 3] = 255;
  });
  context.putImageData(image, 0, 0);
}

/** The plain sand color, for the space beside the garden. */
export const groundColor = (options: Options, theme: Theme) =>
  `rgb(${palette(theme, options)[0].join(' ')})`;
