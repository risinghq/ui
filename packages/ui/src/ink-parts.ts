// The buttons of an Ink sheet, shared by its Solid and React markup.

export type InkLabels = {
  ink: string;
  blue: string;
  red: string;
  eraser: string;
  undo: string;
  redo: string;
  clear: string;
  hand: string;
  zoomOut: string;
  zoomIn: string;
  showAll: string;
};

export const INK_LABELS: InkLabels = {
  ink: "Pen",
  blue: "Blue pen",
  red: "Red pen",
  eraser: "Eraser",
  undo: "Undo",
  redo: "Redo",
  clear: "Clear the sheet",
  hand: "Move the sheet",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  showAll: "Show everything",
};

const PEN = "m3 13 .8-3.2 7-7a1.4 1.4 0 0 1 2 0l.4.4a1.4 1.4 0 0 1 0 2l-7 7z";

/** Each tool with the key that picks it and the path of its 16 by 16 icon. */
export const INK_TOOLS = [
  ["ink", "1", PEN],
  ["blue", "2", PEN],
  ["red", "3", PEN],
  ["eraser", "4", "M6 13.5h7.5M3 10l6-6.5 4 4-6 6H5.5L3 11.2z"],
  [
    "hand",
    "5",
    "M8 2v12M2 8h12M6.2 3.8 8 2l1.8 1.8M6.2 12.2 8 14l1.8-1.8M3.8 6.2 2 8l1.8 1.8M12.2 6.2 14 8l-1.8 1.8",
  ],
] as const;

/** Each action with the path of its 16 by 16 icon. */
export const INK_ACTIONS = [
  ["undo", "M5.5 3 3 5.5 5.5 8M3 5.5h6.5a3.5 3.5 0 0 1 0 7H6"],
  ["redo", "M10.5 3 13 5.5 10.5 8M13 5.5H6.5a3.5 3.5 0 0 0 0 7H10"],
  ["clear", "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 9h6l.5-9"],
] as const;

/** The paths of the icons on both sides of the zoom. */
export const INK_ZOOM_OUT = "M3.5 8h9";
export const INK_ZOOM_IN = "M3.5 8h9M8 3.5v9";
