import { useEffect, useLayoutEffect, useRef, type PointerEvent } from 'react';
import {
  garden,
  LOOP,
  type Garden,
  type Options,
  type Profile,
  type Repo,
  type Size,
  type Theme,
} from '@/lib/garden';
import { paint } from '@/lib/paint';

const FRAME = 0.1;

type Props = {
  profile: Profile;
  options: Options;
  size?: Size;
  theme: Theme;
  running: boolean;
  label: string;
  className: string;
  onStone?: (stone: Repo | undefined) => void;
};

/** Draws outside React: a new frame changes only the canvas. */
export function GardenCanvas(props: Props) {
  const { profile, options, size, theme, running } = props;
  const { label, className, onStone } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawn = useRef<Garden>(null);
  const seconds = useRef(0);

  useLayoutEffect(() => {
    drawn.current = garden(profile, options, size);
  }, [profile, options, size]);

  useLayoutEffect(() => {
    if (canvas.current && drawn.current)
      paint(canvas.current, drawn.current, options, theme, seconds.current);
  }, [profile, options, size, theme]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      if (document.hidden || !canvas.current || !drawn.current) return;
      seconds.current = (seconds.current + FRAME) % LOOP;
      paint(canvas.current, drawn.current, options, theme, seconds.current);
    }, FRAME * 1000);
    return () => clearInterval(timer);
  }, [running, options, theme]);

  function findStone(event: PointerEvent<HTMLCanvasElement>) {
    const view = drawn.current;
    if (!view || !onStone) return;
    const box = event.currentTarget.getBoundingClientRect();
    const spot = (at: number, size: number, count: number) =>
      Math.min(count - 1, Math.max(0, Math.floor((at / size) * count)));
    const x = spot(event.clientX - box.left, box.width, view.W);
    const y = spot(event.clientY - box.top, box.height, view.H);
    onStone(view.S[view.hit[y * view.W + x]]);
  }

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={`block [image-rendering:pixelated] ${className}`}
      onPointerMove={findStone}
      onPointerDown={findStone}
    />
  );
}
