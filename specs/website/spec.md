# Website: draw and download your garden

Status: accepted by the owner on 2026-12-25.

## Goal

Anyone types a GitHub username, sees the garden, changes it, and saves it as a GIF or PNG for any use. The site is in English, Thai, and Japanese. It works on a phone and a desktop.

The GitHub Action (`v1`) keeps working as it does today.

## Not in this work

- Accounts, saved gardens, a gallery, or a database.
- Picture sizes for other sites. The picture is the 840 x 324 banner. Add a size when someone asks for one. Someone did: see [picture sizes](../picture-sizes/spec.md).
- A server that makes pictures. The browser makes them.

## Decisions by the owner

- React and shadcn/ui.
- Lingui for the three languages. English is the default.
- The stack comes from [react-nestjs-boilerplate](https://github.com/pasaweez/react-nestjs-boilerplate).
- The full-screen layout: the garden is the page.
- One repository for the Action and the website.

## Stack

Versions start from the boilerplate.

| Take | Leave out |
|---|---|
| pnpm workspace, TypeScript, Oxlint, Prettier | Turborepo: there is one package to build |
| Vite, React, TanStack Router, Tailwind, shadcn/ui | TanStack Query and Orval: the site makes one call |
| Vitest, Playwright with axe | NestJS, Prisma, Redis, Better Auth, Socket.IO, webhooks |
| Pinned CI actions, secret scan | The nginx image: the small server sends the files |

New here, not in the boilerplate: Lingui 6 and a prerender step.

### Why there is still a small server

Drawing and saving happen in the browser. One thing cannot: reading the profile. The garden needs the contribution calendar, which comes from GitHub's GraphQL API, and that API needs a token. A token in the page would be public.

So `server.mjs` stays. It has no packages. It sends the built site, answers `GET /api/garden`, and keeps the token.

NestJS was measured for this job: 82 MB of memory when idle against 36 MB, and 40 MB of packages against none ([spike](../../spikes/web-stack/README.md)). It would give one ready limit of the four below. Move to NestJS when the site needs accounts, a database, or many endpoints.

## Folders

```
action.yml action.mjs publish.mjs   the Action
garden.js profile.mjs               shared: draw a garden, read a profile
server.mjs                          sends the site, GET /api/garden, GET /health
test.mjs
apps/web                            React site
```

- The five root files of the Action stay where they are and import no package. `node test.mjs` must pass before any install.
- `apps/web` imports `garden.js` from the root.
- Website changes never move the `v1` tag.
- `index.html` is deleted when the new site does all it does.

## Pages and languages

| Address | Language |
|---|---|
| `/` | English |
| `/th/` | Thai |
| `/ja/` | Japanese. `ja` is the language code, `jp` is the country |

- One route, `/{-$locale}/`. `/en/` and unknown languages give 404.
- No automatic redirect ([Google's advice](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)). The header has three links: `EN`, `ไทย`, `日本語`.
- The garden is in the address: `?u=<username>&o=<options>`. The options use the text format the Action already reads. Changing the language keeps both. Names such as `123` stay text. Bad options fall back to the defaults.
- A new name adds a step to the Back button. An option change does not.
- Lingui reads texts from the code into `.po` files. The build fails when a translation is missing.
- Each page is prerendered with its own text, title, description, `lang`, `hreflang` links, and canonical link. The final domain is a build setting.
- The browser draws the page again with `createRoot` and does not hydrate it. Hydration gave a React error in the spike. The page has a still picture under the canvas, so the first view is not empty before the script runs.
- The API sends error codes, such as `not_found` and `rate_limited`. The page translates them.
- A native speaker checks the Japanese text before launch.

## Layout

Before drawing: an example garden fills the page. A sign in the middle holds the title, the username box, and the button. Here the garden may be cropped, because it is a background.

After drawing:

- The garden goes across the page at the top, never cropped, so it shows the same picture the visitor saves.
- Its height is at most 60 % of the window. On a wide, low window the picture is centered, with plain ground color at the sides. Without this rule, a 1440 px wide window gives a 555 px high garden and pushes the options off the screen.
- The garden stays at the top while the options scroll, when the window is at least 500 px high. In a lower window it scrolls away.
- Below: the username box, light or dark, play or pause, move the stones, then four tabs (Sand, Stones, Objects, Season), and Save.

Look:

- shadcn/ui gives the behavior of tabs, selects, sliders, and switches. Colors, corners, and type come from sand, stone, and moss, not from the shadcn defaults.
- Controls are 44 px high on touch screens. Control borders have a contrast of at least 3:1.
- Thai uses IBM Plex Sans Thai Looped, served from the site. English and Japanese use system fonts.
- With reduced motion on, the garden starts paused.
- Selects are the native ones, so a phone shows its own picker.
- Pointing at or tapping a stone shows its repository, as today.

States:

| State | What the visitor sees |
|---|---|
| Loading | The old garden stays, the button is off, "Reading name" |
| Error | The old garden and the typed name stay, with the message |
| A shared link opens | The layout after drawing, with a loading line, not the sign. A small script file in the head sets this before the page shows |
| A shared link fails | The sign with the name filled in, and the message |
| No repositories | "This garden waits for its first stone" |

The message for an unknown name says that organizations do not work.

## Save

- GIF or PNG, light or dark. The browser makes the file, so it costs the server nothing.
- No Web Worker. The heaviest garden took 0.4 s, and 1.4 s on a CPU slowed 4 times. The longest freeze was 0.55 s. Pausing more often inside `gif()` makes it shorter.
- Save always downloads. A browser that can share files also gets a Share button when the file is ready.
- "Add to my GitHub profile" shows the workflow and the README text, as the current page does.

## API and limits

GitHub gives one account 5,000 points an hour, and one lookup costs 1.

| Limit | Value |
|---|---|
| Garden requests from one visitor. Files have no limit | 60 a minute |
| New lookups from one visitor | 10 a minute, 60 an hour |
| One IPv6 /48, which one customer can hold | 600 requests a minute, 300 new lookups an hour, 3 running |
| New lookups from everyone | 3,000 an hour |
| Lookups running at once | 5, and 2 from one visitor |

- An answer stays in memory for 1 hour, for at most 1,000 names. A timer deletes old ones.
- The limits are counters in memory in `server.mjs`. There is one server process, so no Redis.
- The visitor's address comes from `CF-Connecting-IP`. The server is reachable only through the tunnel. Without this, all visitors share one limit. IPv6 addresses count by /64.
- `/health` has no limit and does not call GitHub.
- GitHub reports a limit with status 200, 403, or 429. The API then stops for the `retry-after` time, else until the reset time when nothing is left, else for 60 s. It still answers from memory.
- A lookup may take 12 s.
- The counters hold visitor addresses in memory for at most 1 hour. They have a maximum size.
- Logs have no usernames, addresses, or tokens.

## Security and privacy

- Content Security Policy: scripts, styles, fonts, and calls only from the site itself. Inline styles are allowed because Radix needs them. The spike ran under this policy with no errors.
- The token can read public data only. It stays on the server.
- A privacy page in three languages, with a contact for removal, and a list of blocked names.

## Checks

See [build-plan.md](build-plan.md).

## Cost

- First load is about 175 KB compressed in the spike, against 12 KB for the current page. Limit for the real site: 220 KB, without the Thai font.
- The container starts with a 128 MB memory limit. Measure it before launch.

## Order

1. [Site in English on your computer](issues/01-english-site.md)
2. [Save and add to profile](issues/02-save.md)
3. [Thai and Japanese](issues/03-languages.md)
4. [Limits and privacy](issues/04-limits-and-privacy.md)
5. [Image and launch](issues/05-launch.md)

## Open, for the owner

- A contact for privacy questions. Until then, the page links to the repository issues.
