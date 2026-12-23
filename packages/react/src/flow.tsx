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

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/flow.css";
import { createParts } from "@ui-sdk/react/primitive";
import type { ComponentProps, ReactNode } from "react";

import { Fit, Minus, Plus, Redo, Tidy, Undo } from "./icons.tsx";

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

type Div = ComponentProps<"div">;
type Button = ComponentProps<"button">;

export type FlowProps<Data = unknown> = FlowOptions<Data> &
  Omit<Div, keyof FlowOptions>;

/** Draws a canvas and its tools when it has no children. */
export function Flow<Data = unknown>({ children, ...props }: FlowProps<Data>) {
  return (
    <parts.Root {...(props as FlowOptions)}>
      {children ?? (
        <>
          <FlowCanvas />
          <FlowTools />
        </>
      )}
    </parts.Root>
  );
}

function Ports({ node, side }: { node: FlowNode; side: "in" | "out" }) {
  return portsOf(node, side).map((port) => (
    <parts.Port key={port.id} value={portKey(side, node.id, port.id)}>
      {port.label && <span data-slot="flow-port-label">{port.label}</span>}
    </parts.Port>
  ));
}

export type FlowCanvasProps<Data = unknown> = Omit<Div, "children"> & {
  /** The body of a node. Its label by default. */
  children?: (node: FlowNode<Data>) => ReactNode;
};

export function FlowCanvas<Data = unknown>({
  children,
  ...props
}: FlowCanvasProps<Data>) {
  return (
    <parts.Canvas {...(props as object)}>
      {({ graph: { nodes, edges }, readonly, instructions }) => (
        <>
          <parts.World>
            <parts.Edges>
              {edges.map((edge) => (
                <g key={edge.id}>
                  <parts.Edge value={edge.id} />
                  <parts.EdgeHit value={edge.id} />
                </g>
              ))}
            </parts.Edges>
            <parts.Nodes>
              {nodes.map((node) => (
                <parts.Node key={node.id} value={node.id}>
                  {children ? children(node as FlowNode<Data>) : node.label}
                  <Ports node={node} side="in" />
                  <Ports node={node} side="out" />
                </parts.Node>
              ))}
            </parts.Nodes>
            {!readonly &&
              edges.map((edge) => (
                <parts.Unlink key={edge.id} value={edge.id}>
                  <Minus />
                </parts.Unlink>
              ))}
            {!readonly && (
              <parts.Edges>
                <parts.Wire />
              </parts.Edges>
            )}
          </parts.World>
          <parts.Lasso />
          <parts.Instructions>{instructions}</parts.Instructions>
        </>
      )}
    </parts.Canvas>
  );
}

export type FlowToolsProps = Div & {
  /** The edge of the canvas they sit on. The bottom by default. */
  side?: "top" | "bottom";
};

/** Holds the buttons over the canvas: all of them when it has no children. */
export function FlowTools({ children, side, ...props }: FlowToolsProps) {
  return (
    <parts.Tools {...(props as object)} data-side={side}>
      {({ readonly }) =>
        children ?? (
          <>
            {!readonly && (
              <>
                <FlowUndo />
                <FlowRedo />
                <FlowTidy />
              </>
            )}
            <FlowZoomOut />
            <FlowZoom />
            <FlowZoomIn />
            <FlowFit />
          </>
        )
      }
    </parts.Tools>
  );
}

const tool = (value: FlowTool, Icon: () => ReactNode) =>
  function FlowToolButton({ children, ...props }: Button) {
    return (
      <parts.Tool {...(props as object)} value={value}>
        {children ?? <Icon />}
      </parts.Tool>
    );
  };

export const FlowUndo = /* @__PURE__ */ tool("undo", Undo);
export const FlowRedo = /* @__PURE__ */ tool("redo", Redo);
export const FlowTidy = /* @__PURE__ */ tool("tidy", Tidy);
export const FlowZoomOut = /* @__PURE__ */ tool("zoomOut", Minus);
export const FlowZoomIn = /* @__PURE__ */ tool("zoomIn", Plus);
export const FlowFit = /* @__PURE__ */ tool("fit", Fit);

/** The zoom, as a percentage. */
export function FlowZoom(props: ComponentProps<"span">) {
  return <parts.Zoom {...(props as object)} />;
}

export type FlowAddProps<Data = unknown> = Button & {
  /** The node to add. It gets a free id and a clear place when it has none. */
  node?: () => Partial<FlowNode<Data>>;
};

/** Adds a node in the middle of the view and moves focus to it. */
export function FlowAdd<Data = unknown>({
  children,
  ...props
}: FlowAddProps<Data>) {
  return (
    <parts.Add {...(props as object)}>
      {({ add }) =>
        children ?? (
          <>
            <Plus />
            {add}
          </>
        )
      }
    </parts.Add>
  );
}
