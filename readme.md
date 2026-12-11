# ASCII breakdown

A web page that turns a hand into ASCII glyphs and shows each step of the
effect: remove the background, cut four brightness bands, give each band a
glyph, mask each glyph tile with its band, and stack the tiles. It rebuilds an
After Effects breakdown by
[easebysrish](https://www.instagram.com/p/DdcO6OMzC2E/) with Canvas 2D, in the
browser, on a looping clip, your own photo or your webcam.

```sh
mise install
bun install
bun run dev
```

Open the printed URL and move the pointer over the hand. The live page is
[ascii.rising.sh](https://ascii.rising.sh), a static-assets Worker on the rising
Cloudflare account; `mise run deploy` builds and publishes it.

- Six step views that redraw on each new frame and when you change the column
  count, the four glyphs or the rim.
- A hero that reveals the hand from the bottom up and swells the glyphs under
  the pointer.
- A five-second clip of a hand on grey, played muted and looped. With reduced
  motion it holds one frame.
- Your own photo, keyed against a backdrop fitted to its four sides, so a plain
  backdrop works best, even when its light falls off across the frame.
- Your webcam, keyed with MediaPipe's person segmenter.

[Architecture](docs/architecture.md) maps the code.
