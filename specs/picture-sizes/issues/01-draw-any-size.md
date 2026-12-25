# 01. Draw any size

Needs nothing.

Bring the "extend" part of the [spike](../../../spikes/picture-sizes/README.md) into `garden.js`. Leave out its "layout" mode. Add the view type to `apps/web/src/lib/garden.ts`.

- `test.mjs` runs without an install, so `garden.js` still imports nothing.
- Keep the bytes of the default GIFs: save their hashes from `main` first, and put them in `test.mjs`.
- `makePng` stretches the picture to 840 x 324 today. It must use the view instead.

Done when:

- `node test.mjs` passes, with the hashes and the exact size of each GIF at 1x and 2x.
- Every size looks right with a full, a small, and an empty profile, and with all objects on.
- The Action makes the same files as before.
