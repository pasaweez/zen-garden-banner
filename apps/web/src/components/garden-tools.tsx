import { Trans, useLingui } from '@lingui/react/macro';
import { PauseIcon, PlayIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import type { Theme } from '@/lib/garden';
import { setTheme } from '@/lib/theme';

type Props = {
  theme: Theme;
  running: boolean;
  onRunning: (running: boolean) => void;
  onMove: () => void;
};

export function GardenTools({ theme, running, onRunning, onMove }: Props) {
  const { t } = useLingui();
  return (
    <div className="flex flex-wrap items-center gap-x-1">
      <ToggleGroup
        type="single"
        aria-label={t`Light or dark`}
        className="mr-1"
        value={theme}
        // A press on the active side sends an empty value. The theme stays.
        onValueChange={(value) => {
          if (value === 'light' || value === 'dark') setTheme(value);
        }}
      >
        <ToggleGroupItem value="light">
          <Trans>Light</Trans>
        </ToggleGroupItem>
        <ToggleGroupItem value="dark">
          <Trans>Dark</Trans>
        </ToggleGroupItem>
      </ToggleGroup>
      <PlayButton running={running} onRunning={onRunning} />
      <Button variant="ghost" onClick={onMove}>
        <Trans>Move the stones</Trans>
      </Button>
    </div>
  );
}

export function PlayButton(props: {
  running: boolean;
  onRunning: (running: boolean) => void;
  variant?: 'ghost' | 'outline';
}) {
  const { running, onRunning, variant = 'ghost' } = props;
  return (
    <Button variant={variant} onClick={() => onRunning(!running)}>
      {running ? (
        <PauseIcon className="max-sm:hidden" aria-hidden="true" />
      ) : (
        <PlayIcon className="max-sm:hidden" aria-hidden="true" />
      )}
      {running ? <Trans>Pause</Trans> : <Trans>Play</Trans>}
    </Button>
  );
}
