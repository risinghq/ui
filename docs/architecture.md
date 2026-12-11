# Architecture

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

[`src/main.ts`](../src/main.ts) plays the clip, loads a file or opens the
camera, and calls `buildScene` again when a control changes. The clip and the
camera are a `Source` that hands over a frame when a new one is ready; the
animation loop rebuilds the scene from it. The loop draws the hero every frame
and redraws a step view when its scene or size changed. While a source plays, a
step view waits until it scrolls into sight. A newer choice of input cancels an
older one that is still opening.

[`src/video.ts`](../src/video.ts) plays `public/hand.mp4` muted and looped.
Under reduced motion it seeks to one frame and holds it.

[`src/camera.ts`](../src/camera.ts) opens the webcam and runs MediaPipe's selfie
segmenter on each frame. It returns the mirrored frame and a person matte. The
segmenter loads on the first click of Camera.

[`src/scene.ts`](../src/scene.ts) draws the frame into a 360 px work canvas. It
takes the matte from the camera, or keys a clip frame or photo with
`keyBackground`. Then it averages the pixels into a grid of `cols` columns and
as many rows as keep the cells square.

[`src/pipeline.ts`](../src/pipeline.ts) holds the pure steps, each tested in
[`tests/pipeline.test.ts`](../tests/pipeline.test.ts):

| Function        | Result                                                                                                                                                             |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `keyBackground` | Alpha per pixel from its colour distance to a backdrop blended from a robust quadratic fit to each side, then holes the outside cannot reach set opaque.           |
| `toField`       | Alpha-weighted luma and coverage per cell.                                                                                                                         |
| `extract`       | A band per inside cell, cut at quantiles so each band covers twice the area of the one below, and a level from luma stretched between its 2nd and 98th percentile. |
| `rim`           | The first cells on the lit side of each row's run of inside cells, by depth; runs narrower than `minRun` get none.                                                 |

[`src/render.ts`](../src/render.ts) draws one `Stage` into a canvas: the source,
the keyed frame, a band matte, a glyph tile, a matted tile or the final stack.
Glyphs are white sprites cached per glyph and size. In the final stack, a
glyph's opacity follows its cell's level.
