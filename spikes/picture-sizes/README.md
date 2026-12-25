# Spike: other picture sizes and sharper files

This throwaway code answers one question for the [plan](../../specs/picture-sizes/spec.md): how can the renderer make other picture sizes and sharper files? It does not change the app.

Look at `sheet-layout.png` (A beside B) and `sheet-sharpness.png`. Full-size renders are in `out/`.

## Result in short

- Default size and scale give the same GIF bytes as before, in 40 cases: light and dark, 120 and 1 frames at default options; plus 12 and 1 frames with all objects on, `rake=check` in winter, `px=2` and `px=4`. Two profiles each.
- A cropped size works as a GIF: `{w:1201,h:629,c:4}` gives a 1201x629 header, 120 images, no rectangle outside the picture, and frame 0 (decoded with `sips`) looks like the PNG render (`out/crop-frame0.png`, `node "$D/crop.mjs"`).
- A ("extend") keeps the garden as it is and adds sand. The centre matches today's picture cell for cell (0 mismatches of 30,240, without leaves and frame, at 1584x648 and 1080x1080).
- B ("lay out again") spreads the objects over the new canvas. It also lets the art be bigger.

## What changed

`garden.js`: 123 to 127 lines. 24 lines added, 20 removed, in this dense file.

| Part | Lines added / removed | What |
|---|---|---|
| A (includes size and scale) | 16 / 12 | New `view()`: output size, output pixels per cell (`c`), mode. A layout box inside a canvas with a whole-cell offset. Fixes for the offset in shadows, lamp, leaves. Frame drawn on the canvas edges. `rake=check` made safe for negative positions. `gif()` writes the exact size and crops the last cell. |
| B (on top of A) | 8 / 8 | Scale the five stone places, empty-garden centre, river, checker, cone, lantern and step count with the canvas. Keep moss inside the edges. |

How to call: `gif(profile, options, theme, tick, frames, {w, h, c, mode})`. `w`, `h` are output pixels. `c` is output pixels per art cell: 3 is today's look, 6 is 2x. `mode` is `'extend'` or `'layout'`. Leave the last argument out and you get today's picture.

The output scale does not change the art. The art changes only with `px`.

## Art scale used

| Canvas | A | B | Why |
|---|---|---|---|
| 1584x396 | 1x (`c=3`) | 1x | 396 high leaves room for 1x only in A |
| 1200x630 | 1x (`c=3`) | 1x | A could use `c=4` (`out/card-full-extend-c4.png`) |
| 1080x1080 | 1x (`c=3`) | 1x and 2x (`c=6`) | A needs 840 art units of width, so it cannot go to 2x |
| 1080x1920 | 1x (`c=3`) | 1x and 2x (`c=6`) | same |

In A, `c` must be a whole number and the 840x324 garden must fit. So on a 1080 wide canvas A is stuck at 1x.

## A versus B

**A, good**
- The garden is the same one the person already knows. Same places, same shape.
- No seam. Sand, river, and leaves continue to the edges.
- Less code, and nothing to tune per size.

**A, bad**
- On square and tall it is a small band in the middle of a lot of sand. On 1080x1920 it looks mostly empty. A sparse profile looks almost blank.
- Stones are small on a phone, and A cannot make them bigger.
- Checker, steps and shrubs stay in the middle. They no longer sit at the bottom edge next to the wooden frame.

**B, good**
- Uses the whole canvas.
- At 2x art on square and tall with a full profile, stones are large and readable. This is the best square and tall picture here.

**B, bad**
- It is a different garden at each size.
- At 1x on tall, the five groups are far apart with large empty gaps.
- Sparse profiles stay empty in both ways. Two stones cannot fill a tall canvas.
- On tall, the river becomes one long, almost straight curve.
- With all objects on, the steps break into small pieces and the checker is thin. These need tuning.
- **The river overlaps stones.** At 2x art, on square and tall, the moss of the middle-right group sits on the river bank. B needs a rule, for example push the stone places away from the river. This must be solved before B 2x is used with the river on.
- The edge clamp is rough. It worked on these profiles. Other names and `salt` values were not tried.

The cone and the empty garden were rendered once in B at 1080x1080 2x (`out/b2x-cone.png`, `out/b2x-empty.png`) and look right. No object was too hard to move. The river still needs the rule above.

**My view (opinion, not tested with users):** A for wide sizes (LinkedIn cover, link card). B with 2x art for square and tall, after the river rule.

## Sharpness at the LinkedIn cover shape

All four cover 1584x396 with a centre crop, at about the same art scale.

| Version | What you see |
|---|---|
| 1. today's 840x324 stretched smooth (1.89x) | Soft edges on every block. The softness is small but visible when zoomed in (`out/sharp-1.png`). |
| 2. whole 2x, `px=3` | Same art, hard edges. The safe way to be "clearer". |
| 3. `px=2`, 2x | Smaller cells. Thinner grooves, a bit more detail. |
| 4. `px=1`, 2x | Much finer. It no longer looks like the same pixel art. Grooves are hair lines and can get lost on a small screen. |

`px` also sets groove width and leaf size, so `px` is a style choice. It is not a resolution setting. `px=1` is not allowed by `parseOptions` today (range 2 to 4).

The comparison stretches the picture with simple bilinear code. A real site may also recompress the file. That was not tested.

## Numbers

Node v26.15.1, Apple M3, 16 GB. Full profile (15 repos), light theme, 120 frames. Each case 3 times in a new process, median. KB is 1000 bytes. The "all options on" rows mean five objects: river, frame, lantern, steps and checker. The cone is off. "Longest gap" is the longest time between two progress ticks, with the start and the end counted. Peak MB is the whole Node process.

| case | time s | longest gap ms | garden() ms | GIF KB | PNG KB | peak MB |
|---|---|---|---|---|---|---|
| 840x324 1x (today) | 0.19 | 63 | 60 | 108 | 17 | 119 |
| 840x324 2x | 0.52 | 69 | 61 | 246 | 45 | 120 |
| 1584x396 A | 0.48 | 120 | 109 | 213 | 29 | 110 |
| 1584x396 B | 0.46 | 115 | 107 | 213 | 30 | 114 |
| 1584x396 2x (3168x792) A | 1.63 | 129 | 107 | 481 | 78 | 164 |
| 1584x396 2x (3168x792) B | 1.63 | 127 | 107 | 482 | 81 | 164 |
| 1080x1080 A | 1.08 | 203 | 192 | 337 | 38 | 139 |
| 1080x1080 B | 1.19 | 205 | 185 | 340 | 40 | 134 |
| 1080x1080 B art 2x | 0.56 | 72 | 58 | 264 | 47 | 114 |
| 1080x1920 A | 2.03 | 357 | 331 | 514 | 55 | 168 |
| 1080x1920 B | 1.94 | 346 | 337 | 517 | 57 | 167 |
| 1080x1920 B art 2x | 1.20 | 112 | 91 | 407 | 70 | 154 |
| 840x324 all options on | 0.21 | 81 | 72 | 144 | 17 | 106 |
| 1080x1920 A all options on | 2.15 | 465 | 417 | 677 | 63 | 179 |

PNG sizes come from a small writer in `png.mjs` (RGB, no row filter). A browser's `toBlob` will give other sizes.

## Surprises

- GIF files stay small: under 700 KB even at 1080x1920.
- The longest block is before the first tick: `garden()` (up to 417 ms) plus the first frame, 465 ms together. The page would freeze for that long. `one.mjs` runs `garden()` once before the timed `gif()`, so times and gaps come from a warmed-up process. A first click may be slower. Phones and browsers were not measured and are likely slower. A Web Worker would avoid the freeze (not tried).
- Bigger art (`c=6`) is faster than 1x at the same output size, because there are 4 times fewer cells.
- Leaf count must grow with the canvas area, or large canvases look bare.
- Today `makePng` stretches to 840x324. With `px=4` or other sizes that do not divide, this is not a whole-number scale. An export feature should use the output size from `view()`.

## After the spike: real uploads

Three covers were uploaded to LinkedIn. 2800 x 700 came back almost unchanged. The numbers are in the [spec](../../specs/picture-sizes/spec.md#why-the-linkedin-cover-is-2800-x-700). So 1584 x 396, used in the pictures here, is not the size to build.

"Wrong color" means more than 12 levels (RGB distance) from every color the garden uses.

## Not done

- The web app (`paint.ts`, `picture-file.ts`, the UI) and the GitHub Action were not touched.
- Dark GIF timing, browser timing, and upload tests on real sites.
- Safe areas. For example, a profile photo may cover part of a cover picture. Check this against the platform notes, mainly for B, which puts stones near the left edge.

## Run again

```sh
D=spikes/picture-sizes      # from the repo root
git show 3fc3400:garden.js > "$D/garden.orig.js"   # the renderer the spike started from
cp "$D/garden.orig.js" "$D/garden.js" && node "$D/edit.mjs"   # rebuild the changed copy
node "$D/check.mjs"                # identical GIFs, and A's centre
node "$D/crop.mjs"                 # cropped GIF, cone and empty garden in B
node "$D/render.mjs"               # PNGs and both sheets
node "$D/measure.mjs"              # number table, about 1 minute
```
