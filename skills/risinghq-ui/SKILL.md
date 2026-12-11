---
name: risinghq-ui
description:
  Add a risinghq/ui effect (fluid gradient, ASCII glyphs, cinematic shot of live
  markup) to a React, Solid, Svelte or Vue project from the kit.rising.sh
  registry, and set its options. Use when a project wants one of the effects on
  kit.rising.sh.
---

# risinghq/ui effects

A scene draws into a canvas; a shot films the markup inside it. The project
copies its source from the registry and owns it: edit the copied files, do not
wrap them.

## Install

The project needs a `components.json` whose `aliases.lib` names its lib folder,
and a path alias for it in `tsconfig.json`. Then add one item per effect and
framework:

```sh
bunx shadcn@latest add https://kit.rising.sh/r/<effect>-<framework>.json
```

Effects: `fluid`, `ascii`, `shot`. Frameworks: `react`, `solid`, `svelte`,
`vue`. `https://kit.rising.sh/r/registry.json` lists every item.

The item brings the runtime and the adapter it needs. Files land under the lib
alias:

```
lib/risinghq/            runtime: mount, scene, clock, motion, presence, gl
lib/risinghq/<effect>/   the effect
lib/risinghq/<fw>/       the adapter and one component per effect
```

Complete when the import below typechecks and the page shows the canvas.

## Use

Every prop named after a scene option sets that option; every other prop goes to
the `<canvas>`. Size the canvas with CSS; the scene sizes its backing store to
the box, capped by `maxWidth`. Give it an `aria-label`.

```tsx
import { Fluid } from "@/lib/risinghq/react/fluid";

<Fluid
  phrase="Hello"
  wave={0.41}
  className="hero"
  aria-label="A fluid gradient"
/>;
```

```tsx
import { Ascii } from "@/lib/risinghq/react/ascii";

<Ascii source="/hand.mp4" cols={60} aria-label="A hand drawn in glyphs" />;
```

`Shot` is a `<div>`, not a canvas: it films its children, laid out at a fixed
size such as 1440 by 900. Size the frame with CSS.

```tsx
import { Shot } from "@/lib/risinghq/react/shot";

<Shot aperture={28} className="hero" role="img" aria-label="Our dashboard">
  <Dashboard style={{ width: 1440, height: 900 }} />
</Shot>;
```

Solid takes `class`. Svelte imports from `lib/risinghq/svelte/<scene>` and binds
the element with `bind:canvas`. Vue passes options as props.

## Options

`fluid`: `phrase` (typed text), `wave` (ripple height 0..1), `ior` (1..2),
`pointer` (ripple follows the pointer), `stage` (`"final"` or an earlier step
for a breakdown).

`ascii`: `source` (a URL or an `AsciiSource`), `cols` (grid columns), `glyphs`
(one per band, darkest first; its length sets the band count), `rim`, `reveal`,
`pointer`, `stage` and `band` (for a breakdown).

`shot`: `shots` (poses: `at` point held at centre, `tilt` X/Y/Z degrees, `zoom`
where 1 fits the width, `focus` 0..1 across the frame), `hold` (seconds per
shot), `speed` (drift px/s), `heading` (degrees), `aperture` (blur, 0 is off),
`perspective` (px), `stage` (`"final"` or `flat`, `tilt`, `drift`).

An ASCII image or video must show the subject on a plain backdrop that reaches
most of every edge; the scene keys that backdrop out. For a camera or a busy
backdrop, build an `AsciiSource` whose frames carry a `matte`. Several canvases
on one `videoSource(url)` or `imageSource(img)` share one decode.

## Runtime behaviour

- A scene draws only while its canvas is on screen and visible.
- Under `prefers-reduced-motion: reduce`, or with `data-motion="off"` on
  `<html>`, it draws one still frame.
- `data-shot-state` on a shot's frame reads `running`, `paused` or `still`.
- `data-scene-state` on the canvas reads `running`, `paused`, `still` or
  `unsupported`. Style a fallback on `unsupported`.
- Fluid scenes share one WebGL2 context per page, so many are cheap.
- On the server each component renders a bare `<canvas data-scene>`.

## Updating

Re-running `shadcn add` asks before it overwrites each changed file, and `-o`
overwrites without asking. Read what would change first:

```sh
bunx shadcn@latest add https://kit.rising.sh/r/<item>.json --diff <file>
```
