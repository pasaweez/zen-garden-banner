# 05. Image, preview, and launch

## Preview

Needs 02, 03, and 04.

- CI builds one image, runs the browser tests against it, and pushes that image from `main`.
- The image starts as a normal user on a read-only disk.
- Code review and security review are done, and the proven findings are fixed.
- The site answers at its address in three languages, with `NOINDEX=1`.

## Launch

Needs the preview and a yes from the owner.

- A native speaker has checked the Japanese.
- A real iPhone and a real Android phone each saved an animated GIF.
- The privacy page has the owner's contact.
- Memory is measured under load and the limit is set from that number. Done: 83 MiB at most, so the limit stays at 128 MB. See [spikes/server-memory](../../../spikes/server-memory/README.md).
- `NOINDEX` is off.
