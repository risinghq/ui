// Where an Ink sheet's view stands over paper that has no edges. One sheet unit
// is one CSS pixel at zoom 1.

import type { Bounds } from "./ink-strokes.ts";

type Size = { width: number; height: number };

const LEAST_ZOOM = 0.1;
const MOST_ZOOM = 5;
const MARGIN = 24;

const between = (least: number, value: number, most: number) =>
  Math.min(most, Math.max(least, value));

export function inkCamera() {
  /** The sheet place in the view's top left corner. */
  let left = 0;
  let top = 0;
  let zoom = 1;

  return {
    get: () => ({ left, top, zoom }),

    toSheet: (x: number, y: number): [number, number] => [
      left + x / zoom,
      top + y / zoom,
    ],

    /** Moves the paper by pixels, as a hand on it does. */
    pan(dx: number, dy: number) {
      left -= dx / zoom;
      top -= dy / zoom;
    },

    /** Zooms, and keeps the paper still under one place of the view. */
    zoomBy(factor: number, x: number, y: number) {
      const next = between(LEAST_ZOOM, zoom * factor, MOST_ZOOM);
      left += x / zoom - x / next;
      top += y / zoom - y / next;
      zoom = next;
    },

    isShowing: (bounds: Bounds, view: Size) =>
      bounds.left >= left &&
      bounds.top >= top &&
      bounds.right <= left + view.width / zoom &&
      bounds.bottom <= top + view.height / zoom,

    /**
     * Shows the drawing from its top left corner, never enlarged. A drawing too
     * large for `leastZoom` runs past the view. One written on a fresh sheet
     * opens where it was written.
     */
    show(bounds: Bounds | null, view: Size, leastZoom = LEAST_ZOOM) {
      left = 0;
      top = 0;
      zoom = 1;
      if (!bounds || this.isShowing(bounds, view)) return;

      const width = bounds.right - bounds.left + 2 * MARGIN;
      const height = bounds.bottom - bounds.top + 2 * MARGIN;
      const whole = Math.min(view.width / width, view.height / height);
      zoom = between(leastZoom, whole, 1);
      left = bounds.left - MARGIN;
      top = bounds.top - MARGIN;
    },
  };
}
