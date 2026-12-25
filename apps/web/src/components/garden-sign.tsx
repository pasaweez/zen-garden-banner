import { Trans, useLingui } from '@lingui/react/macro';
import { useId } from 'react';
import { GardenCanvas } from '@/components/garden-canvas';
import { PlayButton } from '@/components/garden-tools';
import { NameForm } from '@/components/name-form';
import { StatusLine } from '@/components/status-line';
import type { NamedFailure } from '@/hooks/use-profile';
import { EXAMPLE } from '@/lib/example';
import { DEFAULTS, type Theme } from '@/lib/garden';

type Props = {
  theme: Theme;
  running: boolean;
  onRunning: (running: boolean) => void;
  reading?: string;
  failure?: NamedFailure;
  form: Omit<Parameters<typeof NameForm>[0], 'messageId'>;
};

const FILL =
  'absolute inset-0 size-full object-cover object-[31%_50%] sm:object-[12%_50%]';

/** Before drawing: an example garden fills the window, with a sign in the middle. */
export function GardenSign(props: Props) {
  const { theme, running, onRunning, reading, failure, form } = props;
  const { t } = useLingui();
  const messageId = useId();
  return (
    <div className="before-drawing relative grid min-h-[calc(100svh-3.75rem)] place-items-center overflow-hidden bg-ground px-4 py-6">
      {import.meta.env.SSR ? (
        <picture>
          <source
            media="(prefers-color-scheme: dark)"
            srcSet="/example-dark.gif"
          />
          <img
            src="/example-light.gif"
            alt=""
            className={`${FILL} [image-rendering:pixelated]`}
          />
        </picture>
      ) : (
        <GardenCanvas
          profile={EXAMPLE}
          options={DEFAULTS}
          theme={theme}
          running={running}
          label={t`An example garden`}
          className={FILL}
        />
      )}
      <div className="relative grid w-full max-w-140 gap-3 rounded-md bg-background p-5 ring-1 ring-input sm:px-7 sm:py-6">
        <h1 className="text-[1.75rem] leading-snug">
          <Trans>Your GitHub, as a zen garden</Trans>
        </h1>
        <p className="text-muted-foreground">
          <Trans>
            Every stone is one of your repositories. Rake the sand, pick a
            season, then save it as a picture for any place you like.
          </Trans>
        </p>
        <NameForm {...form} messageId={messageId} />
        <StatusLine
          id={messageId}
          reading={reading}
          failure={failure}
          className="empty:hidden"
        />
      </div>
      {!import.meta.env.SSR && (
        <div className="absolute right-4 bottom-4">
          <PlayButton
            variant="outline"
            running={running}
            onRunning={onRunning}
          />
        </div>
      )}
    </div>
  );
}
