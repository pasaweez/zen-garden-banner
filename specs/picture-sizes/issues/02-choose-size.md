# 02. Choose size and sharpness

Needs 01.

Add a small list of sizes in `apps/web/src/lib`, and the two choices in `save-panel.tsx`. `drawn-garden.tsx` holds the chosen size, because the canvas and the Save panel both need it. It is not in the address, so a reload goes back to Banner.

- Use the native select for Size and the toggle group for Sharpness. Both are in the project.
- `index.css` has 840 / 324 in three places. They must follow the chosen size. One is on `html`, so set the ratio there, and use 840 / 324 when no garden is drawn yet.
- `paint.ts` and `garden-canvas.tsx` draw with the same view as the file, and cut the last cell in the same place. The stone lookup must do so too.
- Write the new texts in English, Thai, and Japanese. The build stops when one is missing.
- `garden.spec.ts` and `save.test.tsx` expect today's file names. Change them to the new names and the new default size.

Done when:

- The screen shows the same garden as the saved file, for each size.
- LinkedIn cover saves PNG only, and the page says why.
- Pointing at a stone still shows its repository in each size.
- The checks in the [spec](../spec.md) pass, and the README names the sizes.
