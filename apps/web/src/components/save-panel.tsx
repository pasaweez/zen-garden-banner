import { Trans, useLingui } from '@lingui/react/macro';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Options, Profile, Theme } from '@/lib/garden';
import {
  canShare,
  download,
  makeFile,
  share,
  type Format,
} from '@/lib/picture-file';
import {
  DEFAULT_SCALE,
  SCALES,
  SIZES,
  type PictureSize,
} from '@/lib/picture-size';

type State =
  | { step: 'idle' | 'failed' }
  | { step: 'making'; done: number }
  | { step: 'ready' | 'share-failed'; file: File };

type Props = {
  profile: Profile;
  options: Options;
  size: PictureSize;
  onSize: (size: PictureSize) => void;
  stepsOpen: boolean;
  stepsId: string;
  onSteps: (open: boolean) => void;
};

export function SavePanel(props: Props) {
  const { profile, options, size, onSize, stepsOpen, stepsId, onSteps } = props;
  const [picked, setPicked] = useState(DEFAULT_SCALE);
  const scale = size.onlyScale ?? picked;
  const [state, setState] = useState<State>({ step: 'idle' });
  const making = state.step === 'making';
  const isMaking = useRef(false);
  const isOld = useRef(false);

  // A file shows the garden from before a change, so Share must not offer it after one.
  useEffect(() => {
    isOld.current = true;
    if (!isMaking.current) setState({ step: 'idle' });
  }, [profile, options, size, scale]);

  async function save(format: Format, theme: Theme) {
    isMaking.current = true;
    isOld.current = false;
    setState({ step: 'making', done: 0 });
    try {
      const picture = { profile, options, theme, size, scale };
      const file = await makeFile(format, picture, (done) =>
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
      disabled={making || (format === 'gif' && size.noGif)}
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
      <SizeRow size={size} onSize={onSize} />
      <SharpnessRow size={size} scale={scale} onScale={setPicked} />
      <div className="grid grid-cols-2 gap-2">
        {button('gif', 'light')}
        {button('gif', 'dark')}
        {button('png', 'light')}
        {button('png', 'dark')}
      </div>
      {size.noGif && (
        <output className="text-sm text-muted-foreground">
          <Trans>LinkedIn does not take a GIF as a cover.</Trans>
        </output>
      )}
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

const ROW = 'flex min-h-11 flex-wrap items-center justify-between gap-x-4';

function SizeRow(props: Pick<Props, 'size' | 'onSize'>) {
  const { i18n } = useLingui();
  const id = useId();
  return (
    <div className={ROW}>
      <label htmlFor={id}>
        <Trans>Picture size</Trans>
      </label>
      <div className="min-w-max">
        <NativeSelect
          id={id}
          value={props.size.id}
          onChange={({ target: { value } }) =>
            props.onSize(SIZES.find((size) => size.id === value) ?? SIZES[0])
          }
        >
          {SIZES.map((size) => (
            <NativeSelectOption key={size.id} value={size.id}>
              {i18n._(size.name)}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
    </div>
  );
}

function SharpnessRow(props: {
  size: PictureSize;
  scale: number;
  onScale: (scale: number) => void;
}) {
  const { size, scale, onScale } = props;
  const id = useId();
  const width = size.w * scale;
  const height = size.h * scale;
  return (
    <>
      {!size.onlyScale && (
        <div className={ROW}>
          <span id={id}>
            <Trans>Sharpness</Trans>
          </span>
          <ToggleGroup
            type="single"
            aria-labelledby={id}
            value={String(scale)}
            // A press on the active side sends an empty value. The sharpness stays.
            onValueChange={(value) => value && onScale(Number(value))}
          >
            {SCALES.map((each) => (
              <ToggleGroupItem key={each} value={String(each)}>
                {each}x
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      <output className="text-sm text-muted-foreground">
        <Trans>
          {width} × {height} pixels
        </Trans>
      </output>
    </>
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
