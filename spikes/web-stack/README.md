# Can the boilerplate stack and Lingui make this site?

Yes. Run on 2026-12-25 on one Mac, with Node 24 types, Vite 8.4.5, React 19.3.1, TanStack Router 1.171.0, and Lingui 6.13.0. This is throwaway code.

| Question | Result |
|---|---|
| Does Lingui work with Vite 8 and React plugin 6? | Yes, with `lingui({ macroTransform: true })`. No Babel. |
| Does a missing translation stop the build? | Yes, with `failOnMissing: true`. |
| Can one route serve `/`, `/th/`, and `/ja/`, each with its text in the HTML file? | Yes, with `/{-$locale}/` and a small prerender script. |
| Does it hydrate? | No. `hydrateRoot` gave React error 418. `createRoot` gave no errors, but it draws the page again. |
| Does it run under a strict Content Security Policy? | Yes, no errors in Chromium and WebKit. Selects were not opened. |
| Is the GIF the same in Node, Chromium, and WebKit? | Yes, the same SHA-256 start for a small garden. |
| How long does the heaviest garden take? 15 stones, 120 frames, 216 KB | 0.4 s in both browsers. 1.4 s in Chromium with the CPU slowed 4 times, longest freeze 0.55 s. |
| How big is the first load? | 175 KB with gzip, with seven shadcn/ui parts. The current page is 12 KB. |
| What does NestJS cost? | 82 MB of memory when idle, against 36 MB for `server.mjs`. 40 MB of packages. |
| Can NestJS import `profile.mjs` from the root? | Yes, in a pnpm workspace. `node test.mjs` still passes with nothing installed. |

Not tested: limits for separate visitors behind a proxy, a Docker build, real phones, and Safari itself. WebKit here is the Playwright build.

## Run it

```sh
cd web
pnpm install --ignore-workspace
pnpm dlx shadcn@4.21.0 add button input select slider tabs switch toggle-group -y
pnpm run extract
pnpm run build
node check.mjs
node heavy.mjs
```

`api/` was run inside a pnpm workspace with the root package. `web/` was measured with its own copy of `garden.js`; here it imports the one at the root.
