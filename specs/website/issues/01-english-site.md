# 01. Site in English on your computer

Set up the workspace and `apps/web`. Vite sends `/api` to `server.mjs` while you work. Build the full-screen page before and after drawing, with all options. Lingui is in from the start: every text goes through it, in English only.

Done when:

- `pnpm dev` opens a page where you can draw any username and change every option.
- The garden and its options are in the address, and a reload brings them back.
- At 1440 x 900 and 390 x 844 the garden and the first options are on the screen together.
- An unknown name shows a message beside the username box.
- `node test.mjs` passes in a clone with nothing installed, and the Action still runs in CI.
