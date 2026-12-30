import { flow, type FlowOptions, type FlowNode } from "@risinghq/ui/flow";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/flow.tsx. Change that file and run `bun run svelte`.
import { createParts } from "@ui-sdk/svelte/primitive";
import type { Snippet } from "svelte";
import type { SvelteHTMLElements } from "svelte/elements";

import type { Without } from "../content.ts";

export const parts = createParts(flow, {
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

export type Div = SvelteHTMLElements["div"];
export type Button = SvelteHTMLElements["button"];

export type FlowProps<Data = unknown> = FlowOptions<Data> &
  Without<Div, keyof FlowOptions>;

export type FlowCanvasProps<Data = unknown> = Without<Div, "children"> & {
  /** The body of a node. Its label by default. */
  children?: Snippet<[node: FlowNode<Data>]>;
};

export type FlowToolsProps = Div & {
  /** The edge of the canvas they sit on. The bottom by default. */
  side?: "top" | "bottom";
};

export type FlowAddProps<Data = unknown> = Button & {
  /** The node to add. It gets a free id and a clear place when it has none. */
  node?: () => Partial<FlowNode<Data>>;
};
