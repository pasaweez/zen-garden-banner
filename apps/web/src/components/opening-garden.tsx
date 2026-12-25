import { Trans } from '@lingui/react/macro';

/** A shared link opens: the place of the garden, with a line that says what happens. */
export function OpeningGarden({ name }: { name?: string }) {
  return (
    <div
      className={
        import.meta.env.SSR ? 'shared-link-only bg-ground' : 'bg-ground'
      }
    >
      <div className="garden-frame grid place-items-center px-4">
        <output className="rounded-md bg-background px-4 py-2">
          {name ? (
            <Trans>Reading {name}</Trans>
          ) : (
            <Trans>Reading the profile</Trans>
          )}
        </output>
      </div>
      <div className="min-h-[40svh] bg-background" />
    </div>
  );
}
