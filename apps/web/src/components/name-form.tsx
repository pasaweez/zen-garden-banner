import { Trans, useLingui } from '@lingui/react/macro';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Props = {
  name: string;
  onName: (name: string) => void;
  onDraw: () => void;
  busy: boolean;
  invalid: boolean;
  messageId: string;
};

/** A real GET form, so it also works before the script runs. */
export function NameForm(props: Props) {
  const { t } = useLingui();
  return (
    <form
      method="get"
      className="flex w-full gap-2 max-[380px]:flex-col"
      onSubmit={(event) => {
        event.preventDefault();
        props.onDraw();
      }}
    >
      <Input
        name="u"
        aria-label={t`GitHub username`}
        placeholder={t`GitHub username`}
        aria-invalid={props.invalid}
        aria-describedby={props.messageId}
        value={props.name}
        onChange={(event) => props.onName(event.target.value)}
        required
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      <Button type="submit" disabled={props.busy}>
        <Trans>Draw garden</Trans>
      </Button>
    </form>
  );
}
