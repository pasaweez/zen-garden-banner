import { Plural, Trans, useLingui } from '@lingui/react/macro';
import type { NamedFailure } from '@/hooks/use-profile';
import type { Profile, Repo } from '@/lib/garden';
import { agoText, waitText } from '@/lib/time-text';

type Props = {
  id: string;
  reading?: string;
  failure?: NamedFailure;
  profile?: Profile;
  stone?: Repo;
  className?: string;
};

/** One line that says what happens now: reading, a problem, a stone, or the garden. */
export function StatusLine({ id, className = '', ...now }: Props) {
  const failed = now.failure && !now.reading && !now.stone;
  return (
    <output
      id={id}
      className={`block wrap-anywhere ${failed ? 'text-destructive' : 'text-muted-foreground'} ${className}`}
    >
      <Message {...now} />
    </output>
  );
}

function Message({
  reading: name,
  failure,
  profile,
  stone,
}: Omit<Props, 'id' | 'className'>) {
  if (name) return <Trans>Reading {name}</Trans>;
  if (stone) return <StoneText stone={stone} />;
  if (failure) return <FailureText failure={failure} />;
  if (!profile) return null;
  const { label, active } = profile;
  const stones = profile.repos.length;
  if (!stones)
    return (
      <Trans>
        {label} has no public repository with commits yet. This garden waits for
        its first stone.
      </Trans>
    );
  return (
    <Trans>
      {label}: <Plural value={stones} one="# stone" other="# stones" />, active
      on <Plural value={active} one="# day" other="# days" /> in the last year.
      Point at a stone, or tap it, to see its repository.
    </Trans>
  );
}

function StoneText({ stone }: { stone: Repo }) {
  const { t, i18n } = useLingui();
  const { name, commits } = stone;
  const born = agoText(stone.born, i18n.locale);
  const push = agoText(stone.push, i18n.locale);
  // profile.mjs sends this text when GitHub knows no language for a repository.
  const lang = stone.lang === 'no language' ? t`no language` : stone.lang;
  return (
    <Trans>
      {name}: <Plural value={commits} one="# commit" other="# commits" />, made{' '}
      {born}, last push {push}, {lang}
    </Trans>
  );
}

function FailureText({ failure }: { failure: NamedFailure }) {
  const { i18n } = useLingui();
  const { name, code } = failure;
  const wait = waitText(failure.retryAfter, i18n.locale);
  switch (code) {
    case 'bad_name':
      return (
        <Trans>
          A username has only letters, numbers, and single hyphens, up to 39.
        </Trans>
      );
    case 'not_found':
      return (
        <Trans>
          GitHub has no user named "{name}". Organizations do not work.
        </Trans>
      );
    case 'rate_limited':
      return <Trans>You asked many times. Try again {wait}.</Trans>;
    case 'busy':
      return <Trans>Many people draw gardens now. Try again {wait}.</Trans>;
    case 'github_down':
      return <Trans>GitHub did not answer. Try again.</Trans>;
    case 'no_answer':
      return <Trans>The server did not answer. Try again.</Trans>;
  }
}
