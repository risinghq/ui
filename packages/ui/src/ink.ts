// A sheet of paper to write on by hand, with a pen, a mouse or a finger. The
// theme's ink.css paints it.
//
// The markup, inside the root:
//   [data-slot="ink-tool"][data-tool]      "ink", "blue", "red" or "eraser"
//   [data-slot="ink-action"][data-action]  "undo", "redo" or "clear"
//   [data-slot="ink-scroller"]             scrolls the sheet; it holds
//     [data-slot="ink-sheet"]                as tall as the sheet, and holds
//       [data-slot="ink-canvas"]               stays in view and draws it
//
// Once a pen touches the sheet, fingers move the paper instead of drawing, and
// a touch while the pen is near is a resting palm and does nothing.

import {
  boundsOf,
  inkHistory,
  SHEET_WIDTH,
  touches,
  widthAt,
  type InkColor,
  type InkPoint,
  type InkStroke,
} from "./ink-strokes.ts";
import { palette } from "./paint.ts";

export type { InkColor, InkPoint, InkStroke } from "./ink-strokes.ts";
export * from "./ink-parts.ts";

export type InkTool = InkColor | "eraser";

export type InkOptions = {
  /** What the sheet shows first. */
  strokes?: InkStroke[];
  /** Runs after each stroke, erasure, undo, redo and clear. */
  onChange?: (strokes: InkStroke[]) => void;
};

const COLORS: Record<InkColor, string> = {
  ink: "var(--ink-color, var(--fg))",
  blue: "var(--ink-blue, light-dark(#1d4ed8, #7db0ff))",
  red: "var(--ink-red, light-dark(#c8261b, #ff8a7d))",
};

const ERASER_RADIUS = 10;
/** How long after the pen leaves a touch still counts as the palm. */
const PALM_MS = 600;
/** PointerEvent.buttons for a pen turned over, or its side button. */
const ERASER_BUTTONS = 32 | 2;
const SMALLEST_STEP = 0.6;

const isEraserEnd = (event: PointerEvent) =>
  event.pointerType === "pen" && (event.buttons & ERASER_BUTTONS) !== 0;

const middle = (a: InkPoint, b: InkPoint): InkPoint => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
  (a[2] + b[2]) / 2,
];

export function ink(root: HTMLElement, options: InkOptions = {}) {
  const find = <T extends HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-slot="ink-${name}"]`)!;
  const scroller = find("scroller");
  const sheet = find("sheet");
  const canvas = find<HTMLCanvasElement>("canvas");
  const context = canvas.getContext("2d")!;

  const history = inkHistory(options.strokes ?? []);
  const colors = palette(root, () => requestPaint());
  const listeners = new AbortController();
  const { signal } = listeners;

  let tool: InkTool = "ink";
  let scale = 1;
  let frame = 0;
  let hasPen = false;
  let penSeenAt = -Infinity;
  let gesture: {
    id: number;
    type: string;
    stop: (keep: boolean) => void;
  } | null = null;
  let draft: InkStroke | null = null;
  /** What an eraser drag has left so far. */
  let remaining: InkStroke[] | null = null;

  function drawCurve(
    color: InkColor,
    from: InkPoint,
    corner: InkPoint,
    to: InkPoint,
  ) {
    context.strokeStyle = colors.css(COLORS[color]);
    context.lineWidth = widthAt(to[2]);
    context.beginPath();
    context.moveTo(from[0], from[1]);
    context.quadraticCurveTo(corner[0], corner[1], to[0], to[1]);
    context.stroke();
  }

  /** Bends the line around the sample before `i`, and stops halfway to `i`. */
  function drawSegment({ color, points }: InkStroke, i: number) {
    const corner = points[Math.max(0, i - 1)]!;
    const before = points[Math.max(0, i - 2)]!;
    const from = middle(before, corner);
    drawCurve(color, from, corner, middle(corner, points[i]!));
  }

  /** Draws the half step that `drawSegment` leaves before the last sample. */
  function drawEnd({ color, points }: InkStroke) {
    const last = points.at(-1)!;
    const from = middle(points.at(-2) ?? last, last);
    drawCurve(color, from, last, last);
  }

  function toSheet() {
    const ratio = (canvas.width / canvas.clientWidth || 1) * scale;
    context.setTransform(
      ratio,
      0,
      0,
      ratio,
      0,
      (-scroller.scrollTop / scale) * ratio,
    );
    context.lineCap = "round";
  }

  function paint() {
    frame = 0;
    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    toSheet();

    const top = scroller.scrollTop / scale;
    const bottom = top + scroller.clientHeight / scale;
    const shown = remaining ?? history.strokes();
    for (const stroke of draft ? [...shown, draft] : shown) {
      const bounds = boundsOf(stroke);
      if (bounds.bottom < top || bounds.top > bottom) continue;
      stroke.points.forEach((_, i) => drawSegment(stroke, i));
      drawEnd(stroke);
    }
  }

  function requestPaint() {
    frame ||= requestAnimationFrame(paint);
  }

  /** Leaves one empty view below the lowest stroke, so the paper never ends. */
  function fitSheet() {
    const lowest = history
      .strokes()
      .reduce((low, stroke) => Math.max(low, boundsOf(stroke).bottom), 0);
    sheet.style.height = `${lowest * scale + scroller.clientHeight}px`;
  }

  function measure() {
    const { clientWidth, clientHeight } = scroller;
    if (!clientWidth) return;
    const topUnit = scroller.scrollTop / scale;
    const ratio = window.devicePixelRatio || 1;

    scale = clientWidth / SHEET_WIDTH;
    root.style.setProperty("--ink-scale", String(scale));
    canvas.style.height = `${clientHeight}px`;
    canvas.width = Math.round(clientWidth * ratio);
    canvas.height = Math.round(clientHeight * ratio);

    fitSheet();
    scroller.scrollTop = topUnit * scale;
    paint();
  }

  function showState() {
    for (const button of root.querySelectorAll<HTMLElement>("[data-tool]"))
      button.setAttribute("aria-pressed", String(button.dataset.tool === tool));

    const isPossible: Record<string, boolean> = {
      undo: history.canUndo(),
      redo: history.canRedo(),
      clear: history.strokes().length > 0,
    };
    // aria-disabled keeps the focus on a button whose last step was just taken.
    for (const button of root.querySelectorAll<HTMLElement>("[data-action]"))
      button.setAttribute(
        "aria-disabled",
        String(!isPossible[button.dataset.action!]),
      );
  }

  function changed() {
    fitSheet();
    showState();
    requestPaint();
    options.onChange?.(history.strokes());
  }

  function run(action: string) {
    if (action === "undo" && history.undo()) changed();
    else if (action === "redo" && history.redo()) changed();
    else if (action === "clear" && history.strokes().length > 0) {
      history.commit([]);
      scroller.scrollTop = 0;
      changed();
    }
  }

  function pointOf(event: PointerEvent): InkPoint {
    const box = canvas.getBoundingClientRect();
    const round = (value: number) => Math.round(value * 10) / 10;
    return [
      round((event.clientX - box.left) / scale),
      round((event.clientY - box.top + scroller.scrollTop) / scale),
      Math.round((event.pressure || 0.5) * 100) / 100,
    ];
  }

  function write(event: PointerEvent, color: InkColor) {
    const stroke: InkStroke = { color, points: [pointOf(event)] };
    draft = stroke;
    toSheet();
    drawSegment(stroke, 0);

    return {
      move(moved: PointerEvent) {
        // The browser merges the samples of a frame into one event.
        const samples = moved.getCoalescedEvents?.() ?? [];
        toSheet();
        for (const sample of samples.length ? samples : [moved]) {
          const point = pointOf(sample);
          const last = stroke.points.at(-1)!;
          if (
            Math.hypot(point[0] - last[0], point[1] - last[1]) < SMALLEST_STEP
          )
            continue;
          stroke.points.push(point);
          drawSegment(stroke, stroke.points.length - 1);
        }
      },
      stop(keep: boolean) {
        draft = null;
        if (!keep) return requestPaint();
        history.commit([...history.strokes(), stroke]);
        changed();
      },
    };
  }

  function erase(event: PointerEvent) {
    let kept = history.strokes();
    const rub = (at: PointerEvent) => {
      const [x, y] = pointOf(at);
      kept = kept.filter((stroke) => !touches(stroke, [x, y], ERASER_RADIUS));
      remaining = kept;
      requestPaint();
    };
    rub(event);

    return {
      move: rub,
      stop(keep: boolean) {
        remaining = null;
        if (!keep || kept.length === history.strokes().length)
          return requestPaint();
        history.commit(kept);
        changed();
      },
    };
  }

  function pan(event: PointerEvent) {
    let lastY = event.clientY;
    return {
      move(moved: PointerEvent) {
        scroller.scrollTop -= moved.clientY - lastY;
        lastY = moved.clientY;
      },
      stop() {},
    };
  }

  function actionFor(event: PointerEvent) {
    if (event.pointerType === "touch" && hasPen) return pan(event);
    if (tool === "eraser" || isEraserEnd(event)) return erase(event);
    return write(event, tool);
  }

  function follow(event: PointerEvent, action: ReturnType<typeof actionFor>) {
    const ended = new AbortController();
    const stop = (keep: boolean) => {
      ended.abort();
      gesture = null;
      action.stop(keep);
    };
    const own =
      (handle: (sent: PointerEvent) => void) => (sent: PointerEvent) => {
        if (sent.pointerId === event.pointerId) handle(sent);
      };
    const until = { signal: AbortSignal.any([ended.signal, signal]) };

    gesture = { id: event.pointerId, type: event.pointerType, stop };
    canvas.setPointerCapture(event.pointerId);
    canvas.addEventListener("pointermove", own(action.move), until);
    canvas.addEventListener(
      "pointerup",
      own(() => stop(true)),
      until,
    );
    canvas.addEventListener(
      "pointercancel",
      own(() => stop(false)),
      until,
    );
  }

  function press(event: PointerEvent) {
    const isPen = event.pointerType === "pen";
    if (event.button !== 0 && !isPen) return;
    event.preventDefault();
    // The undo keys need the focus. A frame would only mark a sheet that is
    // already under the hand.
    canvas.focus({ preventScroll: true, focusVisible: false });

    const isPalm =
      event.pointerType === "touch" && event.timeStamp - penSeenAt < PALM_MS;
    if (isPalm) return;

    if (gesture) {
      if (gesture.type !== "touch") return;
      // The first touch was the palm of a hand with a pen, or half of a
      // two-finger scroll.
      gesture.stop(false);
      if (!isPen) return follow(event, pan(event));
    }
    if (isPen) hasPen = true;
    follow(event, actionFor(event));
  }

  function notePen(event: PointerEvent) {
    if (event.pointerType === "pen") penSeenAt = event.timeStamp;
  }

  function keydown(event: KeyboardEvent) {
    if (!(event.ctrlKey || event.metaKey)) return;
    const key = event.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    event.preventDefault();
    run(key === "y" || event.shiftKey ? "redo" : "undo");
  }

  function click(event: MouseEvent) {
    const button = (event.target as Element).closest<HTMLElement>("button");
    if (button?.dataset.tool) {
      tool = button.dataset.tool as InkTool;
      showState();
    } else if (button?.dataset.action) run(button.dataset.action);
  }

  const resize = new ResizeObserver(measure);
  resize.observe(scroller);
  for (const type of ["pointerdown", "pointermove", "pointerup"] as const)
    canvas.addEventListener(type, notePen, { signal });
  canvas.addEventListener("pointerdown", press, { signal });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault(), {
    signal,
  });
  scroller.addEventListener("scroll", requestPaint, { signal });
  root.addEventListener("keydown", keydown, { signal });
  root.addEventListener("click", click, { signal });
  measure();
  showState();

  return () => {
    gesture?.stop(true);
    listeners.abort();
    resize.disconnect();
    colors.destroy();
    cancelAnimationFrame(frame);
  };
}
