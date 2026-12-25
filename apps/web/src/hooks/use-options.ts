import { useNavigate } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { readOptions, writeOptions } from '@/lib/address';
import type { Options } from '@/lib/garden';

/**
 * The options live in the address. While a slider moves, or until the address follows,
 * the newer options are kept here. A new address, also from the Back button, ends them.
 */
export function useOptions(o: string | undefined) {
  const navigate = useNavigate();
  const fromAddress = useMemo(() => readOptions(o), [o]);
  const [draft, setDraft] = useState<Options>();
  const [draftFrom, setDraftFrom] = useState(o);
  if (draftFrom !== o) {
    setDraftFrom(o);
    setDraft(undefined);
  }
  const options = (draftFrom === o && draft) || fromAddress;

  const preview = setDraft;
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
