# ui

Canvas effects as scenes for React, Solid, Svelte and Vue, with one runtime that
pauses them off screen, holds a still frame under reduced motion and shares one
WebGL2 context per page. The site at [kit.rising.sh](https://kit.rising.sh) runs
each effect live and walks through how it is made, after breakdowns by
[easebysrish](https://www.instagram.com/easebysrish/).

```sh
mise install
bun install
bun run dev
```

```tsx
import { Fluid } from "@risinghq/ui-react/fluid";

<Fluid
  phrase="Hello"
  wave={0.41}
  className="hero"
  aria-label="A fluid gradient"
/>;
```

## Effects

[Fluid background](https://kit.rising.sh/fluid/), after
[this post](https://www.instagram.com/p/DdLVe8jBqQm/), is one WebGL2 shader: a
four-colour gradient, twisted by domain warping, under typed text, seen through
a ripple that follows the caret and refracts and lights what lies below. It
ships as the `fluid` scene and a `<Fluid>` component in each framework:
[React](https://kit.rising.sh/react/), [Solid](https://kit.rising.sh/solid/),
[Svelte](https://kit.rising.sh/svelte/) and [Vue](https://kit.rising.sh/vue/).

[ASCII](https://kit.rising.sh/hand/), after
[this post](https://www.instagram.com/p/DdcO6OMzC2E/), turns a hand into glyphs
with Canvas 2D: remove the background, cut four brightness bands, give each band
a glyph, mask each glyph tile with its band, and stack the tiles. It runs on a
looping clip, your own photo or your webcam. It is a site page, not yet a scene.

[Architecture](docs/architecture.md) maps the packages, the scene runtime and
the site.
