export type MapLabels = {
  zoomIn: string;
  zoomOut: string;
  fit: string;
  close: string;
  /** Shown when the browser cannot draw a map. */
  failed: string;
  /** Shown when a wheel scrolls the page over the map. */
  wheel: string;
  wheelMac: string;
  /** Shown when one finger scrolls the page over the map. */
  touch: string;
};

export const LABELS: MapLabels = {
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit everything",
  close: "Close",
  failed: "This browser cannot draw the map.",
  wheel: "Hold Ctrl and scroll to zoom the map",
  wheelMac: "Hold ⌘ and scroll to zoom the map",
  touch: "Use two fingers to move the map",
};
