// The graph a Flow edits: its data, its ports, its layout and its curves. No
// DOM and no framework, so a server can lay a graph out too.

export type FlowPort = { id: string; label?: string };

export type FlowNode<Data = unknown> = {
  id: string;
  label: string;
  /** A node without coordinates is placed by the layout. */
  x?: number;
  y?: number;
  /** One unnamed port when left out; `[]` for a node that takes no input. */
  inputs?: FlowPort[];
  /** One unnamed port when left out; `[]` for a node that ends the flow. */
  outputs?: FlowPort[];
  data?: Data;
};

export type FlowEdge = {
  id: string;
  from: string;
  to: string;
  fromPort?: string;
  toPort?: string;
};

export type FlowGraph<Data = unknown> = {
  nodes: FlowNode<Data>[];
  edges: FlowEdge[];
};

export type Placed<Data = unknown> = FlowNode<Data> & { x: number; y: number };
export type PlacedGraph<Data = unknown> = {
  nodes: Placed<Data>[];
  edges: FlowEdge[];
};

export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Rect = Point & Size;
export type Side = "in" | "out";

/** What a node is taken to measure before the browser has measured it. */
export const NODE_SIZE: Size = { width: 200, height: 56 };
const COLUMN_GAP = 72;
const ROW_GAP = 28;
const ARROW_GAP = 6;

const ONE_PORT: FlowPort[] = [{ id: "" }];

export function portsOf(node: FlowNode, side: Side): FlowPort[] {
  return (side === "in" ? node.inputs : node.outputs) ?? ONE_PORT;
}

export function portKey(side: Side, node: string, port = ""): string {
  return `${side}:${encodeURIComponent(node)}:${encodeURIComponent(port)}`;
}

export function readPort(key: string): {
  side: Side;
  node: string;
  port: string;
} {
  const [side, node = "", port = ""] = key.split(":");
  return {
    side: side === "in" ? "in" : "out",
    node: decodeURIComponent(node),
    port: decodeURIComponent(port),
  };
}

/** How far down its node a port sits, from 0 to 1. */
export function portOffset(node: FlowNode, side: Side, port = ""): number {
  const ports = portsOf(node, side);
  const index = ports.findIndex((entry) => entry.id === port);
  return ((index < 0 ? 0 : index) + 1) / (ports.length + 1);
}

export function portPoint(
  node: Placed,
  side: Side,
  port: string | undefined,
  size: Size,
): Point {
  return {
    x: side === "in" ? node.x : node.x + size.width,
    y: node.y + size.height * portOffset(node, side, port),
  };
}

export function reaches(edges: FlowEdge[], from: string, to: string): boolean {
  const seen = new Set<string>();
  const queue = [from];
  while (queue.length > 0) {
    const id = queue.pop()!;
    if (id === to) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const edge of edges) if (edge.from === id) queue.push(edge.to);
  }
  return false;
}

/** The edge between two port keys given in either order, or null for two ports
 *  that cannot meet: the same side, or the same node. */
export function edgeBetween(
  edges: FlowEdge[],
  a: string,
  b: string,
): FlowEdge | null {
  const first = readPort(a);
  const second = readPort(b);
  if (first.side === second.side || first.node === second.node) return null;
  const [out, into] = first.side === "out" ? [first, second] : [second, first];
  const same = edges.find(
    (edge) =>
      edge.from === out.node &&
      edge.to === into.node &&
      (edge.fromPort ?? "") === out.port &&
      (edge.toPort ?? "") === into.port,
  );
  if (same) return same;
  const edge: FlowEdge = {
    id: freeId(
      edges.map((entry) => entry.id),
      "edge",
    ),
    from: out.node,
    to: into.node,
  };
  if (out.port) edge.fromPort = out.port;
  if (into.port) edge.toPort = into.port;
  return edge;
}

export function freeId(taken: string[], prefix: string): string {
  const used = new Set(taken);
  let count = taken.length + 1;
  while (used.has(`${prefix}-${count}`)) count++;
  return `${prefix}-${count}`;
}

export type SizeOf = (id: string) => Size;

const plain: SizeOf = () => NODE_SIZE;

/** Lays the whole graph out from left to right: a node stands one column after
 *  the last node it depends on, and level with the nodes that lead to it. */
export function arrange<Data>(
  graph: FlowGraph<Data>,
  sizeOf: SizeOf = plain,
): PlacedGraph<Data> {
  const before = predecessors(graph);
  const columns: FlowNode<Data>[][] = [];
  const rank = ranks(graph, before);
  for (const node of graph.nodes)
    (columns[rank.get(node.id)!] ??= []).push(node);

  const spots = new Map<string, Point>();
  let x = 0;
  for (const column of columns) {
    const wanted = column.map((node) => {
      const centres = before
        .get(node.id)!
        .filter((entry) => spots.has(entry.id))
        .map(
          (entry) =>
            spots.get(entry.id)!.y + sizeOf(entry.id).height * entry.offset,
        );
      const centre =
        centres.length > 0
          ? centres.reduce((a, b) => a + b, 0) / centres.length
          : 0;
      return { node, size: sizeOf(node.id), centre, y: 0 };
    });
    wanted.sort((a, b) => a.centre - b.centre);
    let floor = -Infinity;
    let drift = 0;
    for (const entry of wanted) {
      const ideal = entry.centre - entry.size.height / 2;
      entry.y = Math.max(ideal, floor);
      drift += entry.y - ideal;
      floor = entry.y + entry.size.height + ROW_GAP;
    }
    const lift = drift / wanted.length;
    for (const { node, y } of wanted)
      spots.set(node.id, { x, y: Math.round(y - lift) });
    x += Math.max(...wanted.map((entry) => entry.size.width)) + COLUMN_GAP;
  }
  return {
    nodes: graph.nodes.map((node) => ({ ...node, ...spots.get(node.id)! })),
    edges: graph.edges,
  };
}

const isPlaced = <Data>(node: FlowNode<Data>): node is Placed<Data> =>
  node.x !== undefined && node.y !== undefined;

/** Gives coordinates to the nodes that have none and moves no other. */
export function place<Data>(
  graph: FlowGraph<Data>,
  sizeOf: SizeOf = plain,
): PlacedGraph<Data> {
  if (graph.nodes.every(isPlaced)) return graph as PlacedGraph<Data>;
  if (!graph.nodes.some(isPlaced)) return arrange(graph, sizeOf);
  const before = predecessors(graph);
  const placed = new Map<string, Placed<Data>>();
  for (const node of graph.nodes) if (isPlaced(node)) placed.set(node.id, node);
  for (const node of graph.nodes) {
    if (isPlaced(node)) continue;
    const size = sizeOf(node.id);
    const lead = before.get(node.id)!.find((entry) => placed.has(entry.id));
    const from = lead ? placed.get(lead.id)! : [...placed.values()][0]!;
    const start = lead
      ? { x: from.x + sizeOf(from.id).width + COLUMN_GAP, y: from.y }
      : { x: from.x, y: from.y };
    placed.set(node.id, {
      ...node,
      ...freeSpot([...placed.values()], { ...start, ...size }, sizeOf),
    });
  }
  return {
    nodes: graph.nodes.map((node) => placed.get(node.id)!),
    edges: graph.edges,
  };
}

/** The first place at or below `rect` that covers no node. */
export function freeSpot(
  nodes: Placed[],
  rect: Rect,
  sizeOf: SizeOf = plain,
): Point {
  let y = rect.y;
  for (;;) {
    const hit = nodes.find((node) =>
      overlaps({ ...rect, y }, { ...node, ...sizeOf(node.id) }),
    );
    if (!hit) return { x: rect.x, y };
    y = hit.y + sizeOf(hit.id).height + ROW_GAP;
  }
}

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.width &&
  b.x < a.x + a.width &&
  a.y < b.y + b.height &&
  b.y < a.y + a.height;

type Lead = { id: string; offset: number };

function predecessors(graph: FlowGraph): Map<string, Lead[]> {
  const nodes = new Map(graph.nodes.map((node) => [node.id, node]));
  const before = new Map<string, Lead[]>(
    graph.nodes.map((node) => [node.id, []]),
  );
  for (const edge of graph.edges) {
    const from = nodes.get(edge.from);
    if (!from || !before.has(edge.to)) continue;
    before
      .get(edge.to)!
      .push({ id: edge.from, offset: portOffset(from, "out", edge.fromPort) });
  }
  return before;
}

/** The longest path to each node. An edge that closes a loop counts for nothing. */
function ranks(
  graph: FlowGraph,
  before: Map<string, Lead[]>,
): Map<string, number> {
  const rank = new Map<string, number>();
  const open = new Set<string>();
  const visit = (id: string): number => {
    const known = rank.get(id);
    if (known !== undefined) return known;
    open.add(id);
    let column = 0;
    for (const lead of before.get(id)!) {
      if (!open.has(lead.id)) column = Math.max(column, visit(lead.id) + 1);
    }
    open.delete(id);
    rank.set(id, column);
    return column;
  };
  for (const node of graph.nodes) visit(node.id);
  // Leaving the closing edge out can skip a column.
  const used = [...new Set(rank.values())].sort((a, b) => a - b);
  for (const [id, column] of rank) rank.set(id, used.indexOf(column));
  return rank;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** A curve that leaves an output to the right and enters an input from the
 *  left, with its arrowhead, and the point halfway along it. */
export function curve(from: Point, to: Point): { d: string; mid: Point } {
  const end = { x: to.x - ARROW_GAP, y: to.y };
  const reach = Math.max(30, Math.hypot(end.x - from.x, end.y - from.y) / 2);
  const a = { x: from.x + reach, y: from.y };
  const b = { x: end.x - reach, y: end.y };
  const at = (point: Point) => `${round(point.x)} ${round(point.y)}`;
  return {
    d:
      `M${at(from)}C${at(a)} ${at(b)} ${at(end)}` +
      `M${at({ x: end.x - 5, y: end.y - 4 })}L${at(end)}L${at({ x: end.x - 5, y: end.y + 4 })}`,
    mid: {
      x: round((from.x + 3 * a.x + 3 * b.x + end.x) / 8),
      y: round((from.y + 3 * a.y + 3 * b.y + end.y) / 8),
    },
  };
}

export function boundsOf(nodes: Placed[], sizeOf: SizeOf = plain): Rect | null {
  if (nodes.length === 0) return null;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const node of nodes) {
    const size = sizeOf(node.id);
    left = Math.min(left, node.x);
    top = Math.min(top, node.y);
    right = Math.max(right, node.x + size.width);
    bottom = Math.max(bottom, node.y + size.height);
  }
  return { x: left, y: top, width: right - left, height: bottom - top };
}
