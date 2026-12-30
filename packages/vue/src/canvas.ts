// Written by scripts/vue-from-solid.ts from packages/solid/src/canvas.tsx.
// Change that file and run `bun run vue`.

// A whiteboard: shapes, lines, pen strokes and text on a canvas that pans and
// zooms. A Canvas holds one scene; CanvasBoard draws it, CanvasTools picks
// what a press draws and CanvasActions acts on the scene.

import {
  canvas,
  linesOf,
  type CanvasAction,
  type CanvasOptions,
  type CanvasShape,
  type CanvasTool,
} from "@risinghq/ui/canvas";
import { createParts } from "@ui-sdk/vue/primitive";
import { type ButtonHTMLAttributes, type Component } from "vue";

import { component, drawn, type Attrs, type Child } from "./component.ts";

import "@risinghq/ui/theme/part.css";
import "@risinghq/ui/theme/canvas.css";

import {
  Arrow,
  Back,
  Circle,
  Copy,
  Diamond,
  Download,
  Fill,
  Fit,
  Front,
  Hand,
  Line,
  Minus,
  Pen,
  Plus,
  Pointer,
  Redo,
  Square,
  Trash,
  Type,
  Undo,
} from "./icons.ts";
import { Provided, createContext, h, omit, part, useContext } from "./part.ts";

export type {
  CanvasAction,
  CanvasBox,
  CanvasLabels,
  CanvasPoint,
  CanvasScene,
  CanvasShape,
  CanvasShapeType,
  CanvasTool,
} from "@risinghq/ui/canvas";

const parts = createParts(canvas, {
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

type Div = Attrs;
type Button = ButtonHTMLAttributes;

export type CanvasProps = CanvasOptions & Omit<Div, keyof CanvasOptions>;

/** Draws the board and its toolbars when it has no children. */
export const Canvas = component<CanvasProps>((props, { slots }) => {
  return h(
    parts.Root,
    { ...(omit(props, "children") as CanvasOptions) },
    () => [
      drawn(slots, "default") ?? [
        h(CanvasBoard),
        h(CanvasTools),
        h(CanvasActions),
      ],
    ],
  );
});

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

const Shape = component<{ shape: CanvasShape }>((props) => {
  return h(parts.Shape, { value: props.shape.id }, () => [
    h(parts.Hit, { value: props.shape.id }),
    props.shape.type === "text"
      ? h(parts.Text, { value: props.shape.id }, () => [
          linesOf(props.shape.text ?? "").map((line, index) =>
            h("tspan", { x: "0", dy: index === 0 ? "1em" : "1.25em" }, [
              line || " ",
            ]),
          ),
        ])
      : h(parts.Path, { value: props.shape.id }),
  ]);
});

/** The drawing surface. Pans, zooms and draws with the current tool. */
export const CanvasBoard = component<Omit<Div, "children">>((props) => {
  return h(parts.Surface, { ...(props as object) }, ({ state }) => [
    h(parts.World, null, () => [
      h(parts.Scene, null, () => [
        state.scene.shapes.map((shape: any) =>
          h(Shape, { key: shape.id, shape }),
        ),
        h(parts.Draft, null),
      ]),
      h(parts.Frame, null, () => [
        state.handles
          ? HANDLES.map((handle) => h(parts.Handle, { value: handle }))
          : null,
      ]),
      state.editing ? h(parts.Editor, null) : null,
    ]),
    h(parts.Lasso, null),
    h(parts.Instructions, null, () => [state.instructions]),
  ]);
});

const TOOL_ICONS: Record<CanvasTool, Component> = {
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

type BarState = { readonly: boolean; tools?: readonly CanvasTool[] };

const BarContext = createContext<BarState>();

/** Picks what a press on the board does: CanvasToolList by default. */
export const CanvasTools = part<Div>(
  "CanvasTools",
  { props: [], booleans: [] },
  (props, { slots }) => {
    return () =>
      h(parts.Tools, { ...(omit(props, "children") as object) }, ({ state }) =>
        h(Provided, { context: BarContext, value: state }, () => [
          drawn(slots, "default") ?? h(CanvasToolList),
        ]),
      );
  },
);

/** Every tool the canvas allows, then the colours. */
export const CanvasToolList = part<object>(
  "CanvasToolList",
  { props: [], booleans: [] },
  (props) => {
    const state = useContext(BarContext)!;
    return () => [
      (state.tools ?? []).map((tool: any) =>
        h(CanvasToolButton, { value: tool }),
      ),
      !state.readonly ? h(CanvasColors) : null,
    ];
  },
);

export type CanvasToolButtonProps = Omit<Button, "value"> & {
  value: CanvasTool;
};

export const CanvasToolButton = component<CanvasToolButtonProps>(
  (props, { slots }) => {
    const Icon = (() => TOOL_ICONS[props.value])();
    return h(
      parts.Tool,
      { ...(omit(props, "children") as { value: CanvasTool }) },
      () => [drawn(slots, "default") ?? h(Icon)],
    );
  },
);

/** One swatch for each colour in the palette. */
export const CanvasColors = component<Omit<Div, "children">>((props) => {
  return h(parts.Colors, { ...(props as object) }, ({ state }) =>
    state.palette.map((color: any) => h(parts.Color, { value: color })),
  );
});

/** The history, zoom and selection buttons: CanvasActionList by default. */
export const CanvasActions = part<Div>(
  "CanvasActions",
  { props: [], booleans: [] },
  (props, { slots }) => {
    return () =>
      h(
        parts.Actions,
        { ...(omit(props, "children") as object) },
        ({ state }) =>
          h(Provided, { context: BarContext, value: state }, () => [
            drawn(slots, "default") ?? h(CanvasActionList),
          ]),
      );
  },
);

/** Every history, zoom and selection button the canvas allows. */
export const CanvasActionList = part<object>(
  "CanvasActionList",
  { props: [], booleans: [] },
  (props) => {
    const state = useContext(BarContext)!;
    return () => [
      !state.readonly ? [h(CanvasUndo), h(CanvasRedo)] : null,
      h(CanvasZoomOut),
      h(CanvasZoom),
      h(CanvasZoomIn),
      h(CanvasFit),
      !state.readonly
        ? [
            h(CanvasFill),
            h(CanvasFront),
            h(CanvasBack),
            h(CanvasDuplicate),
            h(CanvasRemove),
          ]
        : null,
      h(CanvasExport),
    ];
  },
);

/** A button for one action. It shows `icon` unless it has children. */
const CanvasButton = component<Button & { action: CanvasAction; icon: Child }>(
  (props, { slots }) => {
    return h(
      parts.Action,
      {
        value: props.action,
        ...(omit(props, "action", "icon", "children") as object),
      },
      () => [drawn(slots, "default") ?? props.icon],
    );
  },
);

export const CanvasUndo = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "undo", icon: h(Undo) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasRedo = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "redo", icon: h(Redo) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasZoomOut = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "zoomOut", icon: h(Minus) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasZoomIn = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "zoomIn", icon: h(Plus) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasFit = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "fit", icon: h(Fit) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasFill = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "fill", icon: h(Fill) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasFront = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "front", icon: h(Front) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasBack = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "back", icon: h(Back) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasDuplicate = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "duplicate", icon: h(Copy) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasRemove = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "remove", icon: h(Trash) }, () => [
    slots.default?.(),
  ]),
);
export const CanvasExport = component<Button>((props, { slots }) =>
  h(CanvasButton, { ...props, action: "export", icon: h(Download) }, () => [
    slots.default?.(),
  ]),
);

/** The zoom, as a percentage. */
export const CanvasZoom = component<Attrs>((props) => {
  return h(parts.Zoom, { ...(props as object) });
});
