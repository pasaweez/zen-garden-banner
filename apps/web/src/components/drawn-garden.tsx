import { Trans, useLingui } from '@lingui/react/macro';
import { useEffect, useId, useRef, useState } from 'react';
import { GardenCanvas } from '@/components/garden-canvas';
import { GardenOptions } from '@/components/garden-options';
import { GardenTools } from '@/components/garden-tools';
import { NameForm } from '@/components/name-form';
import { ProfileSteps } from '@/components/profile-steps';
import { SavePanel } from '@/components/save-panel';
import { StatusLine } from '@/components/status-line';
import type { NamedFailure } from '@/hooks/use-profile';
import type { Options, Profile, Repo, Theme } from '@/lib/garden';
import { groundColor } from '@/lib/paint';

type Props = {
  profile: Profile;
  options: Options;
  theme: Theme;
  running: boolean;
  onRunning: (running: boolean) => void;
  onPreview: (options: Options) => void;
  onChange: (options: Options) => void;
  reading?: string;
  failure?: NamedFailure;
  form: Omit<Parameters<typeof NameForm>[0], 'messageId'>;
};

/** After drawing: the whole garden at the top, and everything that changes it below. */
export function DrawnGarden(props: Props) {
  const { profile, options, theme, running, reading, failure, form } = props;
  const { t } = useLingui();
  const messageId = useId();
  const stepsId = useId();
  const [stone, setStone] = useState<Repo>();
  const [stepsOpen, setStepsOpen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const { label } = profile;

  useEffect(() => setStone(undefined), [profile, options, reading, failure]);

  // The sign with the pressed button is gone. Without this, the keyboard starts over.
  useEffect(() => {
    if (document.activeElement === document.body)
      stage.current?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <div
        ref={stage}
        tabIndex={-1}
        className="garden-stage outline-none"
        style={{ background: groundColor(options, theme) }}
      >
        <GardenCanvas
          {...{ profile, options, theme, running }}
          label={t`Zen garden of ${label}`}
          className="garden-frame touch-manipulation"
          onStone={setStone}
        />
      </div>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-x-12 gap-y-1 px-4 pt-3 md:px-6">
        <h1 className="sr-only">
          <Trans>Your GitHub, as a zen garden</Trans>
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
          <div className="w-full md:max-w-100">
            <NameForm {...form} messageId={messageId} />
          </div>
          <GardenTools
            theme={theme}
            running={running}
            onRunning={props.onRunning}
            onMove={() =>
              props.onChange({ ...options, salt: (options.salt + 1) % 1e6 })
            }
          />
        </div>
        <StatusLine
          id={messageId}
          {...{ reading, failure, profile, stone }}
          className="min-h-12 text-sm md:min-h-6"
        />
        <div className="grid grid-cols-1 gap-x-12 gap-y-6 pb-2 md:grid-cols-[minmax(0,1fr)_17.5rem]">
          <GardenOptions
            options={options}
            onPreview={props.onPreview}
            onChange={props.onChange}
          />
          <SavePanel
            {...{ profile, options, stepsOpen, stepsId }}
            onSteps={setStepsOpen}
          />
        </div>
        {stepsOpen && (
          <ProfileSteps id={stepsId} name={label} options={options} />
        )}
      </div>
    </>
  );
}
