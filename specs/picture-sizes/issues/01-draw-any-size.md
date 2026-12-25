# 01. Draw any size

Needs nothing. The cover size is measured.

Bring the "extend" part of the [spike](../../../spikes/picture-sizes/README.md) into `garden.js`. Leave out its "layout" mode. Add the view type to `apps/web/src/lib/garden.ts`.

- `test.mjs` runs without an install, so `garden.js` still imports nothing.
- Save hashes of the GIFs in the [spec](../spec.md) checks from `main` first, and put them in `test.mjs`. Use a profile with several stones and languages.
- `makePng` stretches the picture to 840 x 324 today. It must draw each cell at `c` pixels and let the canvas cut the last cell. Scaling to `w` x `h` would squeeze it.
- The lantern's glow in `frame()` does not follow the garden's new place in the spike. Fix it.

Done when:

- `node test.mjs` passes, with the hashes and the exact size of each GIF at 1x, 2x, and 3x.
- Every size looks right with a full, a small, and an empty profile, and with all objects on.
- The Action makes the same files as before.
- The longest freeze is measured in a browser with the CPU slowed 4 times, for Post with small pixels. In Node it was about 0.5 s. Over 1 second needs a Web Worker, or no small pixels at Post.
