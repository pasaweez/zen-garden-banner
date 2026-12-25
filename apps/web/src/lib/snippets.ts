import { formatOptions, type Options } from '@/lib/garden';

/** The workflow file for the profile repository, with the options on the screen. */
export function workflowText(options: Options) {
  const picked = formatOptions(options);
  const withOptions = picked
    ? `        with:
          options: ${picked}
`
    : '';
  return `name: Zen garden
on:
  workflow_dispatch:
  schedule:
    - cron: '17 3 * * *'
permissions:
  contents: write
jobs:
  draw:
    runs-on: ubuntu-latest
    steps:
      - uses: pasaweez/zen-garden-banner@v1
${withOptions}`;
}

export function readmeText(name: string) {
  const raw = `https://raw.githubusercontent.com/${name}/${name}/zen-garden`;
  return `<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="${raw}/dark-still.gif">
  <source media="(prefers-reduced-motion: reduce)" srcset="${raw}/light-still.gif">
  <source media="(prefers-color-scheme: dark)" srcset="${raw}/dark.gif">
  <img alt="A zen garden drawn from my GitHub profile" src="${raw}/light.gif">
</picture>
`;
}
