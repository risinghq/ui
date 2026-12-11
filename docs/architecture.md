# Architecture

The site is a multi-page Vite build. [`index.html`](../index.html) lists the
experiments, and each experiment is a page at `/<name>/index.html` with its code
in `src/<name>/`. [`vite.config.ts`](../vite.config.ts) names every page as a
build input, so a new experiment is a folder, a `src/` folder and one entry in
its `pages` list, plus a card on the index. Every page shares
[`src/style.css`](../src/style.css) and links back to the index.

An experiment page has the same shape: a live hero, sticky controls, and steps
whose copy says what the After Effects artist did and what the web version does.
[`src/stage.ts`](../src/stage.ts) runs the sticky stage beside the steps. It
shows the figure of the step nearest the reading line, labels it with the
figure's `data-pill`, and swaps figures behind a square-pixel wipe, skipped
under reduced motion.

The Worker in [`wrangler.jsonc`](../wrangler.jsonc) serves `dist/` as static
assets on ascii.rising.sh. Its name stays `ascii-breakdown`, the name the custom
domain is bound to.

## ASCII (`/hand/`)

A frame becomes a `Scene`, and every view draws a stage of that scene.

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

[`src/hand/main.ts`](../src/hand/main.ts) plays the clip, loads a file or opens
the camera, and calls `buildScene` again when a control changes. The clip and
the camera are a `Source` that hands over a frame when a new one is ready; the
animation loop rebuilds the scene from it. The loop draws the hero every frame
and redraws a step view when its scene or size changed. While a source plays, a
step view waits until it scrolls into sight. A newer choice of input cancels an
older one that is still opening.

[`src/hand/video.ts`](../src/hand/video.ts) plays `public/hand/hand.mp4` muted
and looped. Under reduced motion it seeks to one frame and holds it.

[`src/hand/camera.ts`](../src/hand/camera.ts) opens the webcam and runs
MediaPipe's selfie segmenter on each frame. It returns the mirrored frame and a
person matte. The segmenter loads on the first click of Camera.

[`src/hand/scene.ts`](../src/hand/scene.ts) draws the frame into a 360 px work
canvas. It takes the matte from the camera, or keys a clip frame or photo with
`keyBackground`. Then it averages the pixels into a grid of `cols` columns and
as many rows as keep the cells square.

[`src/hand/pipeline.ts`](../src/hand/pipeline.ts) holds the pure steps, each
tested in [`tests/pipeline.test.ts`](../tests/pipeline.test.ts):

| Function        | Result                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `keyBackground` | Alpha per pixel from its colour distance to a backdrop blended from a robust quadratic fit to each side, then holes the outside cannot reach set opaque.           |
| `toField`       | Alpha-weighted luma and coverage per cell.                                                                                                                         |
| `extract`       | A band per inside cell, cut at quantiles so each band covers twice the area of the one below, and a level from luma stretched between its 2nd and 98th percentile. |
| `rim`           | The first cells on the lit side of each row's run of inside cells, by depth; runs narrower than `minRun` get none.                                                 |

[`src/hand/render.ts`](../src/hand/render.ts) draws one `Stage` into a canvas:
the source, the keyed frame, a band matte, a glyph tile, a matted tile or the
final stack. Glyphs are white sprites cached per glyph and size. In the final
stack, a glyph's opacity follows its cell's level.

## Fluid background (`/fluid/`)

One fragment shader draws every view.
[`src/fluid/shader.ts`](../src/fluid/shader.ts) holds it, and its `u_stage`
uniform says how far down the effect stack a view goes: gradient, twist, text,
ripple height map, refraction, then lighting. The gradient and the ripple are
functions of the pixel's position, so nothing but the text is a texture.

[`src/fluid/text.ts`](../src/fluid/text.ts) draws the typed part of the phrase
into a 2D canvas and returns the caret's position. The layout comes from the
whole phrase, so lines hold still while it types.

[`src/fluid/gl.ts`](../src/fluid/gl.ts) owns the one WebGL2 context. Browsers
cap live contexts per page, so each view renders into the corner of that
offscreen canvas and is copied into its own 2D canvas in the same task.

[`src/fluid/main.ts`](../src/fluid/main.ts) runs the loop. Each frame it draws
the hero and the active stage figure, skipping views out of sight. A view's
ripple eases toward the caret, or in the hero toward the pointer while it moves.
Under reduced motion time stops and the phrase shows in full.
