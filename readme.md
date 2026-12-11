# ascii.rising.sh

After Effects motion pieces rebuilt for the browser. Each page runs the effect
live and walks through how it is made, one step per screen, beside a sticky
stage that shows that step's result. The pieces follow breakdowns by
[easebysrish](https://www.instagram.com/easebysrish/).

```sh
mise install
bun install
bun run dev
```

The live site is [ascii.rising.sh](https://ascii.rising.sh), a static-assets
Worker on the rising Cloudflare account; `mise run deploy` builds and publishes
it.

## Experiments

[ASCII](https://ascii.rising.sh/hand/), after
[this post](https://www.instagram.com/p/DdcO6OMzC2E/), turns a hand into glyphs
with Canvas 2D: remove the background, cut four brightness bands, give each band
a glyph, mask each glyph tile with its band, and stack the tiles. It runs on a
looping clip, your own photo or your webcam, and the hero swells the glyphs
under the pointer.

[Fluid background](https://ascii.rising.sh/fluid/), after
[this post](https://www.instagram.com/p/DdLVe8jBqQm/), is one WebGL2 shader: a
four-colour gradient, twisted by domain warping, under typed text, seen through
a ripple that follows the caret and refracts and lights what lies below. The
controls change the text, the wave height and the refractive index, and the
pointer pulls the hero's ripple.

Under reduced motion both pages hold a still frame.

[Architecture](docs/architecture.md) maps the code and says how to add an
experiment.
