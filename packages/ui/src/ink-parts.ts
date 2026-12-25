// The buttons of an Ink sheet, shared by its Solid and React markup.

export type InkLabels = {
  ink: string;
  blue: string;
  red: string;
  eraser: string;
  undo: string;
  redo: string;
  clear: string;
};

export const INK_LABELS: InkLabels = {
  ink: "Pen",
  blue: "Blue pen",
  red: "Red pen",
  eraser: "Eraser",
  undo: "Undo",
  redo: "Redo",
  clear: "Clear the sheet",
};

const PEN = "m3 13 .8-3.2 7-7a1.4 1.4 0 0 1 2 0l.4.4a1.4 1.4 0 0 1 0 2l-7 7z";

/** Each tool with the path of its 16 by 16 icon. */
export const INK_TOOLS = [
  ["ink", PEN],
  ["blue", PEN],
  ["red", PEN],
  ["eraser", "M6 13.5h7.5M3 10l6-6.5 4 4-6 6H5.5L3 11.2z"],
] as const;

/** Each action with the path of its 16 by 16 icon. */
export const INK_ACTIONS = [
  ["undo", "M5.5 3 3 5.5 5.5 8M3 5.5h6.5a3.5 3.5 0 0 1 0 7H6"],
  ["redo", "M10.5 3 13 5.5 10.5 8M13 5.5H6.5a3.5 3.5 0 0 0 0 7H10"],
  ["clear", "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 9h6l.5-9"],
] as const;
