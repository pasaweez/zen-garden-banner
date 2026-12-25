# How other tools offer picture size and sharpness

All fetches: 2026-12-25. Findings only, no design.

Marks:
- [code] raw source file, read by search for the relevant lines (not the whole app).
- [page] live page read through a summarizing fetch. Quotes are what that fetch returned, not checked against raw HTML.
- [snippet] search-result summary only. The page was not opened.
- [mine] my own reading.

## Counts (11 tools)

Tools: ray.so, Carbon, Excalidraw, tldraw, Piskel, a GitHub header generator (leviarista), Figma, Canva, Aseprite, Pika (screenshot beautifier), GitHub Unwrapped. The groups overlap: one tool can have several. "Unknown" means I did not see the full option list.

| Choice | Have | Do not | Unknown |
|---|---|---|---|
| Platform presets | 3: Pika, Canva [snippet], Unwrapped (one: Instagram story) | 6: ray.so, Carbon, Excalidraw, tldraw, Piskel, header gen | 2: Figma, Aseprite |
| Scale / multiplier | 8: ray.so, Carbon, Excalidraw, Piskel, Figma, Canva [snippet], Aseprite, Pika | 2: tldraw (export tab), header gen (fixed 2x, no choice) | 1: Unwrapped |
| Custom width and height | 5: Piskel, header gen, Canva [snippet], Pika (paid), Figma (one side only) | 4: ray.so, Carbon, Excalidraw, tldraw (export controls) | 2: Aseprite, Unwrapped |
| None of the three | 1: tldraw (dotcom export tab) | 10 | 0 |
| Shows output pixel size | 3: Excalidraw, Piskel, Figma (bulk export) | 3: ray.so, Carbon, header gen (export controls) | 5: tldraw, Canva, Aseprite, Pika, Unwrapped |

GIF export: Piskel and Aseprite. Unwrapped exports video. Canva has GIF, but whether the size slider applies to it was not confirmed.

## Words and defaults

| Tool | What the user sees | Default | Pixel size shown | Source |
|---|---|---|---|---|
| ray.so | `2: "2x", 4: "4x", 6: "6x"` | 4x (`EXPORT_SIZE_OPTIONS[1]`) | no | [store/image.ts](https://github.com/raycast/ray-so/blob/HEAD/app/(navigation)/(code)/store/image.ts) [code] |
| Carbon | label `Size`, buttons `1x 2x 4x` | 2x (`EXPORT_SIZES_HASH['2x']`) | no | [constants.js](https://github.com/carbon-app/carbon/blob/HEAD/lib/constants.js), [ExportMenu.js](https://github.com/carbon-app/carbon/blob/HEAD/components/ExportMenu.js) [code] |
| Excalidraw | "Scale", `1× 2× 3×` plus the screen's own ratio with a monitor icon | the device pixel ratio, else 1 (`getDeviceExportScale(ownerWindow) ?? 1`) | yes, `W × H px` | [constants.ts](https://github.com/excalidraw/excalidraw/blob/HEAD/packages/common/src/constants.ts) `EXPORT_SCALES = [1, 2, 3]`, [appState.ts](https://github.com/excalidraw/excalidraw/blob/HEAD/packages/excalidraw/appState.ts), [ImageExportDialog.tsx](https://github.com/excalidraw/excalidraw/blob/HEAD/packages/excalidraw/components/ImageExportDialog.tsx) [code] |
| tldraw | Padding, Background, Export as, Theme. No scale control in this tab | PNG `pixelRatio` 2 in the library, no choice | shows `W×H`, but it looks like the 1x size, not the file size [mine] | [TlaExportTab.tsx](https://github.com/tldraw/tldraw/blob/HEAD/apps/dotcom/client/src/tla/components/TlaFileShareMenu/Tabs/TlaExportTab.tsx) [code]; [Editor.ts](https://github.com/tldraw/tldraw/blob/HEAD/packages/editor/src/lib/editor/Editor.ts) `toImage`: `scale: 1, pixelRatio: opts.format === 'svg' ? undefined : 2` |
| Piskel | "Scale" slider `1`-`32` with `N.Nx` text, and "Resolution" width x height, kept in step | 1 | yes (the Resolution fields) | [export.html](https://github.com/piskelapp/piskel/blob/HEAD/src/templates/settings/export.html), [UserSettings.ts](https://github.com/piskelapp/piskel/blob/HEAD/src/js/utils/UserSettings.ts) [code] |
| Header generator | "Width", "Height" boxes; one "Download" button | height 230; width from the screen; output fixed at `scale: 2` | no | [main.js](https://github.com/leviarista/github-profile-header-generator/blob/HEAD/js/main.js) [code] |
| Figma | type `2x`, `512w` or `512h`: "Add an `x` after the value to use it as a multiplier", "Add a `w` after the value to set a fixed width" | not stated on the page | "View the scale, format, and dimension of the asset" (bulk export) | [formats](https://help.figma.com/hc/en-us/articles/13402894554519), [export](https://help.figma.com/hc/en-us/articles/360040028114-Export-from-Figma-Design) [page] |
| Canva | "Size" slider on download (PNG range 0.5x to 3.125x, given in the resize article); "Custom size" in Resize (px, in, mm, cm) | not seen | not seen | [resize](https://www.canva.com/help/resize/), [download](https://www.canva.com/help/download-file-types/) [snippet; direct fetch gave 403] |
| Aseprite | "Resize" percentage in File > Export: "save your copy with other scale" | not stated | not stated | [docs](https://www.aseprite.org/docs/exporting/) [page] |
| Pika | "SavePNG · 1x"; "Exports are HD, and 2x export up to 4K is a Pro feature." Presets named by platform, plus "Auto" | looks like 1x [mine] | not seen | [pika.style](https://pika.style/templates/screenshot-editor) [page] |
| Unwrapped | separate Instagram story download | not checked | not checked | [StoryDownloadButton.tsx, remotion/IGStory](https://github.com/remotion-dev/github-unwrapped/tree/HEAD/remotion/IGStory) [code: file list] |

## Shared pattern [mine]

- Scale is shown as `1x 2x 3x/4x`: a few buttons, one already selected. None of the free open-source tools read here uses "HD" or "4K". Pika does, to sell the paid tier.
- Scale and platform size are different things. Developer and drawing tools offer scale. Design and screenshot products add platform presets.
- Showing the result in pixels is common where the content size varies (Excalidraw, Piskel), and missing in ray.so and Carbon.

## Differences

- Default scale: 1x (Piskel), 2x (Carbon), device ratio (Excalidraw), 4x (ray.so).
- ray.so goes to 6x, Piskel to 32x (small pixel sprites).
- Figma lets the user give one side in pixels. Piskel links scale and width/height.

## Pixel art and resizing

Browser display (documented):
- MDN, [Crisp pixel art look](https://developer.mozilla.org/en-US/docs/Games/Techniques/Crisp_pixel_art_look) [page]: "you have to ensure that the image pixels are always drawn at integer multiples of canvas pixels." At 0.78x "which can lead to blurriness." With a fractional `devicePixelRatio`, "certain pixels may be drawn larger than others".
- CSS Images 3, [image-rendering](https://drafts.csswg.org/css-images-3/#the-image-rendering) [page]: `pixelated` picks "the integer multiple of its natural size that puts it closest to the target size and is greater than zero" with nearest neighbor, then finishes with smooth scaling. For `crisp-edges`, the summary says nearest neighbor at non-integer scales can cause visible aliasing (paraphrase).

Export code:
- Piskel [ImageResizer.ts](https://github.com/piskelapp/piskel/blob/HEAD/src/js/utils/ImageResizer.ts) calls `CanvasUtils.disableImageSmoothing(canvas)` when smoothing is off [code].
- Piskel's scale slider has `step="1"` (whole numbers), but its width/height fields can give a fraction (`scale.toFixed(1)`) [code].
- Aseprite's export page does not mention nearest neighbor [page].

What a site does to an uploaded non-integer or oversize picture: no source found. See "Not checked".

## Changed aspect ratio

| Method | Who | Evidence |
|---|---|---|
| Lay out again (separate design for the ratio) | Unwrapped | own `IGStory` components, and `<Still width={IG_STORY_WIDTH} height={IG_STORY_HEIGHT}>` in [Root.tsx](https://github.com/remotion-dev/github-unwrapped/blob/HEAD/remotion/Root.tsx) [code] |
| Pad with background | Carbon (square option only) | `height = squared ? node.offsetWidth * exportSize : ...` and `background: squared ? this.state.backgroundColor : 'none'` in [Editor.js](https://github.com/carbon-app/carbon/blob/HEAD/components/Editor.js) [code] |
| Content redraws at the typed size | header generator | Width and Height are inputs of the banner itself [code; redraw behaviour is mine] |
| Canvas preset around the screenshot (likely padding) | Pika | presets exist; the page does not say how it reflows |
| Crop or stretch | none confirmed | Canva's resize behaviour was not seen |

## Known failures and limits

- Too many pixels: Excalidraw warns "Exporting this many pixels can take a while. Some apps may have trouble opening the image." and caps clipboard copies in megapixels ([en.json](https://github.com/excalidraw/excalidraw/blob/HEAD/packages/excalidraw/locales/en.json)) [code]. Canva: JPG/PNG top out at 8000 x 3125 px [snippet].
- GIF colors: Piskel warns "Too many colors: can not preserve original colors or transparency." at 256 colors ([gif.html](https://github.com/piskelapp/piskel/blob/HEAD/src/templates/settings/export/gif.html)) [code].
- GIF is not accepted everywhere:
  - LinkedIn profile cover: "1584 (w) x 396 (h) pixels (recommended)", "JPG or PNG file", "Lesser than 8MB" ([help](https://www.linkedin.com/help/linkedin/answer/a568217)) [page]. That is 4:1; 840 x 324 is about 2.59:1 [mine].
  - X header: 1500x500, no animation ([help](https://help.x.com/en/managing-your-account/how-to-customize-your-profile)) [snippet; fetch gave 403].
  - X post GIF: 15MB web, 5MB mobile ([help](https://help.x.com/en/using-x/posting-gifs-and-pictures)) [snippet].
- Animation quirk: Aseprite has an "Export for Twitter" option to "avoid some problems on Twitter reproducing the last frame with an invalid delay" [page].
- Unclear scale buttons: Excalidraw [issue 2183](https://github.com/excalidraw/excalidraw/issues/2183) (closed, 2020): "The three buttons in the export dialogue of \"x1\", \"x2\", and \"x3\" don't clearly indicate that you are changing the size of the export." [GitHub API, raw text]
- Too many options: one search found no study on how many is too many. It returned a redesign request for a cluttered export dialog ([frets 257](https://github.com/memestreak/frets/issues/257)) and complaints when options were removed (Photoshop Export As) [snippet].
- Out-of-date presets: one search found no clear report. Closest: a [pull request](https://github.com/Deepan-Sam/creator-image-toolkit/pull/31) that changes a LinkedIn Page cover preset, and sources that disagree on that company cover size (1128 x 191 or 1512 x 256) [snippet].
- A few GitHub issue searches (Piskel, Excalidraw, Carbon, ray.so; titles only) showed no clear report of huge GIFs or blurry scaled exports. This was a shallow search and does not show there are none.

## Not checked

- How LinkedIn, X or others resample or re-encode uploads, and whether pixel art stays sharp after that.
- LinkedIn post images, company page covers, and Instagram sizes from official pages.
- Canva official pages (403). Figma GIF/animation export page.
- The live UIs. Code and docs may differ from what is deployed. No tool was clicked through.
- ray.so frame resizing by drag, and any export menus outside the files named above.
- Unwrapped's download screen and the IG story pixel values.
- GIF file sizes at 2x, 3x or 4x for this site. Needs a test, not research.
- The fetch limit of about 25 was passed: counting every raw-file request, it was roughly 60. All were public, with no login.
