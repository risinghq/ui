import {
  announce,
  type ConnectDraft,
  createChange,
  createConnect,
  createLasso,
  createMove,
  createRovingFocus,
  createSelection,
  createUndoStack,
  createViewport,
  css,
  definePrimitive,
  type LassoDraft,
  live,
  type MoveDraft,
  type MovePoint,
  selects,
  spatialMove,
  type Viewport,
} from "@ui-sdk/core";

import {
  arrange,
  boundsOf,
  curve,
  edgeBetween,
  type FlowDirection,
  type FlowEdge,
  type FlowGraph,
  type FlowNode,
  freeId,
  freeSpot,
  isUnplaced,
  NODE_SIZE,
  place,
  type Placed,
  type PlacedGraph,
  type Point,
  portKey,
  portOffset,
  portPoint,
  portsOf,
  reaches,
  readPort,
  type Size,
} from "./graph.ts";
import { type FlowLabels, LABELS } from "./labels.ts";

export type FlowChange = { reason: string; event?: Event };

export type FlowOptions<Data = any> = {
  value?: FlowGraph<Data>;
  defaultValue?: FlowGraph<Data>;
  onValueChange?: (value: FlowGraph<Data>, change: FlowChange) => void;
  /** The ids of the selected nodes. */
  selected?: string[];
  defaultSelected?: string[];
  onSelectedChange?: (selected: string[], change: FlowChange) => void;
  /** Names the canvas for a screen reader. */
  label: string;
  /** Keeps pan, zoom and selection, and stops every edit. */
  readonly?: boolean;
  /** Lets a connection close a loop. */
  loops?: boolean;
  /** Refuses a connection the graph would otherwise take. */
  canConnect?: (edge: FlowEdge, graph: FlowGraph<Data>) => boolean;
  labels?: Partial<FlowLabels>;
};

export type FlowTool = "undo" | "redo" | "zoomOut" | "zoomIn" | "fit" | "tidy";

type FlowState = {
  value: FlowGraph;
  sizes: Record<string, Size>;
  /** Fits the canvas, for a value that has neither coordinates nor a direction. */
  direction: FlowDirection;
  selected: string[];
  focused: string | null;
  hovered: string | null;
  moving: MoveDraft | null;
  lasso: LassoDraft | null;
  viewport: Viewport;
  connecting: ConnectDraft | null;
  ready: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

const PADDING = 32;
/** A canvas narrower than two nodes and their connection stacks an empty flow. */
const TWO_STEPS = 540;
/** The first view shows the start of a long flow rather than an unreadable whole. */
const FIRST_ZOOM = 0.7;
/** A graph that fits above this zoom opens whole. */
const SMALLEST_FIRST_ZOOM = 0.6;
const EMPTY: FlowGraph = { nodes: [], edges: [] };
const CONTROLS = "a,button,input,select,textarea,[contenteditable]";

const placedBy = new WeakMap<
  FlowGraph,
  {
    sizes: FlowState["sizes"];
    direction: FlowDirection;
    graph: PlacedGraph;
  }
>();

/** The graph with every node placed. Nodes the value gives no coordinates
 *  follow the measured sizes until the first edit writes them down. */
export function placedGraph({
  value,
  sizes,
  direction,
}: Pick<FlowState, "value" | "sizes" | "direction">): PlacedGraph {
  const known = placedBy.get(value);
  if (
    known &&
    (known.graph === value ||
      (known.sizes === sizes && known.direction === direction))
  )
    return known.graph;
  const directed =
    direction === "down" && !value.direction && isUnplaced(value)
      ? { ...value, direction }
      : value;
  const graph = place(directed, (id) => sizes[id] ?? NODE_SIZE);
  placedBy.set(value, { sizes, direction, graph });
  return graph;
}

const nodeAt = (state: FlowState, id: string) =>
  placedGraph(state).nodes.find((node) => node.id === id);
const sizeAt = (state: FlowState, id: string) => state.sizes[id] ?? NODE_SIZE;

function endPoint(
  state: FlowState,
  node: Placed,
  side: "in" | "out",
  port?: string,
): Point {
  const drag = state.moving?.keys.includes(node.id) ? state.moving : null;
  const { direction } = placedGraph(state);
  const at = portPoint(node, side, port, sizeAt(state, node.id), direction);
  return { x: at.x + (drag?.dx ?? 0), y: at.y + (drag?.dy ?? 0) };
}

function edgeCurve(state: FlowState, id: string) {
  const edge = state.value.edges.find((entry) => entry.id === id);
  const from = edge && nodeAt(state, edge.from);
  const to = edge && nodeAt(state, edge.to);
  if (!from || !to) return null;
  return curve(
    endPoint(state, from, "out", edge.fromPort),
    endPoint(state, to, "in", edge.toPort),
    placedGraph(state).direction,
  );
}

export const flow = /* @__PURE__ */ definePrimitive({
  name: "flow",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    selected: "list",
    defaultSelected: "list",
    onSelectedChange: "callback",
    label: "string",
    readonly: "boolean",
    loops: "boolean",
    canConnect: "callback",
    labels: "value",
  },
  state: (options: FlowOptions): FlowState => ({
    value: options.value ?? options.defaultValue ?? EMPTY,
    sizes: {},
    direction: "right",
    selected: options.selected ?? options.defaultSelected ?? [],
    focused: null,
    hovered: null,
    moving: null,
    lasso: null,
    viewport: { x: 0, y: 0, zoom: 1 },
    connecting: null,
    ready: false,
    canUndo: false,
    canRedo: false,
  }),
  sync: (options) => ({
    ...(options.value === undefined ? {} : { value: options.value }),
    ...(options.selected === undefined ? {} : { selected: options.selected }),
  }),
  controlled: ["value", "selected"],
  live: ["sizes", "hovered", "moving", "lasso", "viewport", "connecting"],
  api: (context) => {
    const { store, options } = context;
    const change = createChange(context);
    const labels = (): FlowLabels => ({ ...LABELS, ...options().labels });
    const graph = () => placedGraph(store.get());
    const node = (id: string) => nodeAt(store.get(), id);
    const sizeOf = (id: string) => sizeAt(store.get(), id);
    const name = (id: string) => node(id)?.label ?? id;
    let surface: HTMLElement | null = null;

    // The stack holds values as the page gave them, so undoing the first edit
    // also gives the layout back its nodes.
    const history = createUndoStack<FlowGraph>(store.get().value, {
      limit: 100,
    });
    let recorded = store.get().value;
    const record = (value: FlowGraph, group?: string) => {
      history.record(value, { group });
      recorded = value;
    };
    const showHistory = () =>
      store.set({ canUndo: history.canUndo(), canRedo: history.canRedo() });
    // The page may have changed the value since the last edit here, such as
    // from a form beside the canvas. That edit can be undone too.
    const isAhead = () => {
      const { value } = store.get();
      return (
        value !== recorded && JSON.stringify(value) !== JSON.stringify(recorded)
      );
    };
    const settle = () => {
      const { value } = store.get();
      if (isAhead()) {
        history.seal();
        record(value);
        showHistory();
      }
      recorded = value;
    };

    const commit = (
      value: FlowGraph,
      details: FlowChange,
      group?: string,
    ): boolean => {
      if (options().readonly) return false;
      settle();
      if (!change("value", value, details)) return false;
      record(value, group);
      showHistory();
      const kept = store
        .get()
        .selected.filter((id) => value.nodes.some((n) => n.id === id));
      if (kept.length < store.get().selected.length)
        change("selected", kept, details);
      return true;
    };
    const travel = (step: "undo" | "redo", event?: Event): boolean => {
      if (options().readonly) return false;
      settle();
      const value = history[step]();
      if (!value) return false;
      const taken = change("value", value, { reason: step, event });
      if (taken) recorded = value;
      else history[step === "undo" ? "redo" : "undo"]();
      showHistory();
      return taken;
    };

    const viewport = createViewport<FlowState>(context, {
      key: "viewport",
      surface: () => surface,
      minZoom: () => 0.2,
      maxZoom: () => 2,
      message: (zoom) => labels().zoomed(Math.round(zoom * 100)),
    });
    const roving = createRovingFocus<FlowState, { value: string }>(context, {
      slot: "node",
      key: "focused",
      move: spatialMove(),
    });
    const selection = createSelection(context, {
      key: "selected",
      set: (value, details) => change("selected", value, details),
      order: () => roving.items().map((item) => item.key),
      multiple: () => true,
    });

    let positions:
      | { graph: PlacedGraph; at: Record<string, MovePoint> }
      | undefined;
    const withPositions = {
      ...store,
      get: () => {
        const state = store.get();
        const placed = placedGraph(state);
        if (positions?.graph !== placed) {
          positions = {
            graph: placed,
            at: Object.fromEntries(
              placed.nodes.map(({ id, x, y }) => [id, { x, y }]),
            ),
          };
        }
        return { ...state, positions: positions.at };
      },
    };
    const move = createMove<
      FlowState & { positions: Record<string, MovePoint> }
    >({ ...context, store: withPositions } as never, {
      key: "positions",
      draft: "moving",
      set: (at, details) =>
        commit(
          {
            ...graph(),
            nodes: graph().nodes.map((entry) => {
              const to = at[entry.id] ?? entry;
              return { ...entry, x: Math.round(to.x), y: Math.round(to.y) };
            }),
          },
          details,
          details.reason === "move-key" ? "move-key" : undefined,
        ),
      group: (key) =>
        store.get().selected.includes(key) ? store.get().selected : [key],
      step: () => 8,
      largeStep: () => 40,
      scale: () => viewport.get().zoom,
      disabled: () => options().readonly === true,
      label: name,
      message: ({ keys }) => labels().moved(keys.map(name)),
    });
    const lasso = createLasso<FlowState>(context, {
      slot: "node",
      draft: "lasso",
      selected: () => store.get().selected,
      set: (keys, details) => change("selected", keys, details),
      message: (count) => labels().selected(count),
    });

    const edgeFor = (a: string, b: string) =>
      edgeBetween(store.get().value.edges, a, b);
    const isMade = (edge: FlowEdge) => store.get().value.edges.includes(edge);
    const allows = (edge: FlowEdge) =>
      (options().loops === true ||
        !reaches(store.get().value.edges, edge.to, edge.from)) &&
      (options().canConnect?.(edge, graph()) ?? true);
    const withEdges = (edges: FlowEdge[]): FlowGraph => ({
      ...graph(),
      edges,
    });
    const disconnect = (id: string, details: FlowChange) =>
      commit(
        withEdges(store.get().value.edges.filter((edge) => edge.id !== id)),
        details,
      );
    const connect = createConnect<FlowState>(context, {
      slot: "port",
      draft: "connecting",
      canConnect: (a, b) => {
        const edge = edgeFor(a, b);
        return edge !== null && (isMade(edge) || allows(edge));
      },
      connect: (a, b, details) => {
        const edge = edgeFor(a, b);
        if (!edge) return false;
        if (!isMade(edge))
          return commit(withEdges([...store.get().value.edges, edge]), details);
        return details.reason === "connect-key" && disconnect(edge.id, details);
      },
      point: viewport.toCanvas,
      label: (key) => {
        const { side, node: id, port } = readPort(key);
        const at = node(id);
        const label =
          at && portsOf(at, side).find((entry) => entry.id === port)?.label;
        return labels().port(side, name(id), label);
      },
      message: (message, label) => labels().connecting(message, label),
    });
    /** Starts from the node's next output, or from an input when it has none. */
    const startFrom = (id: string): boolean => {
      const at = node(id);
      if (!at || options().readonly) return false;
      const side = portsOf(at, "out").length > 0 ? "out" : "in";
      const keys = portsOf(at, side).map((port) => portKey(side, id, port.id));
      if (keys.length === 0) return false;
      const current = keys.indexOf(store.get().connecting?.from ?? "");
      if (connect.active()) connect.cancel();
      return connect.start(keys[(current + 1) % keys.length]!);
    };

    /** A press belongs to the innermost part that takes it. React hands parts
        the native event, so stopping it does not keep it from the parts around. */
    const taken = new WeakSet<Event>();
    const take = (event: Event): boolean => {
      if (taken.has(event)) return false;
      taken.add(event);
      return true;
    };

    const fit = (): boolean => {
      const bounds = boundsOf(graph().nodes, sizeOf);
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
    /** The zoom at which the canvas holds the whole graph. */
    const wholeZoom = (canvas: HTMLElement, placed: PlacedGraph): number => {
      const bounds = boundsOf(placed.nodes, sizeOf);
      if (!bounds) return 1;
      return Math.min(
        (canvas.clientWidth - PADDING * 2) / bounds.width,
        (canvas.clientHeight - PADDING * 2) / bounds.height,
      );
    };
    const directionFor = (canvas: HTMLElement): FlowDirection => {
      const { value } = store.get();
      if (value.nodes.length === 0)
        return canvas.clientWidth < TWO_STEPS ? "down" : "right";
      const [right, down] = (["right", "down"] as const).map((direction) =>
        wholeZoom(canvas, arrange({ ...value, direction }, sizeOf)),
      ) as [number, number];
      return right < SMALLEST_FIRST_ZOOM && down > right ? "down" : "right";
    };
    /** Opens on the first node when the whole graph would be too small to read. */
    const openAtStart = (canvas: HTMLElement) => {
      const { nodes, direction } = graph();
      const axis = direction === "down" ? "y" : "x";
      const start = nodes.reduce((a, b) => (b[axis] < a[axis] ? b : a));
      const size = sizeOf(start.id);
      const zoom = FIRST_ZOOM;
      viewport.setViewport({
        x:
          axis === "x"
            ? PADDING - start.x * zoom
            : canvas.clientWidth / 2 - (start.x + size.width / 2) * zoom,
        y:
          axis === "y"
            ? PADDING - start.y * zoom
            : canvas.clientHeight / 2 - (start.y + size.height / 2) * zoom,
        zoom,
      });
    };

    const show = () => {
      if (store.get().ready || !surface?.clientWidth) return;
      const { value, sizes } = store.get();
      if (!value.nodes.every((entry) => sizes[entry.id])) return;
      if (!value.direction && isUnplaced(value))
        store.set({ direction: directionFor(surface) });
      if (wholeZoom(surface, graph()) < SMALLEST_FIRST_ZOOM)
        openAtStart(surface);
      else fit();
      store.set({ ready: true });
    };
    const measured = new Map<Element, string>();
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver((entries) => {
            const { sizes } = store.get();
            const next = { ...sizes };
            let changed = false;
            for (const { target } of entries) {
              const id = measured.get(target);
              const { offsetWidth: width, offsetHeight: height } =
                target as HTMLElement;
              if (id === undefined || width === 0) continue;
              if (sizes[id]?.width === width && sizes[id].height === height)
                continue;
              next[id] = { width, height };
              changed = true;
            }
            if (changed) store.set({ sizes: next });
            show();
          });
    context.onDestroy(() => observer?.disconnect());
    const measure = (el: HTMLElement, id: string) => {
      measured.set(el, id);
      observer?.observe(el);
      return () => {
        measured.delete(el);
        observer?.unobserve(el);
      };
    };

    const focusNode = (id: string | undefined) =>
      requestAnimationFrame(() => (id ? roving.focus(id) : surface?.focus()));
    const remove = (ids: string[], details: FlowChange): boolean => {
      const { nodes, edges } = graph();
      const gone = new Set(ids);
      const names = ids.map(name);
      const next =
        edges.find((edge) => gone.has(edge.to) && !gone.has(edge.from))?.from ??
        edges.find((edge) => gone.has(edge.from) && !gone.has(edge.to))?.to ??
        nodes.find((entry) => !gone.has(entry.id))?.id;
      const done = commit(
        {
          ...graph(),
          nodes: nodes.filter((entry) => !gone.has(entry.id)),
          edges: edges.filter(
            (edge) => !gone.has(edge.from) && !gone.has(edge.to),
          ),
        },
        details,
      );
      if (done) {
        announce(labels().removed(names));
        focusNode(next);
      }
      return done;
    };

    const isActive = () =>
      surface?.contains(surface.ownerDocument.activeElement) ?? false;

    return {
      labels,
      take,
      focusCanvas: () => focusNode(undefined),
      label: () => options().label,
      readonly: () => options().readonly === true,
      move,
      lasso,
      viewport,
      connect,
      roving,
      measure,
      canUndo: () => store.get().canUndo || isAhead(),
      canRedo: () => store.get().canRedo && !isAhead(),
      undo: (event?: Event) => travel("undo", event),
      redo: (event?: Event) => travel("redo", event),
      tidy: (event?: Event) => {
        const done = commit(arrange(graph(), sizeOf), {
          reason: "tidy",
          event,
        });
        fit();
        return done;
      },
      fit: () => fit(),
      disconnect,
      /** Adds a node in the middle of the view, clear of the others. */
      add(input: Partial<FlowNode>, event?: Event): boolean {
        const { nodes } = graph();
        const id =
          input.id ??
          freeId(
            nodes.map((entry) => entry.id),
            "node",
          );
        const view = viewport.visible();
        const spot = freeSpot(
          nodes,
          {
            x: Math.round((view.left + view.right - NODE_SIZE.width) / 2),
            y: Math.round((view.top + view.bottom - NODE_SIZE.height) / 2),
            ...NODE_SIZE,
          },
          sizeOf,
        );
        const added = { label: id, ...spot, ...input, id };
        if (
          !commit(
            { ...graph(), nodes: [...nodes, added] },
            { reason: "add", event },
          )
        )
          return false;
        change("selected", [id], { reason: "add", event });
        focusNode(id);
        return true;
      },
      bindSurface(el: HTMLElement) {
        surface = el;
        observer?.observe(el);
        // The page keeps its scroll until the reader is working in the flow.
        const wheel = (event: WheelEvent) => {
          if (event.ctrlKey || event.metaKey || isActive())
            viewport.wheel(event);
        };
        el.addEventListener("wheel", wheel, { passive: false });
        return () => {
          el.removeEventListener("wheel", wheel);
          observer?.unobserve(el);
          surface = null;
        };
      },
      shortcut(event: KeyboardEvent) {
        if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
        if (
          (event.target as HTMLElement).closest(
            "input,textarea,[contenteditable]",
          )
        )
          return;
        const key = event.key.toLowerCase();
        if (key !== "z" && key !== "y") return;
        event.preventDefault();
        if (key === "y" || event.shiftKey) travel("redo", event);
        else travel("undo", event);
      },
      nodeKeydown(event: KeyboardEvent, el: HTMLElement, id: string) {
        if (event.target !== el) return;
        const letter =
          event.ctrlKey || event.metaKey || event.altKey ? "" : event.key;
        if (letter.toLowerCase() === "c") {
          event.preventDefault();
          startFrom(id);
          return;
        }
        if (connect.keydown(event) || move.keydown(event, id)) return;
        const at = el.getBoundingClientRect();
        const centre = { x: at.left + at.width / 2, y: at.top + at.height / 2 };
        if (viewport.keydown(event, centre)) return;
        const { selected } = store.get();
        if (letter === "1") fit();
        else if (letter === "Delete" || letter === "Backspace") {
          event.preventDefault();
          remove(selected.includes(id) ? selected : [id], {
            reason: "delete-key",
            event,
          });
        } else if (letter === " ") {
          event.preventDefault();
          selection.toggle(id, { reason: "item-press", event });
        } else if (letter === "Escape" && selected.length > 0) {
          change("selected", [], { reason: "escape-key", event });
        } else roving.keydown(event, el);
      },
      nodePointerdown(event: PointerEvent, el: HTMLElement, id: string) {
        if (event.button !== 0) return;
        if (!take(event)) return;
        const control = (event.target as HTMLElement).closest(CONTROLS);
        if (control && el.contains(control)) return;
        if (event.shiftKey || event.metaKey || event.ctrlKey) {
          selection.toggle(id, { reason: "item-press", event });
        } else if (!store.get().selected.includes(id)) {
          selection.choose(id, { reason: "item-press", event });
        }
        if (options().readonly) viewport.pointerdown(event);
        else move.pointerdown(event, id, el);
      },
      surfacePointerdown(event: PointerEvent, el: HTMLElement) {
        if (!take(event)) return;
        const target = event.target as Element;
        const edge =
          target.closest("[data-flow-edge]")?.getAttribute("data-flow-edge") ??
          null;
        if (event.pointerType !== "mouse") store.set({ hovered: edge });
        if (event.shiftKey) return lasso.pointerdown(event, el);
        if (store.get().selected.length > 0) {
          change("selected", [], { reason: "item-press", event });
        }
        el.focus({ preventScroll: true });
        viewport.pointerdown(event);
      },
    };
  },
  slots: (slot) => ({
    root: slot<object, { readonly: boolean }>({
      state: (_state, { api }) => ({ readonly: api.readonly() }),
      attrs: (_state, { api }) => ({
        "data-readonly": api.readonly() ? "" : undefined,
      }),
      live: live<FlowState, any, object>((state) => ({
        "data-connecting": state.connecting ? "" : undefined,
      })),
      on: { keydown: (event, { api }) => api.shortcut(event) },
    }),
    canvas: slot<
      object,
      {
        graph: FlowGraph;
        readonly: boolean;
        instructions: string;
      }
    >({
      state: (state, { api }) => ({
        graph: state.value,
        readonly: api.readonly(),
        instructions: api.labels().instructions,
      }),
      attrs: (state) => ({
        tabindex: "-1",
        "data-ready": state.ready ? "" : undefined,
        style: css({
          position: "relative",
          overflow: "hidden",
          "user-select": "none",
        }),
      }),
      live: live<FlowState, any, object>(({ viewport: { x, y, zoom } }) => ({
        style: css({
          "--flow-x": `${x}px`,
          "--flow-y": `${y}px`,
          "--flow-zoom": zoom,
        }),
      })),
      on: {
        pointerdown: (event, { el, api }) =>
          el && api.surfacePointerdown(event, el),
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
      live: live<FlowState, any, object>((state, { api }) => ({
        style: api.viewport.style(state),
      })),
    }),
    nodes: slot({
      attrs: (_state, { id, api }) => ({
        role: "listbox",
        "aria-label": api.label(),
        "aria-multiselectable": "true",
        "aria-roledescription": api.labels().canvas,
        "aria-describedby": `${id}-instructions`,
        style: css({ position: "absolute", left: 0, top: 0 }),
      }),
    }),
    edges: slot({
      attrs: () => ({
        "aria-hidden": "true",
        width: "1",
        height: "1",
        style: css({
          position: "absolute",
          overflow: "visible",
          "pointer-events": "none",
        }),
      }),
    }),
    edge: slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({ fill: "none" }),
      live: live<FlowState, any, { value: string }>((state, { key }) => ({
        d: edgeCurve(state, key)?.d ?? "",
        "data-hovered": state.hovered === key ? "" : undefined,
      })),
    }),
    "edge-hit": slot<{ value: string }>({
      props: { value: "string" },
      attrs: (_state, { key }) => ({
        fill: "none",
        stroke: "transparent",
        "stroke-width": "18",
        "data-flow-edge": key,
        style: css({ "pointer-events": "stroke" }),
      }),
      live: live<FlowState, any, { value: string }>((state, { key }) => ({
        d: edgeCurve(state, key)?.d ?? "",
      })),
      on: {
        pointerenter: (event, { store, key }) =>
          event.pointerType === "mouse" && store.set({ hovered: key }),
        pointerleave: (event, { store }) =>
          event.pointerType === "mouse" && store.set({ hovered: null }),
      },
    }),
    node: slot<{ value: string }, { selected: boolean }>({
      props: { value: "string" },
      selects: selects({ focused: ({ key }) => [key, null] }),
      state: (state, { key }) => ({ selected: state.selected.includes(key) }),
      attrs: (state, part) => {
        const { key, api } = part;
        const names = new Map(
          state.value.nodes.map((node) => [node.id, node.label]),
        );
        const { edges } = state.value;
        return {
          role: "option",
          "aria-roledescription": api.labels().node,
          "aria-selected": String(state.selected.includes(key)),
          "aria-description": api.labels().links(
            edges
              .filter((edge) => edge.to === key)
              .map((edge) => names.get(edge.from) ?? edge.from),
            edges
              .filter((edge) => edge.from === key)
              .map((edge) => names.get(edge.to) ?? edge.to),
          ),
          tabindex: api.roving.tabIndex(state, part),
          "data-selected": state.selected.includes(key) ? "" : undefined,
          style: css({ position: "absolute" }),
        };
      },
      live: live<FlowState, any, { value: string }>((state, { key, api }) => {
        const at = nodeAt(state, key);
        return {
          "data-dragging": api.move.dragging(state, key) ? "" : undefined,
          "data-lassoed": api.lasso.touches(state, key) ? "" : undefined,
          style: [
            css({ left: `${at?.x ?? 0}px`, top: `${at?.y ?? 0}px` }),
            api.move.style(state, key),
          ]
            .filter(Boolean)
            .join(";"),
        };
      }),
      on: {
        keydown: (event, { el, api, key }) =>
          el && api.nodeKeydown(event, el, key),
        pointerdown: (event, { el, api, key }) =>
          el && api.nodePointerdown(event, el, key),
        focus: (_event, { api, store, key }) => {
          const at = nodeAt(store.get(), key);
          if (!at || store.get().moving) return;
          const size = sizeAt(store.get(), key);
          api.viewport.reveal({
            left: at.x,
            top: at.y,
            right: at.x + size.width,
            bottom: at.y + size.height,
          });
        },
      },
      bind: (el, part) => {
        const release = part.api.roving.bind(el, part);
        const forget = part.api.measure(el, part.key);
        return () => {
          release();
          forget();
        };
      },
    }),
    port: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { key }) => {
        const { side, node: id, port } = readPort(key);
        const node = state.value.nodes.find((entry) => entry.id === id);
        const { direction = "right" } = placedGraph(state);
        const along = `${node ? portOffset(node, side, port) * 100 : 50}%`;
        const end = side === "in" ? "0" : "100%";
        return {
          "aria-hidden": "true",
          "data-side": side,
          "data-direction": direction,
          style: css({
            position: "absolute",
            left: direction === "down" ? along : end,
            top: direction === "down" ? end : along,
          }),
        };
      },
      live: live<FlowState, any, { value: string }>((state, { api, key }) => ({
        "data-connect": api.connect.role(state, key),
      })),
      on: {
        pointerdown: (event, { el, api, key }) => {
          if (!el || api.readonly() || event.button !== 0) return;
          if (api.take(event)) api.connect.pointerdown(event, key, el);
        },
      },
    }),
    unlink: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { key, api }) => {
        const edge = state.value.edges.find((entry) => entry.id === key);
        const name = (id: string) =>
          state.value.nodes.find((entry) => entry.id === id)?.label ?? id;
        const near =
          edge &&
          (state.selected.includes(edge.from) ||
            state.selected.includes(edge.to));
        return {
          type: "button",
          tabindex: "-1",
          "aria-label":
            edge && api.labels().disconnect(name(edge.from), name(edge.to)),
          "data-near": near ? "" : undefined,
          style: css({ position: "absolute", translate: "-50% -50%" }),
        };
      },
      live: live<FlowState, any, { value: string }>((state, { key }) => {
        const at = edgeCurve(state, key)?.mid;
        return {
          "data-hovered": state.hovered === key ? "" : undefined,
          style: at ? css({ left: `${at.x}px`, top: `${at.y}px` }) : undefined,
        };
      }),
      on: {
        pointerdown: (event, { api }) => api.take(event),
        pointerenter: (event, { store, key }) =>
          event.pointerType === "mouse" && store.set({ hovered: key }),
        pointerleave: (event, { store }) =>
          event.pointerType === "mouse" && store.set({ hovered: null }),
      },
      press: ({ api, key, store }) => {
        store.set({ hovered: null });
        api.disconnect(key, { reason: "unlink" });
        api.focusCanvas();
      },
    }),
    wire: slot({
      attrs: () => ({ fill: "none" }),
      live: live<FlowState, any, object>((state) => {
        const draft = state.connecting;
        const { side, node: id, port } = readPort(draft?.from ?? "");
        const node = draft && nodeAt(state, id);
        if (!node) return { d: "" };
        const from = endPoint(state, node, side, port);
        const to = { x: draft.x, y: draft.y };
        const [a, b] = side === "out" ? [from, to] : [to, from];
        return {
          d: curve(a, b, placedGraph(state).direction).d,
          "data-snapped": draft.to ? "" : undefined,
        };
      }),
    }),
    lasso: slot({
      attrs: () => ({ "aria-hidden": "true" }),
      live: live<FlowState, any, object>((state, { api }) => ({
        style: api.lasso.style(state),
      })),
    }),
    tools: slot<object, { readonly: boolean }>({
      state: (_state, { api }) => ({ readonly: api.readonly() }),
      attrs: () => ({ role: "group" }),
    }),
    tool: slot<{ value: FlowTool }>({
      props: { value: "string" },
      attrs: (state, { key, api }) => {
        const label = api.labels()[key as FlowTool];
        const off =
          (key === "undo" && !api.canUndo()) ||
          (key === "redo" && !api.canRedo()) ||
          (key === "tidy" && state.value.nodes.length < 2);
        // A disabled button drops focus, and undo is pressed until it runs out.
        return {
          type: "button",
          "aria-label": label,
          title: label,
          "aria-disabled": off ? "true" : undefined,
        };
      },
      press: ({ api, key }) => {
        if (key === "zoomIn") api.viewport.zoomBy(1.25);
        else if (key === "zoomOut") api.viewport.zoomBy(0.8);
        else api[key as "undo" | "redo" | "fit" | "tidy"]();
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
    add: slot<{ node?: () => Partial<FlowNode> }, { add: string }>({
      props: { node: "callback" },
      state: (_state, { api }) => ({ add: api.labels().add }),
      attrs: () => ({ type: "button" }),
      press: ({ api, props }) => api.add(props.node?.() ?? {}),
    }),
    instructions: slot({
      attrs: (_state, { id }) => ({ id: `${id}-instructions`, hidden: "" }),
    }),
  }),
});
