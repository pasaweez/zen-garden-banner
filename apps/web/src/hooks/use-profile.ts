import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { readOptions, writeOptions } from '@/lib/address';
import type { Profile } from '@/lib/garden';
import { fetchProfile, type Failure } from '@/lib/profile-api';
import { cleanName, nameKey } from '@/lib/username';

export type NamedFailure = Failure & { name: string };

/**
 * Loads the profile for the name in the address, or for a name the visitor sends.
 * A sent name goes into the address only when its garden is there.
 */
export function useProfile(u: string | undefined) {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState(new Map<string, Profile>());
  const [latest, setLatest] = useState<Profile>();
  const [reading, setReading] = useState<string>();
  const [failure, setFailure] = useState<NamedFailure>();
  const lastAsk = useRef(0);

  async function read(name: string) {
    const ask = ++lastAsk.current;
    setReading(name);
    const answer = await fetchProfile(name);
    if (ask !== lastAsk.current) return undefined;
    setReading(undefined);
    if ('failure' in answer) {
      setFailure({ ...answer.failure, name });
      return undefined;
    }
    const { profile } = answer;
    setFailure(undefined);
    setProfiles((old) =>
      new Map(old)
        .set(nameKey(name), profile)
        .set(nameKey(profile.label), profile),
    );
    setLatest(profile);
    return profile;
  }

  useEffect(() => {
    setReading(undefined);
    setFailure(undefined);
    if (u && !profiles.has(nameKey(u))) void read(cleanName(u));
    // An answer still on its way belongs to this address, not to the next one or another page.
    return () => void lastAsk.current++;
    // Only a new address starts this. A new profile does not.
    // oxlint-disable-next-line react/exhaustive-deps
  }, [u]);

  async function draw(text: string) {
    const profile = await read(cleanName(text));
    if (!profile) return undefined;
    void navigate({
      to: './',
      // The options may have changed while the name was loading.
      search: ({ o }) => ({
        u: profile.label,
        o: writeOptions({ ...readOptions(o), salt: 0 }),
      }),
      replace: u !== undefined && nameKey(u) === nameKey(profile.label),
      resetScroll: false,
    });
    return profile;
  }

  // While a new name loads or fails, the garden from before stays.
  const profile = u ? (profiles.get(nameKey(u)) ?? latest) : undefined;
  return { profile, reading, failure, draw };
}
