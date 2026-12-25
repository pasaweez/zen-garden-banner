# Build plan and tests

Status: draft for review. The product rules are in [spec.md](spec.md).

Address: `https://zen-garden-banner.helix-code-labs.com`

## Contract between the parts

`GET /api/garden?u=<name>` answers JSON:

- 200: `{ label, age, active, repos: [{ name, stars, commits, born, push, lang }] }`, as `profile.mjs` makes it.
- Error: `{ code, retryAfter? }`. `retryAfter` is in seconds and is also in the `Retry-After` header.

| Status | `code` | When |
|---|---|---|
| 400 | `bad_name` | Not a GitHub username |
| 404 | `not_found` | GitHub does not know it, or it is on the block list |
| 429 | `rate_limited` | This visitor asked too often |
| 503 | `busy` | A limit for all visitors, too many lookups at once, or GitHub said stop |
| 502 | `github_down` | GitHub did not give a good answer |

`GET /health` answers `ok`. Other paths are files from `apps/web/dist`: `/`, `/th/`, `/ja/`, the same with `privacy/`, and `/assets/*`. Anything else is 404. Only GET and HEAD.

Page address: `?u=<name>&o=<options in the format of formatOptions>`.

Settings: `GITHUB_TOKEN`, `HOST` (127.0.0.1), `PORT` (4810), `STATIC_DIR`, `BLOCKED_NAMES`, and `GITHUB_GRAPHQL_URL` for tests.

## Parts

| Lane | Files |
|---|---|
| Server | `server.mjs`, `limits.mjs`, `server.test.mjs` |
| Site | `apps/web/` without `e2e/` |
| Delivery | `apps/web/e2e/`, `Dockerfile`, `.dockerignore`, `.github/workflows/` |

The workspace files and this contract come first, in one commit. The lanes join one at a time.

## Tests

We follow the test pyramid: many small tests, some in the middle, few through the whole system ([Vocke](https://martinfowler.com/articles/practical-test-pyramid.html)). There is no fixed share. Google named 70/20/10 as a first guess and said the mix differs for each team ([Google Testing Blog](https://testing.googleblog.com/2015/04/just-say-no-to-more-end-to-end-tests.html)). [Dodds](https://kentcdodds.com/blog/write-tests) disagrees with the pyramid and wants mostly integration tests, because they give more confidence. We take one rule from him: do not replace our own code with mocks. Only GitHub and the clock are fakes.

| Level | Runs | Covers |
|---|---|---|
| Unit | `node test.mjs`, `node --test`, Vitest | Garden, options, GIF. Limits with a fake clock: each row, IPv6 /64, two visitors, the window end. Address to options and back. Username cleaning. |
| Integration | `node --test`: the real server on a real port with a fake GitHub | Each row of the error table, cache, GitHub stop and restart, headers, path tricks, `//`, block list, logs without names or addresses |
| Integration | Vitest with Testing Library: the real page with router and Lingui, and a fake `fetch` | Draw, each error code as text, options change the address, a late answer does not replace a newer one |
| End to end | Playwright on the built site, the real server, and a fake GitHub. Chromium and WebKit, 1440 and 390 px | Six journeys, below |
| After deploy | A script against the live address | Three languages, one real garden, headers, `/health` |

Journeys:

1. Type a name, see the garden, reload, see the same garden.
2. Change options, switch to Thai, keep the garden and options.
3. Save a GIF and a PNG. The GIF has the same bytes as the one from Node.
4. Unknown name, then a good name.
5. Copy the profile text with the picked options.
6. Keyboard only, reduced motion, and an axe check of each page.

Rules:

- A case is tested at the lowest level that can catch it. A higher level does not repeat it.
- When a high test finds a bug, a lower test for it comes first, then the fix.
- No coverage target. Before review, break five rules by hand; a test must fail for each.

## Reviews, before launch

- Code review: one reader for correctness, one for the visitor's side (phone, languages, accessibility).
- Security review: one reader for the server, token, headers, image, and CI rights.
- Each finding needs a file, a line, and the input that breaks it. We prove it before we fix it.

## Launch

1. CI on `main` runs all tests, then pushes one image to GHCR. A failed test stops the push.
2. The host pins the image by digest. The container has a read-only disk, no extra rights, a normal user, no open port, and a memory limit.
3. The tunnel and DNS get one new name. The old rules are saved first.
4. Undo: put the old rules back and stop the container. No data is lost, because none is stored.
