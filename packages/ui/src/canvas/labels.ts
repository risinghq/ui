import type { CanvasShapeType } from "./scene.ts";

export type CanvasTool = "select" | "hand" | Exclude<CanvasShapeType, never>;

export type CanvasAction =
  | "undo"
  | "redo"
  | "zoomOut"
  | "zoomIn"
  | "fit"
  | "fill"
  | "front"
  | "back"
  | "duplicate"
  | "remove"
  | "export";

export type CanvasLabels = Record<CanvasTool | CanvasAction, string> & {
  tools: string;
  actions: string;
  colors: string;
  /** The role a screen reader speaks for the canvas and for a shape. */
  canvas: string;
  shape: (type: CanvasShapeType) => string;
  /** A shape's colour, for the swatch that picks it. */
  color: (name: string) => string;
  editor: string;
  instructions: string;
  added: (type: CanvasShapeType) => string;
  moved: (names: string[]) => string;
  removed: (count: number) => string;
  selected: (count: number) => string;
  zoomed: (percent: number) => string;
};

export const LABELS: CanvasLabels = {
  select: "Select",
  hand: "Hand",
  rect: "Rectangle",
  ellipse: "Ellipse",
  diamond: "Diamond",
  line: "Line",
  arrow: "Arrow",
  draw: "Draw",
  text: "Text",
  undo: "Undo",
  redo: "Redo",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  fit: "Fit the drawing",
  fill: "Fill",
  front: "Bring to front",
  back: "Send to back",
  duplicate: "Duplicate",
  remove: "Delete",
  export: "Download as SVG",
  tools: "Tools",
  actions: "Actions",
  colors: "Colour",
  canvas: "canvas",
  shape: (type) => LABELS[type].toLowerCase(),
  color: (name) => name[0]!.toUpperCase() + name.slice(1),
  editor: "Text",
  instructions:
    "Arrow keys go from shape to shape. Alt and an arrow moves a shape; " +
    "Shift and an arrow resizes it. Space selects, Delete removes, " +
    "Enter edits text, and Ctrl D duplicates. On the canvas, Enter adds the " +
    "current tool's shape in the middle of the view. V, H, R, O, D, A, L, P " +
    "and T pick a tool; plus and minus zoom, and 1 fits the drawing.",
  added: (type) => `${LABELS[type]} added.`,
  moved: (names) => `${names.join(", ")} moved.`,
  removed: (count) => `${count} removed.`,
  selected: (count) => `${count} selected.`,
  zoomed: (percent) => `${percent}%`,
};

/** The letter that picks each tool. */
export const TOOL_KEYS: Record<string, CanvasTool> = {
  v: "select",
  h: "hand",
  r: "rect",
  o: "ellipse",
  d: "diamond",
  a: "arrow",
  l: "line",
  p: "draw",
  t: "text",
};
