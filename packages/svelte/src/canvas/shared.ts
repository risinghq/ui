import {
  canvas,
  type CanvasOptions,
  type CanvasTool,
} from "@risinghq/ui/canvas";
// Written by scripts/svelte-from-solid.ts from packages/solid/src/canvas.tsx. Change that file and run `bun run svelte`.
import { createParts } from "@ui-sdk/svelte/primitive";
import type { Component } from "svelte";
import type { SvelteHTMLElements } from "svelte/elements";

import type { Without } from "../content.ts";
import {
  Pointer,
  Hand,
  Square,
  Circle,
  Diamond,
  Arrow,
  Line,
  Pen,
  Type,
} from "../icons.ts";
import { createContext } from "../part.svelte.ts";

export const parts = createParts(canvas, {
  root: "div",
  surface: "div",
  world: "div",
  scene: "svg",
  shape: "g",
  hit: "path",
  path: "path",
  text: "text",
  draft: "path",
  frame: "div",
  handle: "span",
  editor: "textarea",
  lasso: "div",
  tools: "div",
  tool: "button",
  colors: "div",
  color: "button",
  actions: "div",
  action: "button",
  zoom: "span",
  instructions: "span",
});

export type Div = SvelteHTMLElements["div"];
export type Button = SvelteHTMLElements["button"];

export type CanvasProps = CanvasOptions & Without<Div, keyof CanvasOptions>;

export const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

export const TOOL_ICONS: Record<CanvasTool, Component> = {
  select: Pointer,
  hand: Hand,
  rect: Square,
  ellipse: Circle,
  diamond: Diamond,
  arrow: Arrow,
  line: Line,
  draw: Pen,
  text: Type,
};

export type BarState = { readonly: boolean; tools?: readonly CanvasTool[] };

export const BarContext = createContext<BarState>();

export type CanvasToolButtonProps = Without<Button, "value"> & {
  value: CanvasTool;
};
