import type { Profile } from '@/lib/garden';

/** The garden behind the sign. The person and the repositories are invented. */
export const EXAMPLE: Profile = {
  label: 'example',
  age: 7,
  active: 210,
  repos: [
    {
      name: 'moss-path',
      stars: 90,
      commits: 900,
      born: 2600,
      push: 2,
      lang: 'TypeScript',
    },
    {
      name: 'paper-lantern',
      stars: 60,
      commits: 320,
      born: 1900,
      push: 20,
      lang: 'TypeScript',
    },
    {
      name: 'tea-house',
      stars: 41,
      commits: 210,
      born: 1500,
      push: 5,
      lang: 'TypeScript',
    },
    {
      name: 'slow-clock',
      stars: 30,
      commits: 120,
      born: 900,
      push: 60,
      lang: 'TypeScript',
    },
    {
      name: 'rain-chain',
      stars: 22,
      commits: 80,
      born: 700,
      push: 200,
      lang: 'TypeScript',
    },
    {
      name: 'stone-bridge',
      stars: 18,
      commits: 640,
      born: 2100,
      push: 6,
      lang: 'Go',
    },
    {
      name: 'koi-pond',
      stars: 12,
      commits: 150,
      born: 1200,
      push: 33,
      lang: 'Go',
    },
    {
      name: 'wind-bell',
      stars: 9,
      commits: 420,
      born: 800,
      push: 1,
      lang: 'Rust',
    },
  ],
};
