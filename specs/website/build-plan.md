# Build plan and tests

Status: accepted by the owner on 2026-12-25, after a debate between reviewers with three angles. The product rules are in [spec.md](spec.md).

Address: `https://zen-garden-banner.helix-code-labs.com`

## Contract between the parts

`GET /api/garden?u=<name>` answers JSON:

- 200: `{ label, age, active, repos: [{ name, stars, commits, born, push, lang }] }`, as `profile.mjs` makes it.
- Error: `{ code, retryAfter? }`. `retryAfter` is in seconds and is also in the `Retry-After` header.

| Status | `code` | When |
|---|---|---|
| 400 | `bad_name` | Not a GitHub username |
| 404 | `not_found` | GitHub does not know it, or it is on the block list |
| 429 | `rate_limited` | This visitor asked too often, or has 2 lookups running |
| 503 | `busy` | A limit for all visitors, too many lookups at once, or GitHub said stop |
| 502 | `github_down` | GitHub did not give a good answer |

`GET /health` answers `ok`. Other paths are files from `apps/web/dist`: `/`, `/th/`, `/ja/`, the same with `privacy/`, and `/assets/*`. Anything else is 404. Only GET and HEAD.

- The server reads the site into memory at start and serves exact names only, so no request path touches the disk.
- `server.mjs` exports a function that takes the clock, the GitHub timeout, and a log function, so tests do not wait. It listens only when it is the main file.
- Without `CF-Connecting-IP`, the visitor is the socket address.
- Any unexpected error in a request gives 500 and the process goes on.

Headers:

| On | Header |
|---|---|
| All | `Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'` |
| All | `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Strict-Transport-Security: max-age=31536000` |
| Pages | `Cache-Control: no-cache, no-transform`. Without `no-transform`, Cloudflare adds a script |
| `/assets/*` | `public, max-age=31536000, immutable` |
| API | `no-store` |

`X-Forwarded-Proto: http` gets a 301 to https. Request and header timeouts are 10 s.

Page address: `?u=<name>&o=<options in the format of formatOptions>`.

Settings: `GITHUB_TOKEN`, `HOST` (127.0.0.1), `PORT` (4810), `STATIC_DIR`, `BLOCKED_NAMES`, `NOINDEX` (`1` sends `X-Robots-Tag: noindex`), and `GITHUB_GRAPHQL_URL` for tests.

## Parts

| Builder | Files |
|---|---|
| Server | `server.mjs`, `cache.mjs`, `limits.mjs`, `profile.mjs`, `server.test.mjs` |
| Site | `apps/web/`, then the browser tests, the image, and CI |

The workspace files and this contract come first, in one commit.

## Tests

We follow the test pyramid: many small tests, some in the middle, few through the whole system ([Vocke](https://martinfowler.com/articles/practical-test-pyramid.html)). There is no fixed share. Google named 70/20/10 as a first guess and said the mix differs for each team ([Google Testing Blog](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html)). [Dodds](https://kentcdodds.com/blog/write-tests) disagrees with the pyramid and wants mostly integration tests, because they give more confidence. We take one rule from him: do not replace our own code with mocks. Only GitHub and the clock are fakes.

| Level | Runs | Covers |
|---|---|---|
| Unit | `node test.mjs`, `node --test`, Vitest | Garden, options, GIF. Limits with a fake clock: each row, IPv6 /64, two visitors, the window end. Address to options and back. Username cleaning. |
| Integration | `node --test`: the real server on a real port with a fake GitHub | Each row of the error table, cache, GitHub stop and restart, headers, path tricks, `//`, block list, logs without names or addresses |
| Integration | Vitest with Testing Library: the real page with router and Lingui, and a fake `fetch` | Draw, each error code as text, options change the address, a late answer does not replace a newer one, a shared link that loads or fails, no repositories, the Back button, a paused start with reduced motion |
| Built files | `node --test` on `apps/web/dist` | Each language file has its own text, title, `lang`, `hreflang`, and canonical link. The first load is under 220 KB |
| End to end | Playwright on the built image with a fake GitHub. Chromium at 1440 px and WebKit at 390 px | Four journeys, below |
| After deploy | A script against the live address | Three languages, one real garden, headers |

Journeys, 8 runs in all:

1. Type a name, see the garden, change options, reload, and see the same garden.
2. Switch to Thai and Japanese and keep the garden. Nothing is wider than the screen. The garden and the first option are on the screen together. In a window 450 px high the garden scrolls away.
3. Save a GIF and a PNG. The GIF has the same bytes as the one Node makes from the same JSON.
4. Keyboard only, with an axe check of each page, and no error in the console under the real headers.

Each test sends its own `CF-Connecting-IP`, so the limits do not mix. Pictures are compared with reduced motion on. Error texts, the profile text, the clipboard, and the share sheet are tested in Testing Library.

Rules:

- A case is tested at the lowest level that can catch it. A higher level does not repeat it.
- When a high test finds a bug, a lower test for it comes first, then the fix.
- No coverage target. Before review, break five rules by hand; a test must fail for each.

## Reviews, before launch

- Code review: one reader for correctness, one for the visitor's side (phone, languages, accessibility).
- Security review: one reader for the server, token, headers, image, and CI rights.
- Each finding needs a file, a line, and the input that breaks it. We prove it before we fix it.

## Launch

1. CI has read-only rights. Only the job that runs our own Action may write to the repository, and it installs no packages. Only the publish job on `main` may write packages. It pushes the image from the build job. The browser tests run npm code, so they get a copy.
2. The host pins the image by digest. The container has a read-only disk, no extra rights, a normal user, no open port, and a memory limit.
3. The tunnel and DNS get one new name. The old rules are saved first.
4. The site goes up with `NOINDEX=1` first, for the owner to check. `noindex` goes away after the owner says yes. A native check of the Japanese and a test on real phones come before that.
5. Undo: put the old rules back and stop the container. No data is lost, because none is stored.
