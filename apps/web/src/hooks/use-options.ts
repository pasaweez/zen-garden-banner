import { useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { readOptions, writeOptions } from '@/lib/address';
import type { Options } from '@/lib/garden';

/**
 * The options live in the address. While a slider moves, or until the address follows,
 * the newer options are kept here, tied to the address they started from.
 */
export function useOptions(o: string | undefined) {
  const navigate = useNavigate();
  const fromAddress = useMemo(() => readOptions(o), [o]);
  const [draft, setDraft] = useState<{ from?: string; options: Options }>();
  const options = draft && draft.from === o ? draft.options : fromAddress;

  const preview = (next: Options) => setDraft({ from: o, options: next });
  const change = (next: Options) => {
    preview(next);
    void navigate({
      to: './',
      search: (old) => ({ ...old, o: writeOptions(next) }),
      replace: true,
      resetScroll: false,
    });
  };
  return { options, preview, change };
}
