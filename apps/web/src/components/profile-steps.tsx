import { Trans, useLingui } from '@lingui/react/macro';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { Options } from '@/lib/garden';
import { readmeText, workflowText } from '@/lib/snippets';

type Props = { id: string; name: string; options: Options };

export function ProfileSteps({ id, name, options }: Props) {
  const { t } = useLingui();
  const section = useRef<HTMLElement>(null);
  // The steps open below the window on most screens.
  useEffect(() => section.current?.scrollIntoView(), []);
  return (
    <section ref={section} id={id} className="mt-4 border-t pt-6">
      <h2 className="mb-3 text-lg">
        <Trans>Add to my GitHub profile</Trans>
      </h2>
      <ol className="grid list-decimal gap-6 pl-5">
        <li className="min-w-0">
          <Trans>
            In your profile repository{' '}
            <strong className="wrap-anywhere">
              {name}/{name}
            </strong>
            , make the file{' '}
            <code className="text-sm wrap-anywhere">
              .github/workflows/zen-garden.yml
            </code>{' '}
            with this text. It has the options you picked.
          </Trans>
          <Snippet label={t`Workflow text`} text={workflowText(options)} />
        </li>
        <li>
          <Trans>
            Open the Actions tab, pick "Zen garden", and press "Run workflow".
            After that it runs once a day. GitHub stops daily runs after 60 days
            with no activity in the repository. You can turn them on again in
            the same place.
          </Trans>
        </li>
        <li className="min-w-0">
          <Trans>Put this in your README.</Trans>
          <Snippet label={t`README text`} text={readmeText(name)} />
        </li>
      </ol>
    </section>
  );
}

function Snippet({ label, text }: { label: string; text: string }) {
  const [result, setResult] = useState<'copied' | 'refused'>();
  const labelId = useId();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult('copied');
    } catch {
      setResult('refused');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult(undefined), 4000);
  }

  return (
    <div className="mt-2 grid gap-2">
      {/* The keyboard needs the focus here to scroll the text sideways. */}
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <section
        id={labelId}
        aria-label={label}
        tabIndex={0}
        className="overflow-x-auto rounded-md border border-input bg-card p-3 text-[13px] leading-normal"
      >
        <pre>{text}</pre>
      </section>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          aria-describedby={labelId}
          onClick={() => void copy()}
        >
          <Trans>Copy</Trans>
        </Button>
        <output className="text-sm text-muted-foreground">
          {result === 'copied' && <Trans>Copied</Trans>}
          {result === 'refused' && <Trans>Select the text and copy it</Trans>}
        </output>
      </div>
    </div>
  );
}
