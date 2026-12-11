# Architecture

The repository is a bun workspace with three parts:

| Path                                  | Holds                                                                           |
| ------------------------------------- | ------------------------------------------------------------------------------- |
| [`packages/ui`](../packages/ui)       | `@risinghq/ui`: the scene runtime, the shared WebGL2 context and the scenes.    |
| [`packages/react`](../packages/react) | `@risinghq/ui-react`: `useScene`, `sceneComponent` and one component per scene. |
| [`apps/site`](../apps/site)           | The kit.rising.sh site: the experiment pages and the framework demos.           |

Packages export their TypeScript source; the site's Vite build compiles it.

## Scenes

A scene says what one frame of a canvas looks like. `mount` owns everything
around the drawing.

```ts
import { mount } from "@risinghq/ui";
import { fluid } from "@risinghq/ui/fluid";

const scene = mount(fluid, canvas, { phrase: "Hello" }, { maxWidth: 1200 });
scene.set({ wave: 0.2 });
scene.destroy();
```

[`packages/ui/src/scene.ts`](../packages/ui/src/scene.ts) defines `Scene` (name,
`defaults`, the `still` time and `setup`) and `mount`. `setup` returns a
`Drawer` whose `draw(frame, options)` gets the time, the frame delta, the
backing-store size and the pointer in uv with y up. `setup` returns null when
the browser cannot run the scene, and the canvas gets
`data-scene-state="unsupported"`.

`mount` sizes the backing store to the canvas's box at up to 2 device pixels,
capped at `maxWidth`. It draws only while the canvas is on screen, the document
is visible and the canvas is not hidden by CSS, so a sticky stage's inactive
figures stop drawing. When motion is off it draws the scene's `still` time once
per change. The canvas's `data-scene-state` says which case holds: `running`,
`paused`, `still` or `unsupported`.

[`clock.ts`](../packages/ui/src/clock.ts) runs every mounted scene from one
`requestAnimationFrame` loop. The loop stops when no scene asks for another
frame, and `wake()` starts it again.

[`motion.ts`](../packages/ui/src/motion.ts) decides whether motion is allowed:
not under `prefers-reduced-motion: reduce`, and not while `<html>` has
`data-motion="off"`. Both are watched, so a scene follows a change live.

[`gl.ts`](../packages/ui/src/gl.ts) owns one offscreen WebGL2 context for the
page, because browsers cap live contexts per page. A scene renders into the
corner of that canvas and `present` copies the result into its own 2D canvas.
Programs and textures are cached by key; the caches clear when the context is
lost and the scenes redraw when it is restored.

## React

[`packages/react/src/index.tsx`](../packages/react/src/index.tsx) turns a scene
into a component. A prop named after a key of the scene's `defaults` is a scene
option and updates the scene with `set`; every other prop and the ref go to the
canvas. On the server the component renders a bare canvas, which
[`tests/ssr.test.tsx`](../packages/react/tests/ssr.test.tsx) checks.

```tsx
import { Fluid } from "@risinghq/ui-react/fluid";

<Fluid
  phrase="Hello"
  wave={0.41}
  className="hero"
  aria-label="A fluid gradient"
/>;
```

## Fluid

[`packages/ui/src/fluid/index.ts`](../packages/ui/src/fluid/index.ts) is the
fluid scene. One fragment shader,
[`shader.ts`](../packages/ui/src/fluid/shader.ts), draws every view, and its
`u_stage` uniform says how far down the effect stack a view goes: gradient,
twist, text, ripple height map, refraction, then lighting. The gradient and the
ripple are functions of the pixel's position, so only the text is a texture.

[`text.ts`](../packages/ui/src/fluid/text.ts) draws the typed part of the phrase
into a 2D canvas and returns the caret's position. The layout comes from the
whole phrase, so lines hold still while it types. The ripple eases toward the
caret, or toward the pointer for 1.8 s after it moves when the `pointer` option
is on. When motion is off the phrase shows in full.

## The site

[`apps/site`](../apps/site) is a multi-page Vite build.
[`index.html`](../apps/site/index.html) lists the pages, and each page is
`/<name>/index.html`. [`vite.config.ts`](../apps/site/vite.config.ts) names
every page as a build input. Every page shares
[`src/style.css`](../apps/site/src/style.css) and links back to the index.

An experiment page has a live hero, sticky controls, and steps whose copy says
what the After Effects artist did and what the web version does.
[`src/stage.ts`](../apps/site/src/stage.ts) runs the sticky stage beside the
steps. It shows the figure of the step nearest the reading line, labels it with
the figure's `data-pill`, and swaps figures behind a square-pixel wipe, skipped
under reduced motion.

[`src/fluid.ts`](../apps/site/src/fluid.ts) mounts the fluid scene on the hero
and on each figure, and sets their options when a control changes.
[`src/react.tsx`](../apps/site/src/react.tsx) is the same hero as a React
component, at `/react/`.

The Worker in [`wrangler.jsonc`](../wrangler.jsonc) serves `apps/site/dist` as
static assets on kit.rising.sh.

### ASCII (`/hand/`)

The ASCII experiment still lives in the site. A frame becomes a `Scene` of the
hand pipeline (not a `@risinghq/ui` scene), and every view draws a stage of it.

```mermaid
flowchart LR
  photo[clip, photo or webcam frame] --> scene[buildScene]
  scene --> key[keyBackground or segmenter matte]
  key --> field[toField]
  field --> extract
  field --> rim
  extract --> draw[drawStage]
  rim --> draw
```

[`src/hand/main.ts`](../apps/site/src/hand/main.ts) plays the clip, loads a file
or opens the camera, and calls `buildScene` again when a control changes. The
clip and the camera are a `Source` that hands over a frame when a new one is
ready; the animation loop rebuilds the scene from it. The loop draws the hero
every frame and redraws a step view when its scene or size changed. While a
source plays, a step view waits until it scrolls into sight. A newer choice of
input cancels an older one that is still opening.

[`src/hand/video.ts`](../apps/site/src/hand/video.ts) plays
`public/hand/hand.mp4` muted and looped. Under reduced motion it seeks to one
frame and holds it.

[`src/hand/camera.ts`](../apps/site/src/hand/camera.ts) opens the webcam and
runs MediaPipe's selfie segmenter on each frame. It returns the mirrored frame
and a person matte. The segmenter loads on the first click of Camera.

[`src/hand/scene.ts`](../apps/site/src/hand/scene.ts) draws the frame into a 360
px work canvas. It takes the matte from the camera, or keys a clip frame or
photo with `keyBackground`. Then it averages the pixels into a grid of `cols`
columns and as many rows as keep the cells square.

[`src/hand/pipeline.ts`](../apps/site/src/hand/pipeline.ts) holds the pure
steps, each tested in
[`tests/pipeline.test.ts`](../apps/site/tests/pipeline.test.ts):

| Function        | Result                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `keyBackground` | Alpha per pixel from its colour distance to a backdrop blended from a robust quadratic fit to each side, then holes the outside cannot reach set opaque.           |
| `toField`       | Alpha-weighted luma and coverage per cell.                                                                                                                         |
| `extract`       | A band per inside cell, cut at quantiles so each band covers twice the area of the one below, and a level from luma stretched between its 2nd and 98th percentile. |
| `rim`           | The first cells on the lit side of each row's run of inside cells, by depth; runs narrower than `minRun` get none.                                                 |

[`src/hand/render.ts`](../apps/site/src/hand/render.ts) draws one `Stage` into a
canvas: the source, the keyed frame, a band matte, a glyph tile, a matted tile
or the final stack. Glyphs are white sprites cached per glyph and size. In the
final stack, a glyph's opacity follows its cell's level.
