# 05. Image, preview, and launch

## Preview

Needs 02, 03, and 04.

- CI builds one image, runs the browser tests against it, and pushes that image from `main`.
- The image starts as a normal user on a read-only disk.
- Code review and security review are done, and the proven findings are fixed.
- The site answers at its address in three languages, with `NOINDEX=1`.

## Launch

Needs the preview and a yes from the owner.

- A native speaker has checked the Japanese. Skipped by the owner: Claude reviewed and corrected it. A native reader is welcome to open an issue.
- A real iPhone and a real Android phone each saved an animated GIF. Done by the owner.
- The privacy page has the owner's contact. Done: the owner chose GitHub issues.
- Memory is measured under load and the limit is set from that number. Done: 83 MiB at most, so the limit stays at 128 MB. See [spikes/server-memory](../../../spikes/server-memory/README.md).
- `NOINDEX` is off. Done.
