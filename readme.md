# ui

Canvas effects as scenes for React, Solid, Svelte and Vue, with one runtime that
pauses them off screen, holds a still frame under reduced motion and shares one
WebGL2 context per page. The site at [kit.rising.sh](https://kit.rising.sh) runs
each effect live and walks through how it is made, after breakdowns by
[easebysrish](https://www.instagram.com/easebysrish/).

A project copies a scene's source from the registry at kit.rising.sh/r and owns
it from then on:

```sh
bunx shadcn@latest add https://kit.rising.sh/r/fluid-react.json
```

The files land under the `lib` alias of the project's `components.json`, in
`risinghq/`:

```tsx
import { Fluid } from "@/lib/risinghq/react/fluid";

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
[this post](https://www.instagram.com/p/DdcO6OMzC2E/), turns a video, an image
or a camera into glyphs with Canvas 2D: remove the background, cut four
brightness bands, give each band a glyph, mask each glyph tile with its band,
and stack the tiles. It ships as the `ascii` scene and an `<Ascii>` component in
each framework.

The registry has one item per scene and framework, `fluid-react` to `ascii-vue`;
[registry.json](https://kit.rising.sh/r/registry.json) lists them. The
[risinghq-ui skill](skills/risinghq-ui/SKILL.md) teaches an agent to install and
use them.

[Architecture](docs/architecture.md) maps the packages, the scene runtime, the
registry and the site. [Development](docs/development.md) has the commands.
