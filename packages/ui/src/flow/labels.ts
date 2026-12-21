import type { ConnectMessage } from "@ui-sdk/core";

export type FlowLabels = {
  undo: string;
  redo: string;
  zoomIn: string;
  zoomOut: string;
  fit: string;
  tidy: string;
  add: string;
  /** The role a screen reader speaks for the canvas and for a node. */
  canvas: string;
  node: string;
  instructions: string;
  /** What a screen reader hears after a node: the nodes on each side of it. */
  links: (from: string[], to: string[]) => string;
  disconnect: (from: string, to: string) => string;
  /** The name of one end of a connection while it is being drawn. */
  port: (side: "in" | "out", node: string, port?: string) => string;
  connecting: (
    message: ConnectMessage,
    name: (port: string) => string,
  ) => string;
  moved: (names: string[]) => string;
  removed: (names: string[]) => string;
  selected: (count: number) => string;
  zoomed: (percent: number) => string;
};

export const LABELS: FlowLabels = {
  undo: "Undo",
  redo: "Redo",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  fit: "Fit the whole flow",
  tidy: "Tidy the layout",
  add: "Add",
  canvas: "flow",
  node: "node",
  instructions:
    "Arrow keys go from node to node. Alt and an arrow moves a node. " +
    "C draws a connection: arrows pick where it goes, Enter joins or parts the two nodes, " +
    "and C again starts from the next output. Space selects, Delete removes, " +
    "plus and minus zoom, and 1 fits the whole flow.",
  links: (from, to) =>
    [
      from.length > 0 && `From ${from.join(", ")}.`,
      to.length > 0 && `To ${to.join(", ")}.`,
    ]
      .filter(Boolean)
      .join(" ") || "Not connected.",
  disconnect: (from, to) => `Disconnect ${from} from ${to}`,
  port: (side, node, port) =>
    `${node} ${port ?? (side === "in" ? "input" : "output")}`,
  connecting: (message, name) => {
    if (message.type === "start")
      return `Connecting from ${name(message.from)}.`;
    if (message.type === "target") return `To ${name(message.to)}.`;
    if (message.type === "connect")
      return `${name(message.from)}, ${name(message.to)}: done.`;
    return "Connection cancelled.";
  },
  moved: (names) => `${names.join(", ")} moved.`,
  removed: (names) => `${names.join(", ")} removed.`,
  selected: (count) => `${count} selected.`,
  zoomed: (percent) => `${percent}%`,
};
