# ZEN Garden Banner

Turn a GitHub profile into a zen garden. Each stone is one of your repositories. You get a GIF for light pages and a GIF for dark pages.

Try it with any username. To keep it fresh on your profile, use the GitHub Action below.

**[Open ZEN Garden Banner](https://zen-garden-banner.helix-code-labs.com)**

<a href="https://zen-garden-banner.helix-code-labs.com">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/dark.gif">
  <img alt="Pixel art of a raked zen garden with three groups of stones and falling leaves" src="docs/light.gif">
</picture>
</a>

## Put it on your profile

1. In your [profile repository](https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme) (`USER/USER`), add `.github/workflows/zen-garden.yml`:

   ```yaml
   name: Zen garden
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
           with:
             options: season=autumn&river=true
   ```

2. Open the Actions tab, pick "Zen garden", and press "Run workflow".
3. Add this to your README. Change `USER` to your username.

   ```html
   <picture>
     <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/USER/USER/zen-garden/dark-still.gif">
     <source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/USER/USER/zen-garden/light-still.gif">
     <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/USER/USER/zen-garden/dark.gif">
     <img alt="A zen garden drawn from my GitHub profile" src="https://raw.githubusercontent.com/USER/USER/zen-garden/light.gif">
   </picture>
   ```

The still pictures are for people who turn off motion on their device.

The action saves the pictures on a branch named `zen-garden` and replaces that branch on each run. It stops if the branch is your default branch, or if something else made the branch.

GitHub turns off scheduled workflows after [60 days without activity](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) in a public repository. The last pictures stay. Turn the workflow on again in the Actions tab.

## How to read a garden

| In the garden | From your profile |
|---|---|
| Stones | Public repositories that are not forks and have commits. At most 15, most stars first |
| Stone size | Commits on the default branch, by everyone |
| Stone groups | Main language of the repository |
| Moss | Age of the repository |
| Rings in the sand | Days with a contribution in the last year |
| Rake pattern | Age of the account |
| Falling leaves | Repositories pushed in the last 7 or 90 days |

The five places for stone groups come from the rock garden at Ryoan-ji in Kyoto, after figure 2 of Van Tonder, Lyons and Ejima, [Visual structure of a Japanese Zen garden](https://doi.org/10.1038/419359a) (Nature, 2002).

## Options

Write them as `name=value` with `&` between them.

| Name | Values | Default |
|---|---|---|
| `rake` | `auto`, `line`, `wave`, `katao`, `ajiro`, `seigaiha`, `check` | `auto` |
| `gap` | 9 to 21, space between grooves | `12` |
| `rings` | `auto`, 0 to 9 | `auto` |
| `bg` | `sand`, `github` (same colour as the GitHub page) | `sand` |
| `max` | 1 to 15 stones | `15` |
| `size` | 60 to 150, stone size in percent | `100` |
| `shape` | `rock`, `round` | `rock` |
| `moss` | 0 to 250, percent | `100` |
| `shrub` | `true`, `false` | `true` |
| `cone`, `river`, `checker`, `frame`, `lantern`, `steps` | `true`, `false` | `false` |
| `season` | `spring`, `summer`, `autumn`, `winter` | `summer` |
| `leaves` | 0 to 300, percent | `100` |
| `px` | 2, 3, 4, pixel size | `3` |
| `salt` | Any whole number up to 1000000. Moves the stones | `0` |

`season=autumn&river=true&lantern=true&frame=true` in the dark theme:

![A garden at night with a dry stream, a bridge, a lit lantern and autumn shrubs](docs/autumn.gif)

## The website

`apps/web` is the code of [the website](https://zen-garden-banner.helix-code-labs.com), where you type a username, change the garden, and save it as a GIF or PNG for any use. Pick a size (banner, LinkedIn cover, or post) and a sharpness (1x, 2x, or 3x). The LinkedIn cover is always a PNG at 2x. The Action always makes the 840 x 324 banner. The website is in English, Thai, and Japanese. `server.mjs` sends the page and reads the profile from GitHub. It needs Node 24 and pnpm:

```sh
pnpm install
echo "GITHUB_TOKEN=$(gh auth token)" > .env
pnpm dev
```

Open http://localhost:5173. The server answers only your own machine.

| Command | What it does |
|---|---|
| `pnpm build` | Builds the site into `apps/web/dist` |
| `pnpm check` | Types, lint, format, and all tests without a browser |
| `pnpm test:e2e` | Browser tests on the built site, with a fake GitHub |
| `pnpm --filter @zen/web extract` | Reads new texts into the translation files |

The plan and the reasons are in [specs/website](specs/website/spec.md).

## Limits

- Organization accounts do not work.
- For an account with more than 50 repositories, only the 50 with the most stars are read.

## License

MIT
