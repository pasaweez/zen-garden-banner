import { Trans } from '@lingui/react/macro';
import type { ReactNode } from 'react';

export function HowToRead() {
  return (
    <section className="border-t pt-6">
      <h2 className="mb-4 text-lg">
        <Trans>How to read a garden</Trans>
      </h2>
      <dl className="grid grid-cols-2 gap-x-8 gap-y-4 md:grid-cols-3 lg:grid-cols-6">
        <Sign
          mark={<Trans>Stone size</Trans>}
          meaning={<Trans>Number of commits</Trans>}
        />
        <Sign
          mark={<Trans>Moss</Trans>}
          meaning={<Trans>Age of the repository</Trans>}
        />
        <Sign
          mark={<Trans>Stone groups</Trans>}
          meaning={<Trans>Main language</Trans>}
        />
        <Sign
          mark={<Trans>Rake pattern</Trans>}
          meaning={<Trans>Age of the account</Trans>}
        />
        <Sign
          mark={<Trans>Rings in the sand</Trans>}
          meaning={<Trans>Days with activity in the last year</Trans>}
        />
        <Sign
          mark={<Trans>Falling leaves</Trans>}
          meaning={<Trans>Repositories with a recent push</Trans>}
        />
      </dl>
    </section>
  );
}

function Sign({ mark, meaning }: { mark: ReactNode; meaning: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold">{mark}</dt>
      <dd className="text-muted-foreground">{meaning}</dd>
    </div>
  );
}
