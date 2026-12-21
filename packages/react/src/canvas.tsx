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
import { createParts } from "@ui-sdk/react/primitive";
import { createContext, use, type ComponentProps, type ReactNode } from "react";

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
export function Canvas({ children, ...props }: CanvasProps) {
  return (
    <parts.Root {...(props as CanvasOptions)}>
      {children ?? (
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

/** Each line paired with its offset in the text, a key that stays put as lines
    are typed below it. */
const startsOf = (lines: string[]) => {
  let start = 0;
  return lines.map((line): [string, number] => {
    const entry: [string, number] = [line, start];
    start += line.length + 1;
    return entry;
  });
};

function Shape({ shape }: { shape: CanvasShape }) {
  return (
    <parts.Shape value={shape.id}>
      <parts.Hit value={shape.id} />
      {shape.type === "text" ? (
        <parts.Text value={shape.id}>
          {startsOf(linesOf(shape.text ?? "")).map(([line, start]) => (
            <tspan key={start} x="0" dy={start === 0 ? "1em" : "1.25em"}>
              {line || " "}
            </tspan>
          ))}
        </parts.Text>
      ) : (
        <parts.Path value={shape.id} />
      )}
    </parts.Shape>
  );
}

/** The drawing surface. Pans, zooms and draws with the current tool. */
export function CanvasBoard(props: Omit<Div, "children">) {
  return (
    <parts.Surface {...(props as object)}>
      {({ scene, handles, editing, instructions }) => (
        <>
          <parts.World>
            <parts.Scene>
              {scene.shapes.map((shape) => (
                <Shape key={shape.id} shape={shape} />
              ))}
              <parts.Draft />
            </parts.Scene>
            <parts.Frame>
              {handles &&
                HANDLES.map((handle) => (
                  <parts.Handle key={handle} value={handle} />
                ))}
            </parts.Frame>
            {editing && <parts.Editor />}
          </parts.World>
          <parts.Lasso />
          <parts.Instructions>{instructions}</parts.Instructions>
        </>
      )}
    </parts.Surface>
  );
}

const TOOLS: [CanvasTool, () => ReactNode][] = [
  ["select", Pointer],
  ["hand", Hand],
  ["rect", Square],
  ["ellipse", Circle],
  ["diamond", Diamond],
  ["arrow", Arrow],
  ["line", Line],
  ["draw", Pen],
  ["text", Type],
];

/** Picks what a press on the board does: CanvasToolList by default. */
export function CanvasTools({ children, ...props }: Div) {
  return (
    <parts.Tools {...(props as object)}>
      {(state) => (
        <BarContext value={state}>{children ?? <CanvasToolList />}</BarContext>
      )}
    </parts.Tools>
  );
}

type BarState = { readonly: boolean; tools?: readonly CanvasTool[] };

const BarContext = createContext<BarState>({ readonly: false });

/** Every tool the canvas allows, then the colours. */
export function CanvasToolList() {
  const { readonly, tools = [] } = use(BarContext);
  return (
    <>
      {tools.map((tool) => (
        <CanvasToolButton key={tool} value={tool} />
      ))}
      {!readonly && <CanvasColors />}
    </>
  );
}

export type CanvasToolButtonProps = Button & { value: CanvasTool };

export function CanvasToolButton({
  children,
  value,
  ...props
}: CanvasToolButtonProps) {
  const Icon = TOOLS.find(([tool]) => tool === value)?.[1];
  return (
    <parts.Tool {...(props as object)} value={value}>
      {children ?? (Icon && <Icon />)}
    </parts.Tool>
  );
}

/** One swatch for each colour in the palette. */
export function CanvasColors(props: Omit<Div, "children">) {
  return (
    <parts.Colors {...(props as object)}>
      {({ palette }) =>
        palette.map((color) => <parts.Color key={color} value={color} />)
      }
    </parts.Colors>
  );
}

/** The history, zoom and selection buttons: CanvasActionList by default. */
export function CanvasActions({ children, ...props }: Div) {
  return (
    <parts.Actions {...(props as object)}>
      {(state) => (
        <BarContext value={state}>
          {children ?? <CanvasActionList />}
        </BarContext>
      )}
    </parts.Actions>
  );
}

/** Every history, zoom and selection button the canvas allows. */
export function CanvasActionList() {
  const { readonly } = use(BarContext);
  return (
    <>
      {!readonly && (
        <>
          <CanvasUndo />
          <CanvasRedo />
        </>
      )}
      <CanvasZoomOut />
      <CanvasZoom />
      <CanvasZoomIn />
      <CanvasFit />
      {!readonly && (
        <>
          <CanvasFill />
          <CanvasFront />
          <CanvasBack />
          <CanvasDuplicate />
          <CanvasRemove />
        </>
      )}
      <CanvasExport />
    </>
  );
}

const action = (value: CanvasAction, Icon: () => ReactNode) =>
  function CanvasActionButton({ children, ...props }: Button) {
    return (
      <parts.Action {...(props as object)} value={value}>
        {children ?? <Icon />}
      </parts.Action>
    );
  };

export const CanvasUndo = /* @__PURE__ */ action("undo", Undo);
export const CanvasRedo = /* @__PURE__ */ action("redo", Redo);
export const CanvasZoomOut = /* @__PURE__ */ action("zoomOut", Minus);
export const CanvasZoomIn = /* @__PURE__ */ action("zoomIn", Plus);
export const CanvasFit = /* @__PURE__ */ action("fit", Fit);
export const CanvasFill = /* @__PURE__ */ action("fill", Fill);
export const CanvasFront = /* @__PURE__ */ action("front", Front);
export const CanvasBack = /* @__PURE__ */ action("back", Back);
export const CanvasDuplicate = /* @__PURE__ */ action("duplicate", Copy);
export const CanvasRemove = /* @__PURE__ */ action("remove", Trash);
export const CanvasExport = /* @__PURE__ */ action("export", Download);

/** The zoom, as a percentage. */
export function CanvasZoom(props: ComponentProps<"span">) {
  return <parts.Zoom {...(props as object)} />;
}
