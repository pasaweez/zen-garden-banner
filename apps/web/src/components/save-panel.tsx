import { Trans, useLingui } from '@lingui/react/macro';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Options, Profile, Theme } from '@/lib/garden';
import {
  canShare,
  download,
  makeFile,
  share,
  type Format,
} from '@/lib/picture-file';

type State =
  | { step: 'idle' | 'failed' }
  | { step: 'making'; done: number }
  | { step: 'ready' | 'share-failed'; file: File };

type Props = {
  profile: Profile;
  options: Options;
  stepsOpen: boolean;
  stepsId: string;
  onSteps: (open: boolean) => void;
};

export function SavePanel(props: Props) {
  const { profile, options, stepsOpen, stepsId, onSteps } = props;
  const [state, setState] = useState<State>({ step: 'idle' });
  const making = state.step === 'making';
  const isMaking = useRef(false);
  const isOld = useRef(false);

  // A file shows the garden from before a change, so Share must not offer it after one.
  useEffect(() => {
    isOld.current = true;
    if (!isMaking.current) setState({ step: 'idle' });
  }, [profile, options]);

  async function save(format: Format, theme: Theme) {
    isMaking.current = true;
    isOld.current = false;
    setState({ step: 'making', done: 0 });
    try {
      const file = await makeFile(format, { profile, options, theme }, (done) =>
        setState({ step: 'making', done }),
      );
      download(file);
      setState(isOld.current ? { step: 'idle' } : { step: 'ready', file });
    } catch {
      setState({ step: 'failed' });
    }
    isMaking.current = false;
  }

  async function shareFile(file: File) {
    if (!(await share(file))) setState({ step: 'share-failed', file });
  }

  const button = (format: Format, theme: Theme) => (
    <Button
      variant="outline"
      className="px-2"
      disabled={making}
      onClick={() => void save(format, theme)}
    >
      <FileKind format={format} theme={theme} />
    </Button>
  );

  return (
    <section className="grid content-start gap-2">
      <h2 className="flex min-h-11 items-center text-lg">
        <Trans>Save</Trans>
      </h2>
      <div className="grid grid-cols-2 gap-2">
        {button('gif', 'light')}
        {button('gif', 'dark')}
        {button('png', 'light')}
        {button('png', 'dark')}
      </div>
      <SaveStatus state={state} />
      {'file' in state && canShare(state.file) && (
        <Button variant="outline" onClick={() => void shareFile(state.file)}>
          <Trans>Share</Trans>
        </Button>
      )}
      <Button
        variant="outline"
        aria-expanded={stepsOpen}
        aria-controls={stepsId}
        onClick={() => onSteps(!stepsOpen)}
      >
        <Trans>Add to my GitHub profile</Trans>
      </Button>
    </section>
  );
}

function FileKind({ format, theme }: { format: Format; theme: Theme }) {
  if (format === 'gif')
    return theme === 'light' ? (
      <Trans>GIF, light</Trans>
    ) : (
      <Trans>GIF, dark</Trans>
    );
  return theme === 'light' ? (
    <Trans>PNG, light</Trans>
  ) : (
    <Trans>PNG, dark</Trans>
  );
}

function SaveStatus({ state }: { state: State }) {
  const { i18n } = useLingui();
  const percent = i18n.number(state.step === 'making' ? state.done : 0, {
    style: 'percent',
    maximumFractionDigits: 0,
  });
  const name = 'file' in state ? state.file.name : '';
  return (
    <output className="text-sm wrap-anywhere text-muted-foreground empty:hidden">
      {state.step === 'making' && <Trans>Drawing {percent}</Trans>}
      {state.step === 'ready' && <Trans>Saved {name}</Trans>}
      {state.step === 'failed' && (
        <Trans>The picture could not be made. Try again.</Trans>
      )}
      {state.step === 'share-failed' && (
        <Trans>
          The browser did not share the file. You can find it in your downloads.
        </Trans>
      )}
    </output>
  );
}
