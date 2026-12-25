# Picture sizes and sharper files

Status: accepted by the owner on 2026-12-25.

## Goal

A visitor picks a picture size for the place they post it, and how sharp the file is. LinkedIn comes first.

The owner asked for this on 2026-12-25: choose the export size for LinkedIn and other social sites, and make the picture clearer or let people choose the resolution. "Clearer" means the same art with hard edges, not smaller garden pixels (owner, 2026-12-25; version 2 in the [comparison](../../spikes/picture-sizes/sheet-sharpness.png)). The reason: today's picture looked blurry on LinkedIn. The [website spec](../website/spec.md) said to add a size when someone asks for one.

## What visitors get

Two choices in the Save panel, above the four save buttons.

**Size**

| Name | Pixels at 1x | Files | For |
|---|---|---|---|
| Banner (default) | 840 x 324 | GIF, PNG | A GitHub profile |
| LinkedIn cover | 1400 x 350, always saved at 2x: 2800 x 700 | PNG only | The cover of a personal profile. LinkedIn takes JPG or PNG there, and no GIF |
| Post | 1200 x 630 | GIF, PNG | A LinkedIn post, and the picture of a shared link on LinkedIn or Facebook |

**Sharpness**: 1x, 2x, 3x. The default is 2x. The panel shows the result, such as "2400 x 1260 pixels". LinkedIn cover has no choice: it is always 2x. So a saved Banner is 1680 x 648 by default. The Action still makes 840 x 324.

- For LinkedIn cover, the two GIF buttons are off, with one line that says why.
- The garden on the screen changes to the chosen size, so it still shows what the visitor saves.
- File names hold the size and sharpness: `zen-garden-<name>-banner-2x-dark.gif`, `zen-garden-<name>-linkedin-cover-2x-dark.png`.
- A new size or sharpness clears the ready file, as an option change does today.

Sizes and rules come from the [platform notes](../../spikes/picture-sizes/platforms.md). Of 11 export tools, 8 have a scale choice and 3 have platform sizes ([notes](../../spikes/picture-sizes/export-ui.md)).

## Why the LinkedIn cover is 2800 x 700

LinkedIn's help page recommends 1584 x 396. But the file it sends to visitors is a JPEG about 1400 pixels wide. The owner uploaded three covers on 2026-12-25, and we measured the file LinkedIn sent back:

| Upload | LinkedIn sent | Pixels with a wrong color |
|---|---|---|
| 3168 x 792 | 1400 x 349 | 15.1 % |
| 1400 x 350 | 1400 x 350 | 32.3 % |
| 2800 x 700 | 1400 x 350 | 1.8 % |

At 2800 x 700, a garden pixel is 6 pixels wide and becomes exactly 3. At 3168 x 792 it becomes 2.65, so its edges get soft. We do not know why the 1400 x 350 upload was worst. Each size was uploaded once. If covers look soft again, LinkedIn may have changed its size: measure again.

## How it draws

- **More sand, same garden.** The 840 x 324 garden stays whole in the middle. The raked sand and the leaves go on to the edges. Stones are never cropped or stretched. With "Wall and veranda" on, the wall and the veranda move to the edges of the picture, and the other objects stay with the garden.
- **Whole-number cells.** A garden pixel becomes a square of `c` output pixels. `c` is the largest whole number for which the garden fits the size at 1x, times the sharpness. If no whole number of cells fills the size, the last cell is cut. At Post, "Pixel size" therefore also changes how large the garden is: 840, 1120, or 1050 pixels wide for Small, Medium, and Large. A fixed `c` would avoid this, but the default garden would be 840 wide with more empty sand.
- **Sharpness does not change the art.** "Pixel size" in the Season tab still does. It is a style: it also changes the width of the grooves.

`garden()` and `gif()` take one more optional argument, the view: `{ w, h, c }`. Without it, they make the same bytes as today.

Size and sharpness are not garden options. They stay out of `DEF`, `parseOptions`, and `?o=`. `parseOptions` stops on a name it does not know, and "Add to my GitHub profile" copies the options into a workflow that uses `@v1`. A new option there would break that workflow.

The spike has working code: 16 lines added and 12 removed in `garden.js`. Its default GIFs had the same bytes in 40 cases.

## Not in this work

| Left out | Add it when |
|---|---|
| Square and story sizes | The owner wants them. More sand leaves these mostly empty. They need a second layout, and the spike shows the river on top of stones there |
| LinkedIn Page cover, 1512 x 256 | Someone needs it. It is less high than the garden, so it needs a second layout too |
| GitHub social preview, 1280 x 640 | Someone asks. It is one more line in the list |
| X header, 1500 x 500 | Its size is confirmed on X's own page. The research saw only a search summary |
| Typing any width and height | Someone needs a size that is not in the list |
| Sizes in the GitHub Action | Someone asks. GitHub shows the banner |
| Video | A test shows that a GIF does not move in a LinkedIn post, and the owner wants it to |
| Web Worker | A freeze is over 1 second. Measured on this version with the CPU slowed 4 times: 0.99 s at most, for Post at 3x with small pixels and 15 stones. With medium pixels it is 0.41 s |

## Not known yet

- **Is Post sharp on LinkedIn?** Only the cover was measured.
- **Does a GIF move in a LinkedIn post?** No official page says so. The help page also gives a limit of "500 frames or 36,152,320 pixels". If that counts all 120 frames together, Post is over the limit at 1x (90,720,000). Banner fits at 1x (32,659,200) but not at 2x.
- **What does the profile photo hide?** LinkedIn gives no numbers. The largest claim, from a third party, is 568 x 264 at the bottom left. That would hide part of the largest stone group. The garden may need to move to the right.

The cover size is settled. The owner's upload of the two GIFs, and a look at the profile photo, answer the rest.

## Checks

- GIFs without a view have the same bytes before and after: default options, all objects on, checks in winter, and pixel sizes 2 and 4. Light and dark, moving and still.
- `node test.mjs`: for each size at 1x, 2x, and 3x, the GIF header has the exact pixels.
- Site test: LinkedIn cover turns the GIF buttons off, the file name is right, and a new size takes Share away.
- Browser test: the saved PNG of LinkedIn cover is 2800 x 700.
- Look at each size on a desktop and at 320 px wide, in three languages.

## Order

1. The owner uploads test files to LinkedIn. The cover is done. The Banner and Post GIFs at 1x are left.
2. [Draw any size](issues/01-draw-any-size.md)
3. [Choose size and sharpness](issues/02-choose-size.md)
