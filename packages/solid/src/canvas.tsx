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

import "@risinghq/ui/theme/components.css";
import "@risinghq/ui/theme/canvas.css";
import type { ComponentProps, JSX } from "@solidjs/web";
import { createParts } from "@ui-sdk/solid/primitive";
import {
  For,
  Show,
  createContext,
  omit,
  untrack,
  useContext,
  type Component,
} from "solid-js";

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
} from "./icons.tsx";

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

type Div = ComponentProps<"div">;
type Button = ComponentProps<"button">;

export type CanvasProps = CanvasOptions & Omit<Div, keyof CanvasOptions>;

/** Draws the board and its toolbars when it has no children. */
export function Canvas(props: CanvasProps) {
  return (
    <parts.Root {...(omit(props, "children") as CanvasOptions)}>
      {props.children ?? (
        <>
          <CanvasBoard />
          <CanvasTools />
          <CanvasActions />
        </>
      )}
    </parts.Root>
  );
}

const HANDLES = ["nw", "n", "ne", "e", "se", "s", "sw", "w"] as const;

function Shape(props: { shape: CanvasShape }) {
  return (
    <parts.Shape value={props.shape.id}>
      <parts.Hit value={props.shape.id} />
      <Show
        when={props.shape.type === "text"}
        fallback={<parts.Path value={props.shape.id} />}
      >
        <parts.Text value={props.shape.id}>
          <For each={linesOf(props.shape.text ?? "")}>
            {(line, index) => (
              <tspan x="0" dy={index() === 0 ? "1em" : "1.25em"}>
                {line || " "}
              </tspan>
            )}
          </For>
        </parts.Text>
      </Show>
    </parts.Shape>
  );
}

/** The drawing surface. Pans, zooms and draws with the current tool. */
export function CanvasBoard(props: Omit<Div, "children">) {
  return (
    <parts.Surface {...(props as object)}>
      {(state) => (
        <>
          <parts.World>
            <parts.Scene>
              <For each={state.scene.shapes} keyed={(shape) => shape.id}>
                {(shape) => <Shape shape={shape()} />}
              </For>
              <parts.Draft />
            </parts.Scene>
            <parts.Frame>
              <Show when={state.handles}>
                <For each={HANDLES}>
                  {(handle) => <parts.Handle value={handle} />}
                </For>
              </Show>
            </parts.Frame>
            <Show when={state.editing}>
              <parts.Editor />
            </Show>
          </parts.World>
          <parts.Lasso />
          <parts.Instructions>{state.instructions}</parts.Instructions>
        </>
      )}
    </parts.Surface>
  );
}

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
export function CanvasTools(props: Div) {
  return (
    <parts.Tools {...(omit(props, "children") as object)}>
      {(state) => (
        <BarContext value={state}>
          {props.children ?? <CanvasToolList />}
        </BarContext>
      )}
    </parts.Tools>
  );
}

/** Every tool the canvas allows, then the colours. */
export function CanvasToolList() {
  const state = useContext(BarContext)!;
  return (
    <>
      <For each={state.tools ?? []}>
        {(tool) => <CanvasToolButton value={tool} />}
      </For>
      <Show when={!state.readonly}>
        <CanvasColors />
      </Show>
    </>
  );
}

export type CanvasToolButtonProps = Omit<Button, "value"> & {
  value: CanvasTool;
};

export function CanvasToolButton(props: CanvasToolButtonProps) {
  const Icon = untrack(() => TOOL_ICONS[props.value]);
  return (
    <parts.Tool {...(omit(props, "children") as { value: CanvasTool })}>
      {props.children ?? <Icon />}
    </parts.Tool>
  );
}

/** One swatch for each colour in the palette. */
export function CanvasColors(props: Omit<Div, "children">) {
  return (
    <parts.Colors {...(props as object)}>
      {(state) => (
        <For each={state.palette}>
          {(color) => <parts.Color value={color} />}
        </For>
      )}
    </parts.Colors>
  );
}

/** The history, zoom and selection buttons: CanvasActionList by default. */
export function CanvasActions(props: Div) {
  return (
    <parts.Actions {...(omit(props, "children") as object)}>
      {(state) => (
        <BarContext value={state}>
          {props.children ?? <CanvasActionList />}
        </BarContext>
      )}
    </parts.Actions>
  );
}

/** Every history, zoom and selection button the canvas allows. */
export function CanvasActionList() {
  const state = useContext(BarContext)!;
  return (
    <>
      <Show when={!state.readonly}>
        <CanvasUndo />
        <CanvasRedo />
      </Show>
      <CanvasZoomOut />
      <CanvasZoom />
      <CanvasZoomIn />
      <CanvasFit />
      <Show when={!state.readonly}>
        <CanvasFill />
        <CanvasFront />
        <CanvasBack />
        <CanvasDuplicate />
        <CanvasRemove />
      </Show>
      <CanvasExport />
    </>
  );
}

/** A button for one action. It shows `icon` unless it has children. */
function CanvasButton(
  props: Button & { action: CanvasAction; icon: JSX.Element },
) {
  return (
    <parts.Action
      value={props.action}
      {...(omit(props, "action", "icon", "children") as object)}
    >
      {props.children ?? props.icon}
    </parts.Action>
  );
}

export const CanvasUndo = (props: Button) => (
  <CanvasButton {...props} action="undo" icon={<Undo />} />
);
export const CanvasRedo = (props: Button) => (
  <CanvasButton {...props} action="redo" icon={<Redo />} />
);
export const CanvasZoomOut = (props: Button) => (
  <CanvasButton {...props} action="zoomOut" icon={<Minus />} />
);
export const CanvasZoomIn = (props: Button) => (
  <CanvasButton {...props} action="zoomIn" icon={<Plus />} />
);
export const CanvasFit = (props: Button) => (
  <CanvasButton {...props} action="fit" icon={<Fit />} />
);
export const CanvasFill = (props: Button) => (
  <CanvasButton {...props} action="fill" icon={<Fill />} />
);
export const CanvasFront = (props: Button) => (
  <CanvasButton {...props} action="front" icon={<Front />} />
);
export const CanvasBack = (props: Button) => (
  <CanvasButton {...props} action="back" icon={<Back />} />
);
export const CanvasDuplicate = (props: Button) => (
  <CanvasButton {...props} action="duplicate" icon={<Copy />} />
);
export const CanvasRemove = (props: Button) => (
  <CanvasButton {...props} action="remove" icon={<Trash />} />
);
export const CanvasExport = (props: Button) => (
  <CanvasButton {...props} action="export" icon={<Download />} />
);

/** The zoom, as a percentage. */
export function CanvasZoom(props: ComponentProps<"span">) {
  return <parts.Zoom {...(props as object)} />;
}
