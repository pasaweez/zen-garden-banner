import { useLayoutEffect, useState } from 'react';
import { DrawnGarden } from '@/components/drawn-garden';
import { HowToRead } from '@/components/how-to-read';
import { OpeningGarden } from '@/components/opening-garden';
import { GardenSign } from '@/components/garden-sign';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { useOptions } from '@/hooks/use-options';
import { usePageTitle } from '@/hooks/use-page-title';
import { useProfile } from '@/hooks/use-profile';
import type { Address } from '@/lib/address';
import { useTheme } from '@/lib/theme';
import { typedEarly } from '@/lib/typed-early';

const wantsMotion = () =>
  !import.meta.env.SSR &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches;

export function GardenPage({ address: { u, o } }: { address: Address }) {
  const theme = useTheme();
  const { options, preview, change } = useOptions(o);
  const { profile, reading, failure, draw } = useProfile(u);
  const [running, setRunning] = useState(wantsMotion);
  const [name, setName] = useState(u ?? typedEarly.name);
  const [nameFrom, setNameFrom] = useState(u);
  const [typing, setTyping] = useState(false);
  usePageTitle('home');

  // The box follows the address: a new garden, or the Back button. A name typed since then stays.
  if (nameFrom !== u) {
    setNameFrom(u);
    if (!typing) setName(u ?? '');
  }

  // From here React decides what shows, not first-paint.js.
  useLayoutEffect(() => {
    document.documentElement.classList.remove('shared');
    typedEarly.name = '';
  }, []);

  const form = {
    name,
    onName: (text: string) => {
      setName(text);
      setTyping(true);
    },
    onDraw: () => {
      setTyping(false);
      void draw(name);
    },
    busy: reading !== undefined,
    invalid: failure !== undefined && reading === undefined,
  };
  const opening = u !== undefined && !profile && !failure;

  return (
    <>
      <SiteHeader page="home" />
      <main>
        {profile && (
          <DrawnGarden
            {...{ profile, options, theme, running, reading, failure, form }}
            onRunning={setRunning}
            onPreview={preview}
            onChange={change}
          />
        )}
        {(opening || import.meta.env.SSR) && <OpeningGarden name={reading} />}
        {!profile && !opening && (
          <GardenSign
            {...{ theme, running, reading, failure, form }}
            onRunning={setRunning}
          />
        )}
        <div className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
          <HowToRead />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
