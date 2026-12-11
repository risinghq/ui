# Architecture

A frame becomes a `Scene`, and every view draws a stage of that scene.

```mermaid
flowchart LR
  photo[photo or webcam frame] --> scene[buildScene]
  scene --> key[keyBackground or segmenter matte]
  key --> field[toField]
  field --> extract
  field --> rim
  extract --> draw[drawStage]
  rim --> draw
```

[`src/main.ts`](../src/main.ts) loads the sample photo, a file or the camera,
and calls `buildScene` again when a control changes. One animation loop draws
the hero every frame and redraws a step view when its scene or size changed.
While the camera runs, a step view waits until it scrolls into sight.

[`src/camera.ts`](../src/camera.ts) opens the webcam and runs MediaPipe's selfie
segmenter on each frame. It returns the mirrored frame and a person matte. The
segmenter loads on the first click of Camera.

[`src/scene.ts`](../src/scene.ts) draws the frame into a 360 px work canvas. It
takes the matte from the camera, or keys the photo with `keyBackground`. Then it
averages the pixels into a grid of `cols` columns and as many rows as keep the
cells square.

[`src/pipeline.ts`](../src/pipeline.ts) holds the pure steps, each tested in
[`tests/pipeline.test.ts`](../tests/pipeline.test.ts):

| Function        | Result                                                                                                                                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `keyBackground` | Alpha per pixel from its colour distance to the median border colour.                                                                            |
| `toField`       | Alpha-weighted luma and coverage per cell.                                                                                                       |
| `extract`       | A band per inside cell, cut at quantiles so each band covers the same area, and a level from luma stretched between its 2nd and 98th percentile. |
| `rim`           | The inside cells whose neighbour on the lit side is outside.                                                                                     |

[`src/render.ts`](../src/render.ts) draws one `Stage` into a canvas: the source,
the keyed photo, a band matte, a glyph tile, a matted tile or the final stack.
Glyphs are white sprites cached per glyph and size. In the final stack, a
glyph's opacity follows its cell's level.
