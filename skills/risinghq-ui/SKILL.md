---
name: risinghq-ui
description:
  Add a risinghq/ui canvas scene (fluid gradient, ASCII glyphs) to a React,
  Solid, Svelte or Vue project from the kit.rising.sh registry, and set its
  options. Use when a project wants one of the effects on kit.rising.sh.
---

# risinghq/ui scenes

A scene is a canvas effect. The project copies its source from the registry and
owns it: edit the copied files, do not wrap them.

## Install

The project needs a `components.json` whose `aliases.lib` names its lib folder,
and a path alias for it in `tsconfig.json`. Then add one item per scene and
framework:

```sh
bunx shadcn@latest add https://kit.rising.sh/r/<scene>-<framework>.json
```

Scenes: `fluid`, `ascii`. Frameworks: `react`, `solid`, `svelte`, `vue`.
`https://kit.rising.sh/r/registry.json` lists every item.

The item brings the runtime and the adapter it needs. Files land under the lib
alias:

```
lib/risinghq/            runtime: mount, scene, clock, motion, gl
lib/risinghq/<scene>/    the scene
lib/risinghq/<fw>/       the adapter and one component per scene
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

Solid takes `class`. Svelte imports from `lib/risinghq/svelte/<scene>` and binds
the element with `bind:canvas`. Vue passes options as props.

## Options

`fluid`: `phrase` (typed text), `wave` (ripple height 0..1), `ior` (1..2),
`pointer` (ripple follows the pointer), `stage` (`"final"` or an earlier step
for a breakdown).

`ascii`: `source` (a URL or an `AsciiSource`), `cols` (grid columns), `glyphs`
(one per band, darkest first; its length sets the band count), `rim`, `reveal`,
`pointer`, `stage` and `band` (for a breakdown).

An ASCII image or video must show the subject on a plain backdrop that reaches
most of every edge; the scene keys that backdrop out. For a camera or a busy
backdrop, build an `AsciiSource` whose frames carry a `matte`. Several canvases
on one `videoSource(url)` or `imageSource(img)` share one decode.

## Runtime behaviour

- A scene draws only while its canvas is on screen and visible.
- Under `prefers-reduced-motion: reduce`, or with `data-motion="off"` on
  `<html>`, it draws one still frame.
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
