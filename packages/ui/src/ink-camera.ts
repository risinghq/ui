// Where an Ink sheet's view stands over paper that has no edges. One sheet unit
// is one CSS pixel at zoom 1.

import type { Bounds } from "./ink-strokes.ts";

/** The part of the view that nothing floats over, in pixels from its corner. */
export type ClearArea = {
  left: number;
  top: number;
  width: number;
  height: number;
};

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

    isShowing(bounds: Bounds, clear: ClearArea) {
      const [clearLeft, clearTop] = this.toSheet(clear.left, clear.top);
      return (
        bounds.left >= clearLeft &&
        bounds.top >= clearTop &&
        bounds.right <= clearLeft + clear.width / zoom &&
        bounds.bottom <= clearTop + clear.height / zoom
      );
    },

    /**
     * Shows the drawing from the top left corner of the clear area, never
     * enlarged. A drawing too large for `leastZoom` runs past it. One written on
     * a fresh sheet opens where it was written.
     */
    show(bounds: Bounds | null, clear: ClearArea, leastZoom = LEAST_ZOOM) {
      zoom = 1;
      left = -clear.left;
      top = -clear.top;
      if (!bounds || this.isShowing(bounds, clear)) return;

      const width = bounds.right - bounds.left + 2 * MARGIN;
      const height = bounds.bottom - bounds.top + 2 * MARGIN;
      const whole = Math.min(clear.width / width, clear.height / height);
      zoom = between(leastZoom, whole, 1);
      left = bounds.left - MARGIN - clear.left / zoom;
      top = bounds.top - MARGIN - clear.top / zoom;
    },
  };
}
