// Written by scripts/vue-from-solid.ts from packages/solid/src/flow.tsx.
// Change that file and run `bun run vue`.

// An editable canvas of nodes and the connections between them. A Flow holds
// one graph; FlowCanvas draws it and FlowTools acts on it.

import {
  flow,
  portKey,
  portsOf,
  type FlowNode,
  type FlowOptions,
  type FlowTool,
} from "@risinghq/ui/flow";
import { createParts } from "@ui-sdk/vue/primitive";
import { Fragment, type ButtonHTMLAttributes } from "vue";

import { component, drawn, type Attrs, type Child } from "./component.ts";

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/flow.css";

import { Fit, Minus, Plus, Redo, Tidy, Undo } from "./icons.ts";
import { h, omit } from "./part.ts";

export type {
  FlowDirection,
  FlowEdge,
  FlowGraph,
  FlowLabels,
  FlowNode,
  FlowPort,
} from "@risinghq/ui/flow";

const parts = createParts(flow, {
  root: "div",
  canvas: "div",
  world: "div",
  nodes: "div",
  edges: "svg",
  edge: "path",
  "edge-hit": "path",
  node: "div",
  port: "span",
  unlink: "button",
  wire: "path",
  lasso: "div",
  tools: "div",
  tool: "button",
  zoom: "span",
  add: "button",
  instructions: "span",
});

type Div = Attrs;
type Button = ButtonHTMLAttributes;

export type FlowProps<Data = unknown> = FlowOptions<Data> &
  Omit<Div, keyof FlowOptions>;

/** Draws a canvas and its tools when it has no children. */
export const Flow = component<FlowProps<any>>((props, { slots }) => {
  return h(parts.Root, { ...(omit(props, "children") as FlowOptions) }, () => [
    drawn(slots, "default") ?? [h(FlowCanvas), h(FlowTools)],
  ]);
});

const Ports = component<{ node: FlowNode; side: "in" | "out" }>((props) => {
  return portsOf(props.node, props.side).map((port) =>
    h(
      parts.Port,
      { key: port.id, value: portKey(props.side, props.node.id, port.id) },
      () => [
        port.label
          ? h("span", { "data-slot": "flow-port-label" }, [port.label])
          : null,
      ],
    ),
  );
});

export type FlowCanvasProps<Data = unknown> = Omit<Div, "children"> & {
  /** The body of a node. Its label by default. */
  children?: (node: FlowNode<Data>) => Child;
};

export const FlowCanvas = component<FlowCanvasProps<any>>(
  (props, { slots }) => {
    return h(
      parts.Canvas,
      { ...(omit(props, "children") as object) },
      ({ state }) => [
        h(parts.World, null, () => [
          h(parts.Edges, null, () => [
            state.graph.edges.map((edge: any) =>
              h(Fragment, { key: edge.id }, [
                h(parts.Edge, { value: edge.id }),
                h(parts.EdgeHit, { value: edge.id }),
              ]),
            ),
          ]),
          h(parts.Nodes, null, () => [
            state.graph.nodes.map((node: any) =>
              h(parts.Node, { key: node.id, value: node.id }, () => [
                slots.default ? slots.default?.(node) : node.label,
                h(Ports, { node, side: "in" }),
                h(Ports, { node, side: "out" }),
              ]),
            ),
          ]),
          !state.readonly
            ? [
                state.graph.edges.map((edge: any) =>
                  h(parts.Unlink, { key: edge.id, value: edge.id }, () => [
                    h(Minus),
                  ]),
                ),
                h(parts.Edges, null, () => [h(parts.Wire, null)]),
              ]
            : null,
        ]),
        h(parts.Lasso, null),
        h(parts.Instructions, null, () => [state.instructions]),
      ],
    );
  },
);

export type FlowToolsProps = Div & {
  /** The edge of the canvas they sit on. The bottom by default. */
  side?: "top" | "bottom";
};

/** Holds the buttons over the canvas: all of them when it has no children. */
export const FlowTools = component<FlowToolsProps>((props, { slots }) => {
  return h(
    parts.Tools,
    { ...(omit(props, "children", "side") as object), "data-side": props.side },
    ({ state }) =>
      drawn(slots, "default") ?? [
        !state.readonly ? [h(FlowUndo), h(FlowRedo), h(FlowTidy)] : null,
        h(FlowZoomOut),
        h(FlowZoom),
        h(FlowZoomIn),
        h(FlowFit),
      ],
  );
});

/** A button for one tool. It shows `icon` unless it has children. */
const FlowButton = component<Button & { tool: FlowTool; icon: Child }>(
  (props, { slots }) => {
    return h(
      parts.Tool,
      {
        value: props.tool,
        ...(omit(props, "tool", "icon", "children") as object),
      },
      () => [drawn(slots, "default") ?? props.icon],
    );
  },
);

export const FlowUndo = component<Button>((props, { slots }) =>
  h(FlowButton, { ...props, tool: "undo", icon: h(Undo) }, () => [
    slots.default?.(),
  ]),
);
export const FlowRedo = component<Button>((props, { slots }) =>
  h(FlowButton, { ...props, tool: "redo", icon: h(Redo) }, () => [
    slots.default?.(),
  ]),
);
export const FlowTidy = component<Button>((props, { slots }) =>
  h(FlowButton, { ...props, tool: "tidy", icon: h(Tidy) }, () => [
    slots.default?.(),
  ]),
);
export const FlowZoomOut = component<Button>((props, { slots }) =>
  h(FlowButton, { ...props, tool: "zoomOut", icon: h(Minus) }, () => [
    slots.default?.(),
  ]),
);
export const FlowZoomIn = component<Button>((props, { slots }) =>
  h(FlowButton, { ...props, tool: "zoomIn", icon: h(Plus) }, () => [
    slots.default?.(),
  ]),
);
export const FlowFit = component<Button>((props, { slots }) =>
  h(FlowButton, { ...props, tool: "fit", icon: h(Fit) }, () => [
    slots.default?.(),
  ]),
);

/** The zoom, as a percentage. */
export const FlowZoom = component<Attrs>((props) => {
  return h(parts.Zoom, { ...(props as object) });
});

export type FlowAddProps<Data = unknown> = Button & {
  /** The node to add. It gets a free id and a clear place when it has none. */
  node?: () => Partial<FlowNode<Data>>;
};

/** Adds a node in the middle of the view and moves focus to it. */
export const FlowAdd = component<FlowAddProps<any>>((props, { slots }) => {
  return h(
    parts.Add,
    { ...(omit(props, "children") as object) },
    ({ state }) => drawn(slots, "default") ?? [h(Plus), state.add],
  );
});
