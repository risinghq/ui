# ASCII breakdown

A web page that turns a photo of a hand into ASCII glyphs and shows each step of
the effect: remove the background, cut four brightness bands, give each band a
glyph, mask each glyph tile with its band, and stack the tiles. It rebuilds an
After Effects breakdown by
[easebysrish](https://www.instagram.com/p/DdcO6OMzC2E/) with Canvas 2D, in the
browser, on a sample photo, your own photo or your webcam.

```sh
mise install
bun install
bun run dev
```

Open the printed URL and move the pointer over the hand.

- Six step views that redraw when you change the photo, the column count, the
  four glyphs or the rim.
- A hero that reveals the hand from the bottom up and swells the glyphs under
  the pointer.
- Your own photo, keyed against its border colour, so a plain backdrop works
  best.
- Your webcam, keyed with MediaPipe's person segmenter.

[Architecture](docs/architecture.md) maps the code.
