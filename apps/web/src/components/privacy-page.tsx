import { Trans } from '@lingui/react/macro';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { usePageTitle } from '@/hooks/use-page-title';

const ISSUES = 'https://github.com/pasaweez/zen-garden-banner/issues';

export function PrivacyPage() {
  usePageTitle('privacy');
  return (
    <>
      <SiteHeader page="privacy" />
      <main className="mx-auto grid max-w-2xl gap-8 px-4 py-8 md:px-6 md:py-12 [&_h2]:mb-1.5 [&_h2]:text-lg">
        <h1 className="text-3xl">
          <Trans>Privacy</Trans>
        </h1>
        <section>
          <h2>
            <Trans>What the site reads</Trans>
          </h2>
          <p>
            <Trans>
              When someone types a GitHub username, the site reads the public
              data of that profile from GitHub: the name, the age of the
              account, the days with activity, and for each public repository
              its name, stars, commits, dates, and main language.
            </Trans>
          </p>
        </section>
        <section>
          <h2>
            <Trans>How long it stays</Trans>
          </h2>
          <p>
            <Trans>
              The answer from GitHub stays in the memory of the server for up to
              1 hour. Your network address also stays in memory for up to 1
              hour, to limit how often one visitor can ask. Neither is written
              to logs or to disk.
            </Trans>
          </p>
        </section>
        <section>
          <h2>
            <Trans>What stays on your device</Trans>
          </h2>
          <p>
            <Trans>
              Your browser draws the garden and makes the pictures. They are not
              sent to the server. The site sets no cookies of its own and counts
              no visits.
            </Trans>
          </p>
        </section>
        <section>
          <h2>
            <Trans>Who else is involved</Trans>
          </h2>
          <p>
            <Trans>
              Cloudflare delivers this site and processes the network addresses
              of visitors to do so.
            </Trans>
          </p>
        </section>
        <section>
          <h2>
            <Trans>Questions and removal</Trans>
          </h2>
          <p>
            <Trans>
              To ask a question, or to have a username blocked on this site,{' '}
              <a className="underline underline-offset-4" href={ISSUES}>
                open an issue on GitHub
              </a>
              . Issues are public.
            </Trans>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
