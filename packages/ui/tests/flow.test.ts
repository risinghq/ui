import { describe, expect, test } from "vitest";

import {
  arrange,
  edgeBetween,
  type FlowGraph,
  NODE_SIZE,
  type Placed,
  place,
  portKey,
  portPoint,
  reaches,
  readPort,
} from "../src/flow/graph.ts";

const node = (id: string, rest = {}) => ({ id, label: id, ...rest });
const edge = (from: string, to: string) => ({ id: `${from}-${to}`, from, to });

const pipeline: FlowGraph = {
  nodes: ["read", "clean", "join", "extra", "write"].map((id) => node(id)),
  edges: [
    edge("read", "clean"),
    edge("clean", "join"),
    edge("read", "extra"),
    edge("extra", "join"),
    edge("join", "write"),
    edge("read", "write"),
  ],
};

const at = (nodes: Placed[], id: string) =>
  nodes.find((entry) => entry.id === id)!;

function overlapping(nodes: Placed[]) {
  return nodes.some((a, i) =>
    nodes
      .slice(i + 1)
      .some(
        (b) =>
          Math.abs(a.x - b.x) < NODE_SIZE.width &&
          Math.abs(a.y - b.y) < NODE_SIZE.height,
      ),
  );
}

describe("layout", () => {
  test("every edge points right and no node covers another", () => {
    const { nodes, edges } = arrange(pipeline);
    for (const { from, to } of edges)
      expect(at(nodes, from).x).toBeLessThan(at(nodes, to).x);
    expect(overlapping(nodes)).toBe(false);
  });

  test("a loop still gets a layout", () => {
    const { nodes } = arrange({
      nodes: [node("a"), node("b"), node("c")],
      edges: [edge("a", "b"), edge("b", "c"), edge("c", "a")],
    });
    expect(new Set(nodes.map((entry) => entry.x)).size).toBe(3);
  });

  test("a node without coordinates joins a placed graph without moving it", () => {
    const { nodes } = place({
      nodes: [
        node("a", { x: 0, y: 0 }),
        node("b", { x: 272, y: 0 }),
        node("c"),
      ],
      edges: [edge("a", "c")],
    });
    expect(nodes.slice(0, 2).map(({ x, y }) => [x, y])).toEqual([
      [0, 0],
      [272, 0],
    ]);
    expect(at(nodes, "c").x).toBe(272);
    expect(overlapping(nodes)).toBe(false);
  });

  test("a graph that flows down points every edge down", () => {
    const { nodes, edges, direction } = arrange({
      ...pipeline,
      direction: "down",
    });
    expect(direction).toBe("down");
    for (const { from, to } of edges)
      expect(at(nodes, from).y).toBeLessThan(at(nodes, to).y);
    expect(overlapping(nodes)).toBe(false);
  });

  test("a new node goes below its lead in a graph that flows down", () => {
    const { nodes } = place({
      nodes: [
        node("a", { x: 0, y: 0 }),
        node("b", { x: 228, y: 0 }),
        node("c"),
      ],
      edges: [edge("a", "c")],
      direction: "down",
    });
    expect(nodes[0]).toMatchObject({ x: 0, y: 0 });
    expect(at(nodes, "c").y).toBeGreaterThan(NODE_SIZE.height);
    expect(overlapping(nodes)).toBe(false);
  });

  test("an edge to a node that is not there is ignored", () => {
    expect(
      arrange({ nodes: [node("a")], edges: [edge("gone", "a")] }).nodes[0],
    ).toMatchObject({
      x: 0,
    });
  });
});

describe("ports", () => {
  test("a key survives ids that hold its separator", () => {
    expect(readPort(portKey("out", "a:b/c", "yes:1"))).toEqual({
      side: "out",
      node: "a:b/c",
      port: "yes:1",
    });
  });

  test("two outputs split the height of their node", () => {
    const split = {
      ...node("if", { outputs: [{ id: "yes" }, { id: "no" }] }),
      x: 10,
      y: 20,
    };
    const size = { width: 100, height: 60 };
    expect(portPoint(split, "out", "yes", size)).toEqual({ x: 110, y: 40 });
    expect(portPoint(split, "out", "no", size)).toEqual({ x: 110, y: 60 });
  });

  test("two outputs split the width of a node that flows down", () => {
    const split = {
      ...node("if", { outputs: [{ id: "yes" }, { id: "no" }] }),
      x: 10,
      y: 20,
    };
    const size = { width: 90, height: 60 };
    expect(portPoint(split, "out", "yes", size, "down")).toEqual({
      x: 40,
      y: 80,
    });
    expect(portPoint(split, "in", undefined, size, "down")).toEqual({
      x: 55,
      y: 20,
    });
  });
});

describe("connecting", () => {
  test("the same edge comes from either end", () => {
    const out = portKey("out", "a", "yes");
    const into = portKey("in", "b");
    expect(edgeBetween([], into, out)).toEqual({
      id: "edge-1",
      from: "a",
      to: "b",
      fromPort: "yes",
    });
    expect(edgeBetween([], out, into)).toEqual(edgeBetween([], into, out));
  });

  test("two ends of one side, or of one node, make no edge", () => {
    expect(
      edgeBetween([], portKey("out", "a"), portKey("out", "b")),
    ).toBeNull();
    expect(edgeBetween([], portKey("out", "a"), portKey("in", "a"))).toBeNull();
  });

  test("reaches follows edges one way", () => {
    expect(reaches(pipeline.edges, "read", "write")).toBe(true);
    expect(reaches(pipeline.edges, "write", "read")).toBe(false);
  });
});
