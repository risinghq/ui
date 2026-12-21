import {
  announce,
  bindDrag,
  createChange,
  createLasso,
  createMove,
  createResize,
  createRovingFocus,
  createSelection,
  createUndoStack,
  createViewport,
  css,
  definePrimitive,
  dragThreshold,
  type LassoDraft,
  live,
  type MoveDraft,
  type MovePoint,
  type ResizeDraft,
  type ResizeHandle,
  selects,
  spatialMove,
  type Viewport,
} from "@ui-sdk/core";

import {
  type CanvasAction,
  type CanvasLabels,
  type CanvasTool,
  LABELS,
  TOOL_KEYS,
} from "./labels.ts";
import {
  boundsOf,
  type CanvasBox,
  type CanvasPoint,
  type CanvasScene,
  type CanvasShape,
  type CanvasShapeType,
  duplicate,
  fontSize,
  freeId,
  fromPoints,
  isClosed,
  isPath,
  resized,
  restack,
  shapePath,
  snapAngle,
  TEXT_SIZE,
  textBox,
} from "./scene.ts";

export type CanvasChange = { reason: string; event?: Event };

export type CanvasOptions = {
  value?: CanvasScene;
  defaultValue?: CanvasScene;
  onValueChange?: (value: CanvasScene, change: CanvasChange) => void;
  /** The ids of the selected shapes. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[], change: CanvasChange) => void;
  tool?: CanvasTool;
  defaultTool?: CanvasTool;
  onToolChange?: (tool: CanvasTool, change: CanvasChange) => void;
  /** The tools a button or key can pick. All of them by default. */
  tools?: CanvasTool[];
  /** Names the canvas for a screen reader. */
  label: string;
  /** Keeps pan, zoom and selection, and stops every edit. */
  readonly?: boolean;
  /** The colour names a shape can take. The theme gives each its colour. */
  palette?: string[];
  labels?: Partial<CanvasLabels>;
};

type TextDraft = {
  id: string;
  x: number;
  y: number;
  size: number;
  text: string;
};

type CanvasState = {
  value: CanvasScene;
  selected: string[];
  tool: CanvasTool;
  /** The colour and fill the next shape takes. */
  color: string;
  filled: boolean;
  focused: string | null;
  moving: MoveDraft | null;
  resizing: ResizeDraft | null;
  /** The points of a line or pen stroke being drawn, in canvas units. */
  drawing: CanvasPoint[] | null;
  lasso: LassoDraft | null;
  viewport: Viewport;
  editing: TextDraft | null;
  ready: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

export const PALETTE = ["ink", "red", "blue", "green", "amber"];
const EMPTY: CanvasScene = { shapes: [] };
const PADDING = 32;
const STEP = 8;
const NEW_BOX = { width: 160, height: 96 };
const EDITABLE = "input,textarea,select,[contenteditable]";

const boxesBy = new WeakMap<CanvasScene, Record<string, CanvasBox>>();
const boxesOf = (value: CanvasScene) => {
  let boxes = boxesBy.get(value);
  if (!boxes) {
    boxes = Object.fromEntries(
      value.shapes.map(({ id, x, y, width, height }) => [
        id,
        { x, y, width, height },
      ]),
    );
    boxesBy.set(value, boxes);
  }
  return boxes;
};
const shapeAt = (state: CanvasState, id: string) =>
  state.value.shapes.find((shape) => shape.id === id);

/** The box a shape shows in now: mid-resize, mid-move, or at rest. */
function shownBox(state: CanvasState, id: string): CanvasBox | null {
  const draft = state.resizing?.key === id ? state.resizing.box : null;
  const box = draft ?? boxesOf(state.value)[id];
  if (!box) return null;
  const moving = state.moving?.keys.includes(id) ? state.moving : null;
  return moving ? { ...box, x: box.x + moving.dx, y: box.y + moving.dy } : box;
}
const translate = (box: CanvasBox | null) =>
  box ? `translate(${box.x} ${box.y})` : undefined;
const at = (box: CanvasBox) => ({ ...box, x: 0, y: 0 });

/** The shape on the way in: a new box being pulled out or a line being drawn. */
function draftShape(state: CanvasState): CanvasShape | null {
  const type = state.tool as CanvasShapeType;
  if (state.drawing && state.drawing.length > 1)
    return { id: "", type, ...fromPoints(state.drawing) };
  const draft = state.resizing;
  if (draft && !shapeAt(state, draft.key))
    return { id: draft.key, type, ...draft.box };
  return null;
}

export const canvas = /* @__PURE__ */ definePrimitive({
  name: "canvas",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    selected: "list",
    defaultSelected: "list",
    onSelectedChange: "callback",
    tool: "string",
    defaultTool: "string",
    onToolChange: "callback",
    tools: "list",
    label: "string",
    readonly: "boolean",
    palette: "list",
    labels: "value",
  },
  state: (options: CanvasOptions): CanvasState => ({
    value: options.value ?? options.defaultValue ?? EMPTY,
    selected: options.selected ?? options.defaultSelected ?? [],
    tool: options.tool ?? options.defaultTool ?? "select",
    color: (options.palette ?? PALETTE)[0]!,
    filled: false,
    focused: null,
    moving: null,
    resizing: null,
    drawing: null,
    lasso: null,
    viewport: { x: 0, y: 0, zoom: 1 },
    editing: null,
    ready: false,
    canUndo: false,
    canRedo: false,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    ...(options.selected === undefined ? {} : { selected: options.selected }),
    ...(options.tool === undefined ? {} : { tool: options.tool }),
  }),
  controlled: ["value", "selected", "tool"],
  live: ["moving", "resizing", "drawing", "lasso", "viewport"],
  api: (context) => {
    const { store, options } = context;
    const change = createChange(context);
    const labels = (): CanvasLabels => ({ ...LABELS, ...options().labels });
    const scene = () => store.get().value;
    const shape = (id: string) => shapeAt(store.get(), id);
    const readonly = () => options().readonly === true;
    const tools = () => {
      const offered = options().tools ?? Object.values(TOOL_KEYS);
      return readonly()
        ? offered.filter((tool) => tool === "select" || tool === "hand")
        : offered;
    };
    const name = (id: string) => {
      const found = shape(id);
      if (!found) return id;
      return found.type === "text" && found.text
        ? found.text
        : labels().shape(found.type);
    };
    let surface: HTMLElement | null = null;
    let drawn: SVGSVGElement | null = null;
    let editor: HTMLTextAreaElement | null = null;
    let stopDrawing: (() => void) | null = null;
    context.onDestroy(() => stopDrawing?.());

    const history = createUndoStack<CanvasScene>(scene(), { limit: 100 });
    let recorded = scene();
    const record = (value: CanvasScene, group?: string) => {
      history.record(value, { group });
      recorded = value;
    };
    // The page may have changed the value since the last edit here.
    const settle = () => {
      const value = scene();
      if (value === recorded) return;
      if (JSON.stringify(value) !== JSON.stringify(recorded)) {
        history.seal();
        record(value);
      }
      recorded = value;
    };
    const showHistory = () =>
      store.set({ canUndo: history.canUndo(), canRedo: history.canRedo() });

    const commit = (
      value: CanvasScene,
      details: CanvasChange,
      group?: string,
    ): boolean => {
      if (readonly()) return false;
      settle();
      if (!change("value", value, details)) return false;
      record(value, group);
      showHistory();
      const kept = store
        .get()
        .selected.filter((id) => value.shapes.some((s) => s.id === id));
      if (kept.length < store.get().selected.length)
        change("selected", kept, details);
      return true;
    };
    const travel = (step: "undo" | "redo", event?: Event): boolean => {
      if (readonly()) return false;
      settle();
      const value = history[step]();
      if (!value) return false;
      const taken = change("value", value, { reason: step, event });
      if (taken) recorded = value;
      else history[step === "undo" ? "redo" : "undo"]();
      showHistory();
      const { focused, selected } = store.get();
      const kept = selected.filter((id) => shapeAt(store.get(), id));
      if (kept.length < selected.length)
        change("selected", kept, { reason: step, event });
      if (taken && focused && !shapeAt(store.get(), focused))
        focusShape(value.shapes.at(-1)?.id);
      return taken;
    };
    const update = (
      ids: string[],
      edit: (shape: CanvasShape) => CanvasShape,
      details: CanvasChange,
      group?: string,
    ) =>
      commit(
        {
          ...scene(),
          shapes: scene().shapes.map((entry) =>
            ids.includes(entry.id) ? edit(entry) : entry,
          ),
        },
        details,
        group,
      );

    const viewport = createViewport<CanvasState>(context, {
      key: "viewport",
      surface: () => surface,
      minZoom: () => 0.1,
      maxZoom: () => 4,
      message: (zoom) => labels().zoomed(Math.round(zoom * 100)),
    });
    const roving = createRovingFocus<CanvasState, { value: string }>(context, {
      slot: "shape",
      key: "focused",
      move: spatialMove(),
    });
    const selection = createSelection(context, {
      key: "selected",
      set: (value, details) => change("selected", value, details),
      order: () => roving.items().map((item) => item.key),
      multiple: () => true,
    });
    const select = (ids: string[], details: CanvasChange) =>
      change("selected", ids, details);
    const setTool = (tool: CanvasTool, details: CanvasChange) =>
      store.get().tool !== tool && change("tool", tool, details);

    let positions:
      | { value: CanvasScene; at: Record<string, MovePoint> }
      | undefined;
    const withPositions = {
      ...store,
      get: () => {
        const state = store.get();
        if (positions?.value !== state.value) {
          positions = {
            value: state.value,
            at: Object.fromEntries(
              state.value.shapes.map(({ id, x, y }) => [id, { x, y }]),
            ),
          };
        }
        return { ...state, positions: positions.at };
      },
    };
    const move = createMove<
      CanvasState & { positions: Record<string, MovePoint> }
    >({ ...context, store: withPositions } as never, {
      key: "positions",
      draft: "moving",
      set: (to, details) =>
        update(
          Object.keys(to),
          (entry) => ({
            ...entry,
            x: Math.round(to[entry.id]!.x),
            y: Math.round(to[entry.id]!.y),
          }),
          details,
          details.reason === "move-key" ? "move-key" : undefined,
        ),
      group: (key) =>
        store.get().selected.includes(key) ? store.get().selected : [key],
      step: () => STEP,
      largeStep: () => STEP * 5,
      scale: () => viewport.get().zoom,
      disabled: readonly,
      label: name,
      message: ({ keys }) => labels().moved(keys.map(name)),
    });

    const add = (
      input: Omit<CanvasShape, "id"> & { id?: string },
      details: CanvasChange,
    ): string | null => {
      const id = input.id ?? freeId(scene().shapes.map((entry) => entry.id));
      const { color, filled } = store.get();
      const added: CanvasShape = {
        ...(isClosed(input.type) ? { filled } : {}),
        color,
        ...input,
        id,
      };
      if (!commit({ ...scene(), shapes: [...scene().shapes, added] }, details))
        return null;
      select([id], details);
      announce(labels().added(input.type));
      if (input.type !== "draw") setTool("select", details);
      return id;
    };

    const resize = createResize<CanvasState>(context, {
      boxes: (state) => boxesOf(state.value),
      draft: "resizing",
      set: (boxes, details) => {
        const known = boxesOf(scene());
        const key = Object.keys(boxes).find((id) => boxes[id] !== known[id]);
        const box = key && boxes[key];
        if (!key || !box) return false;
        const found = shape(key);
        if (found)
          return update(
            [key],
            (entry) => resized(entry, box),
            details,
            details.reason === "resize-key" ? "resize-key" : undefined,
          );
        const type = store.get().tool;
        if (!isClosed(type as CanvasShapeType) || box.width + box.height < 8)
          return false;
        return (
          add({ type: type as CanvasShapeType, ...box, id: key }, details) !==
          null
        );
      },
      min: (key) => {
        const found = shape(key);
        return !found || isPath(found.type)
          ? { width: 0, height: 0 }
          : { width: STEP, height: STEP };
      },
      aspect: (key) => {
        const found = shape(key);
        return found?.type === "text" ? found.width / found.height : undefined;
      },
      scale: () => viewport.get().zoom,
      disabled: readonly,
      label: name,
    });

    const lasso = createLasso<CanvasState>(context, {
      slot: "shape",
      draft: "lasso",
      selected: () => store.get().selected,
      set: (keys, details) => select(keys, details),
      message: (count) => labels().selected(count),
    });

    /** A press belongs to the innermost part that takes it. React hands parts
        the native event, so stopping it does not keep it from the parts around. */
    const taken = new WeakSet<Event>();
    const take = (event: Event): boolean => {
      if (taken.has(event)) return false;
      taken.add(event);
      return true;
    };
    const pointAt = (x: number, y: number): CanvasPoint => {
      const point = viewport.toCanvas(x, y);
      return [Math.round(point.x * 10) / 10, Math.round(point.y * 10) / 10];
    };
    const centre = (): CanvasPoint => {
      const view = viewport.visible();
      return [
        Math.round((view.left + view.right) / 2),
        Math.round((view.top + view.bottom) / 2),
      ];
    };

    const fit = (): boolean => {
      const bounds = boundsOf(scene().shapes);
      if (!bounds) return false;
      return viewport.fit(
        {
          left: bounds.x,
          top: bounds.y,
          right: bounds.x + bounds.width,
          bottom: bounds.y + bounds.height,
        },
        { padding: PADDING, maxZoom: 1 },
      );
    };
    const focusShape = (id: string | undefined) =>
      requestAnimationFrame(() => (id ? roving.focus(id) : surface?.focus()));

    const remove = (ids: string[], details: CanvasChange): boolean => {
      const gone = new Set(ids);
      const rest = scene().shapes.filter((entry) => !gone.has(entry.id));
      if (!commit({ ...scene(), shapes: rest }, details)) return false;
      announce(labels().removed(ids.length));
      focusShape(rest.at(-1)?.id);
      return true;
    };

    const edit = (draft: TextDraft) => {
      if (readonly()) return;
      store.set({ editing: draft });
    };
    const editShape = (id: string) => {
      const found = shape(id);
      if (found?.type !== "text") return false;
      edit({
        id,
        x: found.x,
        y: found.y,
        size: fontSize(found),
        text: found.text ?? "",
      });
      return true;
    };
    const editAt = ([x, y]: CanvasPoint) =>
      edit({
        id: freeId(scene().shapes.map((entry) => entry.id)),
        x,
        y: y - TEXT_SIZE / 2,
        size: TEXT_SIZE,
        text: "",
      });
    const finishEditing = (event?: Event) => {
      const draft = store.get().editing;
      if (!draft) return;
      const text = (editor?.value ?? draft.text).replace(/\s+$/, "");
      store.set({ editing: null });
      const details = { reason: "edit", event };
      const box = { x: draft.x, y: draft.y, ...textBox(text, draft.size) };
      const found = shape(draft.id);
      if (!text) {
        if (found) remove([draft.id], details);
        else surface?.focus();
        return;
      }
      if (found) {
        if (found.text !== text)
          update([draft.id], (entry) => ({ ...entry, ...box, text }), details);
      } else add({ id: draft.id, type: "text", ...box, text }, details);
      focusShape(draft.id);
    };

    /** Follows the pointer for a line, an arrow or a pen stroke. */
    const draw = (
      event: PointerEvent,
      el: HTMLElement,
      type: CanvasShapeType,
    ) => {
      const start = pointAt(event.clientX, event.clientY);
      stopDrawing?.();
      store.set({ drawing: [start] });
      stopDrawing = bindDrag(el, event, {
        threshold: type === "draw" ? 0 : dragThreshold,
        cancelOnEscape: true,
        onMove: ({ x, y, event: moved }) => {
          const points = store.get().drawing;
          if (!points) return;
          const point = pointAt(x, y);
          if (type !== "draw") {
            const end = moved.shiftKey ? snapAngle(start, point) : point;
            store.set({ drawing: [start, end] });
            return;
          }
          const [lx, ly] = points.at(-1)!;
          if (
            Math.hypot(point[0] - lx, point[1] - ly) * viewport.get().zoom <
            2
          )
            return;
          store.set({ drawing: [...points, point] });
        },
        onEnd: (ended, canceled) => {
          stopDrawing = null;
          const points = store.get().drawing;
          store.set({ drawing: null });
          if (canceled || !points || points.length < 2) return;
          const box = fromPoints(points);
          if (box.width + box.height < 4) return;
          add({ type, ...box }, { reason: "draw", event: ended });
        },
      });
    };

    /** Adds the current tool's shape in the middle of the view, for a keyboard. */
    const addAtCentre = (event: Event): boolean => {
      const tool = store.get().tool;
      if (tool === "select" || tool === "hand" || readonly()) return false;
      const [cx, cy] = centre();
      if (tool === "text") {
        editAt([cx, cy]);
        return true;
      }
      const { width, height } = NEW_BOX;
      const box = { x: cx - width / 2, y: cy - height / 2, width, height };
      const points: CanvasPoint[] =
        tool === "draw"
          ? Array.from({ length: 9 }, (_, i) => [i * 20, 48 + Math.sin(i) * 32])
          : [
              [0, 0],
              [width, 0],
            ];
      const id = add(
        isPath(tool)
          ? {
              type: tool,
              ...fromPoints(points.map(([x, y]) => [x + box.x, y + box.y])),
            }
          : { type: tool, ...box },
        { reason: "add-key", event },
      );
      if (id) focusShape(id);
      return id !== null;
    };

    const pickColor = (color: string, event?: Event) => {
      store.set({ color });
      const { selected } = store.get();
      if (selected.length > 0)
        update(selected, (entry) => ({ ...entry, color }), {
          reason: "color",
          event,
        });
    };
    const toggleFill = (event?: Event) => {
      const filled = !store.get().filled;
      store.set({ filled });
      const ids = store
        .get()
        .selected.filter((id) => isClosed(shape(id)?.type ?? "line"));
      if (ids.length > 0)
        update(ids, (entry) => ({ ...entry, filled }), {
          reason: "fill",
          event,
        });
    };
    const copy = (event?: Event) => {
      const { selected } = store.get();
      if (selected.length === 0) return false;
      const made = duplicate(scene(), selected);
      const details = { reason: "duplicate", event };
      if (!commit(made.scene, details)) return false;
      select(made.ids, details);
      focusShape(made.ids.at(-1));
      return true;
    };

    /** The drawing as a standalone SVG file, coloured as the page shows it. */
    const svg = (): string | null => {
      const bounds = boundsOf(scene().shapes);
      if (!drawn || !bounds) return null;
      const clone = drawn.cloneNode(true) as SVGSVGElement;
      const shown = drawn.querySelectorAll("path,text");
      clone.querySelectorAll<SVGElement>("path,text").forEach((node, i) => {
        const style = getComputedStyle(shown[i]!);
        for (const prop of [
          "fill",
          "fill-opacity",
          "stroke",
          "stroke-width",
          "stroke-linecap",
          "stroke-linejoin",
          "font-family",
          "font-weight",
        ])
          node.style.setProperty(prop, style.getPropertyValue(prop));
      });
      clone
        .querySelectorAll('[data-slot="canvas-hit"],[data-slot="canvas-draft"]')
        .forEach((node) => node.remove());
      const pad = 16;
      const { x, y, width, height } = bounds;
      clone.removeAttribute("style");
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute(
        "viewBox",
        `${x - pad} ${y - pad} ${width + pad * 2} ${height + pad * 2}`,
      );
      clone.setAttribute("width", String(width + pad * 2));
      clone.setAttribute("height", String(height + pad * 2));
      return new XMLSerializer().serializeToString(clone);
    };
    const download = (): boolean => {
      const text = svg();
      if (!text) return false;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([text], { type: "image/svg+xml" }),
      );
      link.download = `${options().label || "drawing"}.svg`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 0);
      return true;
    };

    const act = (action: CanvasAction, event?: Event): boolean => {
      const { selected } = store.get();
      const details = { reason: action, event };
      switch (action) {
        case "undo":
        case "redo":
          return travel(action, event);
        case "zoomIn":
          return (viewport.zoomBy(1.25), true);
        case "zoomOut":
          return (viewport.zoomBy(0.8), true);
        case "fit":
          return fit();
        case "fill":
          return (toggleFill(event), true);
        case "front":
        case "back":
          return (
            selected.length > 0 &&
            commit(restack(scene(), selected, action), details)
          );
        case "duplicate":
          return copy(event);
        case "remove":
          return selected.length > 0 && remove(selected, details);
        case "export":
          return download();
      }
    };
    const offAction = (state: CanvasState, action: CanvasAction): boolean => {
      const none = state.selected.length === 0;
      const empty = state.value.shapes.length === 0;
      switch (action) {
        case "undo":
          return !state.canUndo;
        case "redo":
          return !state.canRedo;
        case "fit":
        case "export":
          return empty;
        case "front":
        case "back":
        case "duplicate":
        case "remove":
          return none || readonly();
        case "fill":
          return readonly();
        default:
          return false;
      }
    };

    const isActive = () =>
      surface?.contains(surface.ownerDocument.activeElement) ?? false;

    return {
      labels,
      take,
      readonly,
      label: () => options().label,
      palette: () => options().palette ?? PALETTE,
      tools,
      move,
      resize,
      lasso,
      viewport,
      roving,
      act,
      offAction,
      svg,
      add,
      fit: () => fit(),
      finishEditing,
      setTool: (tool: CanvasTool, event?: Event) =>
        setTool(tool, { reason: "tool", event }),
      pickColor,
      bindSurface(el: HTMLElement) {
        surface = el;
        // The page keeps its scroll until the reader is working in the canvas.
        const wheel = (event: WheelEvent) => {
          if (event.ctrlKey || event.metaKey || isActive())
            viewport.wheel(event);
        };
        el.addEventListener("wheel", wheel, { passive: false });
        const frame = requestAnimationFrame(() => {
          fit();
          store.set({ ready: true });
        });
        return () => {
          cancelAnimationFrame(frame);
          el.removeEventListener("wheel", wheel);
          surface = null;
        };
      },
      bindScene(el: SVGSVGElement) {
        drawn = el;
        return () => {
          drawn = null;
        };
      },
      bindEditor(el: HTMLTextAreaElement) {
        editor = el;
        el.value = store.get().editing?.text ?? "";
        const frame = requestAnimationFrame(() => {
          el.focus({ preventScroll: true });
          el.select();
        });
        return () => {
          cancelAnimationFrame(frame);
          if (editor === el) editor = null;
        };
      },
      editorKeydown(event: KeyboardEvent) {
        if (
          event.key === "Escape" ||
          (event.key === "Enter" && (event.ctrlKey || event.metaKey))
        ) {
          event.preventDefault();
          finishEditing(event);
        }
      },
      shortcut(event: KeyboardEvent) {
        if ((event.target as HTMLElement).closest(EDITABLE)) return;
        const mod = event.ctrlKey || event.metaKey;
        const key = event.key.toLowerCase();
        if (mod && !event.altKey) {
          if (key === "z" || key === "y") {
            event.preventDefault();
            travel(key === "y" || event.shiftKey ? "redo" : "undo", event);
          } else if (key === "d") {
            event.preventDefault();
            copy(event);
          } else if (key === "a" && isActive()) {
            event.preventDefault();
            select(
              scene().shapes.map((entry) => entry.id),
              { reason: "select-all", event },
            );
          }
          return;
        }
        if (event.altKey || event.shiftKey) return;
        const tool = TOOL_KEYS[key];
        if (tool && tools().includes(tool)) {
          event.preventDefault();
          setTool(tool, { reason: "tool-key", event });
        }
      },
      surfaceKeydown(event: KeyboardEvent, el: HTMLElement) {
        if (event.target !== el) return;
        if (event.key === "Enter" && addAtCentre(event)) event.preventDefault();
        else if (event.key === "1") fit();
        else viewport.keydown(event);
      },
      shapeKeydown(event: KeyboardEvent, el: HTMLElement, id: string) {
        if (event.target !== el) return;
        if (move.keydown(event, id)) return;
        const arrow = {
          ArrowLeft: [-1, 0],
          ArrowRight: [1, 0],
          ArrowUp: [0, -1],
          ArrowDown: [0, 1],
        }[event.key];
        if (arrow && event.shiftKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          if (!readonly())
            resize.resizeBy(id, "se", arrow[0]! * STEP, arrow[1]! * STEP, {
              reason: "resize-key",
              event,
            });
          return;
        }
        const rect = el.getBoundingClientRect();
        const middle = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
        if (viewport.keydown(event, middle)) return;
        const { selected } = store.get();
        const details = { reason: "key", event };
        if (event.key === "1") fit();
        else if (event.key === "Delete" || event.key === "Backspace") {
          event.preventDefault();
          remove(selected.includes(id) ? selected : [id], details);
        } else if (event.key === " ") {
          event.preventDefault();
          selection.toggle(id, { reason: "item-press", event });
        } else if (event.key === "Enter") {
          event.preventDefault();
          if (!editShape(id)) selection.choose(id, details);
        } else if (event.key === "Escape" && selected.length > 0) {
          select([], details);
        } else roving.keydown(event, el);
      },
      shapePointerdown(event: PointerEvent, el: Element, id: string) {
        const tool = store.get().tool;
        if (event.button !== 0 || tool !== "select") return;
        if (!take(event)) return;
        if (event.shiftKey || event.metaKey || event.ctrlKey) {
          selection.toggle(id, { reason: "item-press", event });
        } else if (!store.get().selected.includes(id)) {
          selection.choose(id, { reason: "item-press", event });
        }
        if (readonly()) viewport.pointerdown(event);
        else move.pointerdown(event, id, el as HTMLElement);
      },
      handlePointerdown(
        event: PointerEvent,
        el: HTMLElement,
        handle: ResizeHandle,
      ) {
        const [id] = store.get().selected;
        if (!id || !take(event)) return;
        resize.pointerdown(event, id, handle, el);
      },
      surfacePointerdown(event: PointerEvent, el: HTMLElement) {
        if (!take(event)) return;
        if (store.get().editing) finishEditing(event);
        el.focus({ preventScroll: true });
        const tool = store.get().tool;
        if (readonly() || tool === "hand" || event.button !== 0)
          return viewport.pointerdown(event);
        const details = { reason: "item-press", event };
        if (tool === "select") {
          if (event.pointerType !== "mouse") return viewport.pointerdown(event);
          if (!event.shiftKey && store.get().selected.length > 0)
            select([], details);
          return lasso.pointerdown(event, el);
        }
        const point = pointAt(event.clientX, event.clientY);
        if (tool === "text") return editAt(point);
        if (isPath(tool)) return draw(event, el, tool);
        resize.surfacePointerdown(
          event,
          freeId(scene().shapes.map((entry) => entry.id)),
          { x: point[0], y: point[1] },
          el,
        );
      },
      dblclick(event: MouseEvent) {
        if (readonly()) return;
        const target = event.target as Element;
        const id = target
          .closest("[data-canvas-shape]")
          ?.getAttribute("data-canvas-shape");
        if (id) {
          editShape(id);
          return;
        }
        if (
          store.get().tool === "select" &&
          !target.closest("[data-slot=canvas-frame]")
        )
          editAt(pointAt(event.clientX, event.clientY));
      },
      focusShape(id: string) {
        const box = shownBox(store.get(), id);
        if (!box || store.get().moving) return;
        viewport.reveal({
          left: box.x,
          top: box.y,
          right: box.x + box.width,
          bottom: box.y + box.height,
        });
      },
    };
  },
  slots: (slot) => ({
    root: slot<object, { readonly: boolean }>({
      state: (_state, { api }) => ({ readonly: api.readonly() }),
      attrs: (state, { api }) => ({
        "data-readonly": api.readonly() ? "" : undefined,
        "data-tool": state.tool,
      }),
      on: { keydown: (event, { api }) => api.shortcut(event) },
    }),
    surface: slot<
      object,
      {
        scene: CanvasScene;
        /** Shows the resize handles: one shape selected and editing allowed. */
        handles: boolean;
        editing: boolean;
        instructions: string;
      }
    >({
      state: (state, { api }) => ({
        scene: state.value,
        handles:
          state.selected.length === 1 && !api.readonly() && !state.editing,
        editing: state.editing !== null,
        instructions: api.labels().instructions,
      }),
      attrs: (state, { id, api }) => ({
        tabindex: "-1",
        role: "application",
        "aria-label": api.label(),
        "aria-roledescription": api.labels().canvas,
        "aria-describedby": `${id}-instructions`,
        "data-ready": state.ready ? "" : undefined,
        style: css({
          position: "relative",
          overflow: "hidden",
          "user-select": "none",
        }),
      }),
      live: live<CanvasState, any, object>(({ viewport: { x, y, zoom } }) => ({
        style: css({
          "--canvas-x": `${x}px`,
          "--canvas-y": `${y}px`,
          "--canvas-zoom": zoom,
        }),
      })),
      on: {
        pointerdown: (event, { el, api }) =>
          el && api.surfacePointerdown(event, el),
        keydown: (event, { el, api }) => el && api.surfaceKeydown(event, el),
        dblclick: (event, { api }) => api.dblclick(event),
      },
      bind: (el, { api }) => api.bindSurface(el),
    }),
    world: slot({
      attrs: (state) => ({
        style: css({
          position: "absolute",
          left: 0,
          top: 0,
          width: "1px",
          height: "1px",
          visibility: state.ready ? undefined : "hidden",
        }),
      }),
      live: live<CanvasState, any, object>((state, { api }) => ({
        style: api.viewport.style(state),
      })),
    }),
    scene: slot({
      attrs: (_state, { api }) => ({
        role: "listbox",
        "aria-label": api.label(),
        "aria-multiselectable": "true",
        width: "1",
        height: "1",
        style: css({ position: "absolute", overflow: "visible" }),
      }),
      bind: (el, { api }) => api.bindScene(el as unknown as SVGSVGElement),
    }),
    shape: slot<{ value: string }, { selected: boolean }>({
      props: { value: "string" },
      selects: selects({ focused: ({ key }) => [key, null] }),
      state: (state, { key }) => ({ selected: state.selected.includes(key) }),
      attrs: (state, part) => {
        const { key, api } = part;
        const found = shapeAt(state, key);
        const labels = api.labels();
        return {
          role: "option",
          "aria-label":
            found?.type === "text" && found.text
              ? found.text
              : found && labels.shape(found.type),
          "aria-roledescription": found && labels.shape(found.type),
          "aria-selected": String(state.selected.includes(key)),
          tabindex: api.roving.tabIndex(state, part),
          "data-canvas-shape": key,
          "data-type": found?.type,
          "data-color": found?.color,
          "data-filled": found?.filled ? "" : undefined,
          "data-selected": state.selected.includes(key) ? "" : undefined,
          "data-editing": state.editing?.id === key ? "" : undefined,
        };
      },
      live: live<CanvasState, any, { value: string }>(
        (state, { key, api }) => ({
          transform: translate(shownBox(state, key)),
          "data-dragging":
            api.move.dragging(state, key) || state.resizing?.key === key
              ? ""
              : undefined,
          "data-lassoed": api.lasso.touches(state, key) ? "" : undefined,
        }),
      ),
      on: {
        keydown: (event, { el, api, key }) =>
          el && api.shapeKeydown(event, el, key),
        pointerdown: (event, { el, api, key }) =>
          el && api.shapePointerdown(event, el, key),
        focus: (_event, { api, key }) => api.focusShape(key),
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
    hit: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { key }) => {
        const type = shapeAt(state, key)?.type ?? "line";
        return {
          fill: "transparent",
          stroke: "transparent",
          "stroke-width": "12",
          "stroke-linejoin": "round",
          "stroke-linecap": "round",
          style: css({
            "pointer-events": isPath(type) ? "stroke" : "all",
          }),
        };
      },
      live: live<CanvasState, any, { value: string }>((state, { key }) => {
        const found = shapeAt(state, key);
        const box = shownBox(state, key);
        if (!found || !box) return { d: "" };
        const type = found.type === "text" ? "rect" : found.type;
        return { d: shapePath({ ...found, type }, at(box)) };
      }),
    }),
    path: slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({
        "aria-hidden": "true",
        style: css({ "pointer-events": "none" }),
      }),
      live: live<CanvasState, any, { value: string }>((state, { key }) => {
        const found = shapeAt(state, key);
        const box = shownBox(state, key);
        return { d: found && box ? shapePath(found, at(box)) : "" };
      }),
    }),
    text: slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({
        "aria-hidden": "true",
        style: css({ "pointer-events": "none" }),
      }),
      live: live<CanvasState, any, { value: string }>((state, { key }) => {
        const found = shapeAt(state, key);
        const box = shownBox(state, key);
        return {
          "font-size": found && box ? String(fontSize(found, box)) : undefined,
        };
      }),
    }),
    draft: slot({
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-color": state.color,
        "data-filled":
          state.filled && isClosed(state.tool as CanvasShapeType)
            ? ""
            : undefined,
        "data-type": state.tool,
        style: css({ "pointer-events": "none" }),
      }),
      live: live<CanvasState, any, object>((state) => {
        const shape = draftShape(state);
        return shape
          ? { d: shapePath(shape), transform: translate(shape) }
          : { d: "", transform: undefined };
      }),
    }),
    frame: slot({
      attrs: () => ({
        "aria-hidden": "true",
        style: css({ position: "absolute", "pointer-events": "none" }),
      }),
      live: live<CanvasState, any, object>((state) => {
        const boxes = state.selected
          .map((id) => shownBox(state, id))
          .filter((box): box is CanvasBox => box !== null);
        const bounds = state.editing ? null : boundsOf(boxes);
        return {
          "data-single": state.selected.length === 1 ? "" : undefined,
          style: bounds
            ? css({
                left: `${bounds.x}px`,
                top: `${bounds.y}px`,
                width: `${bounds.width}px`,
                height: `${bounds.height}px`,
              })
            : css({ display: "none" }),
        };
      }),
    }),
    handle: slot<{ value: ResizeHandle }>({
      props: { value: "string" },
      attrs: (_state, { key, api }) => ({
        ...api.resize.handleAttrs(key as ResizeHandle),
        "aria-hidden": "true",
      }),
      on: {
        pointerdown: (event, { el, api, key }) =>
          el && api.handlePointerdown(event, el, key as ResizeHandle),
      },
    }),
    editor: slot({
      attrs: (state, { api }) => {
        const draft = state.editing;
        return {
          "aria-label": api.labels().editor,
          rows: "1",
          spellcheck: "false",
          "data-color": state.color,
          style: draft
            ? css({
                position: "absolute",
                left: `${draft.x}px`,
                top: `${draft.y}px`,
                "font-size": `${draft.size}px`,
              })
            : undefined,
        };
      },
      on: {
        keydown: (event, { api }) => api.editorKeydown(event),
        blur: (event, { api }) => api.finishEditing(event),
        pointerdown: (event, { api }) => api.take(event),
      },
      bind: (el, { api }) => api.bindEditor(el as HTMLTextAreaElement),
    }),
    lasso: slot({
      attrs: () => ({ "aria-hidden": "true" }),
      live: live<CanvasState, any, object>((state, { api }) => ({
        style: api.lasso.style(state),
      })),
    }),
    tools: slot<object, { readonly: boolean; tools: CanvasTool[] }>({
      state: (_state, { api }) => ({
        readonly: api.readonly(),
        tools: api.tools(),
      }),
      attrs: (_state, { api }) => ({
        role: "toolbar",
        "aria-label": api.labels().tools,
      }),
    }),
    tool: slot<{ value: CanvasTool }>({
      props: { value: "string" },
      attrs: (state, { key, api }) => {
        const label = api.labels()[key as CanvasTool];
        const shortcut = Object.entries(TOOL_KEYS)
          .find(([, tool]) => tool === key)?.[0]
          ?.toUpperCase();
        const off = !api.tools().includes(key as CanvasTool);
        return {
          type: "button",
          "aria-label": label,
          "aria-keyshortcuts": shortcut,
          "aria-pressed": String(state.tool === key),
          title: shortcut ? `${label} (${shortcut})` : label,
          "aria-disabled": off ? "true" : undefined,
        };
      },
      press: ({ api, key }) => {
        if (!api.tools().includes(key as CanvasTool)) return;
        api.setTool(key as CanvasTool);
      },
    }),
    colors: slot<object, { palette: string[] }>({
      state: (_state, { api }) => ({ palette: api.palette() }),
      attrs: (_state, { api }) => ({
        role: "group",
        "aria-label": api.labels().colors,
      }),
    }),
    actions: slot<object, { readonly: boolean }>({
      state: (_state, { api }) => ({ readonly: api.readonly() }),
      attrs: (_state, { api }) => ({
        role: "toolbar",
        "aria-label": api.labels().actions,
      }),
    }),
    color: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { key, api }) => ({
        type: "button",
        "aria-label": api.labels().color(key),
        title: api.labels().color(key),
        "aria-pressed": String(state.color === key),
        "data-color": key,
      }),
      press: ({ api, key }) => api.pickColor(key),
    }),
    action: slot<{ value: CanvasAction }>({
      props: { value: "string" },
      attrs: (state, { key, api }) => {
        const label = api.labels()[key as CanvasAction];
        // A disabled button drops focus, and undo is pressed until it runs out.
        return {
          type: "button",
          "aria-label": label,
          title: label,
          "aria-pressed": key === "fill" ? String(state.filled) : undefined,
          "aria-disabled": api.offAction(state, key as CanvasAction)
            ? "true"
            : undefined,
        };
      },
      press: ({ api, key, store }) => {
        if (!api.offAction(store.get(), key as CanvasAction))
          api.act(key as CanvasAction);
      },
    }),
    zoom: slot({
      attrs: () => ({ "aria-hidden": "true" }),
      bind: (el, { store }) => {
        const write = () => {
          const text = `${Math.round(store.get().viewport.zoom * 100)}%`;
          if (el.textContent !== text) el.textContent = text;
        };
        write();
        return store.subscribe(write);
      },
    }),
    instructions: slot({
      attrs: (_state, { id }) => ({ id: `${id}-instructions`, hidden: "" }),
    }),
  }),
});
