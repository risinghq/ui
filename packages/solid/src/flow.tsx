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
import type { ComponentProps, JSX } from "@solidjs/web";
import { createParts } from "@ui-sdk/solid/primitive";
import { For, Show, omit, type Accessor } from "solid-js";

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
export function Flow<Data = unknown>(props: FlowProps<Data>) {
  return (
    <parts.Root {...(omit(props, "children") as FlowOptions)}>
      {props.children ?? (
        <>
          <FlowCanvas />
          <FlowTools />
        </>
      )}
    </parts.Root>
  );
}

function Ports(props: { node: FlowNode; side: "in" | "out" }) {
  return (
    <For each={portsOf(props.node, props.side)} keyed={(port) => port.id}>
      {(port) => (
        <parts.Port value={portKey(props.side, props.node.id, port().id)}>
          <Show when={port().label}>
            <span data-slot="flow-port-label">{port().label}</span>
          </Show>
        </parts.Port>
      )}
    </For>
  );
}

export type FlowCanvasProps<Data = unknown> = Omit<Div, "children"> & {
  /** The body of a node. Its label by default. */
  children?: (node: Accessor<FlowNode<Data>>) => JSX.Element;
};

export function FlowCanvas<Data = unknown>(props: FlowCanvasProps<Data>) {
  return (
    <parts.Canvas {...(omit(props, "children") as object)}>
      {(state) => (
        <>
          <parts.World>
            <parts.Edges>
              <For each={state.graph.edges} keyed={(edge) => edge.id}>
                {(edge) => (
                  <>
                    <parts.Edge value={edge().id} />
                    <parts.EdgeHit value={edge().id} />
                  </>
                )}
              </For>
            </parts.Edges>
            <parts.Nodes>
              <For each={state.graph.nodes} keyed={(node) => node.id}>
                {(node) => (
                  <parts.Node value={node().id}>
                    {props.children
                      ? props.children(node as Accessor<FlowNode<Data>>)
                      : node().label}
                    <Ports node={node()} side="in" />
                    <Ports node={node()} side="out" />
                  </parts.Node>
                )}
              </For>
            </parts.Nodes>
            <Show when={!state.readonly}>
              <For each={state.graph.edges} keyed={(edge) => edge.id}>
                {(edge) => (
                  <parts.Unlink value={edge().id}>
                    <Minus />
                  </parts.Unlink>
                )}
              </For>
              <parts.Edges>
                <parts.Wire />
              </parts.Edges>
            </Show>
          </parts.World>
          <parts.Lasso />
          <parts.Instructions>{state.instructions}</parts.Instructions>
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
export function FlowTools(props: FlowToolsProps) {
  return (
    <parts.Tools
      {...(omit(props, "children", "side") as object)}
      data-side={props.side}
    >
      {(state) =>
        props.children ?? (
          <>
            <Show when={!state.readonly}>
              <FlowUndo />
              <FlowRedo />
              <FlowTidy />
            </Show>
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

/** A button for one tool. It shows `icon` unless it has children. */
function FlowButton(props: Button & { tool: FlowTool; icon: JSX.Element }) {
  return (
    <parts.Tool
      value={props.tool}
      {...(omit(props, "tool", "icon", "children") as object)}
    >
      {props.children ?? props.icon}
    </parts.Tool>
  );
}

export const FlowUndo = (props: Button) => (
  <FlowButton {...props} tool="undo" icon={<Undo />} />
);
export const FlowRedo = (props: Button) => (
  <FlowButton {...props} tool="redo" icon={<Redo />} />
);
export const FlowTidy = (props: Button) => (
  <FlowButton {...props} tool="tidy" icon={<Tidy />} />
);
export const FlowZoomOut = (props: Button) => (
  <FlowButton {...props} tool="zoomOut" icon={<Minus />} />
);
export const FlowZoomIn = (props: Button) => (
  <FlowButton {...props} tool="zoomIn" icon={<Plus />} />
);
export const FlowFit = (props: Button) => (
  <FlowButton {...props} tool="fit" icon={<Fit />} />
);

/** The zoom, as a percentage. */
export function FlowZoom(props: ComponentProps<"span">) {
  return <parts.Zoom {...(props as object)} />;
}

export type FlowAddProps<Data = unknown> = Button & {
  /** The node to add. It gets a free id and a clear place when it has none. */
  node?: () => Partial<FlowNode<Data>>;
};

/** Adds a node in the middle of the view and moves focus to it. */
export function FlowAdd<Data = unknown>(props: FlowAddProps<Data>) {
  return (
    <parts.Add {...(omit(props, "children") as object)}>
      {(state) =>
        props.children ?? (
          <>
            <Plus />
            {state.add}
          </>
        )
      }
    </parts.Add>
  );
}
