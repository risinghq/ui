// An endless sheet of paper to write on by hand, with a pen, a mouse or a
// finger. The theme's ink.css paints it.
//
// The markup, inside the root:
//   [data-slot="ink-tool"][data-tool]      "ink", "blue", "red", "eraser" or
//                                          "hand", which moves the paper. The
//                                          key in aria-keyshortcuts picks it
//   [data-slot="ink-action"][data-action]  "undo", "redo", "clear", "zoomOut",
//                                          "zoomIn" or "showAll", whose text is
//                                          the zoom
//   [data-slot="ink-view"]                 the part of the paper in view; holds
//     [data-slot="ink-print"]                what is printed on it, if anything
//     [data-slot="ink-canvas"]               what is written there
//
// The foot of the print stands on the sheet's origin, so a sheet that gains one
// later keeps it clear of what was written below.
//
// `scroll-padding` on the root, in lengths, says how much of each side of the
// view something floats over. A drawing opens clear of it.
//
// Once a pen touches the sheet, fingers move the paper instead of drawing, and
// a touch while the pen is near is a resting palm and does nothing.

import { inkCamera, type ClearArea } from "./ink-camera.ts";
import { centreLine, inkShapes, pathOf } from "./ink-shape.ts";
import {
  boundsAround,
  inkHistory,
  touches,
  type InkColor,
  type InkPoint,
  type InkStroke,
} from "./ink-strokes.ts";
import { palette } from "./paint.ts";

export { centreLine as inkLine, type InkSpot } from "./ink-shape.ts";
export type { InkColor, InkPoint, InkStroke } from "./ink-strokes.ts";
export * from "./ink-parts.ts";

export type InkTool = InkColor | "eraser" | "hand";

export type InkOptions = {
  /** What the sheet shows first. */
  strokes?: InkStroke[];
  /** Runs after each stroke, erasure, undo, redo and clear. */
  onChange?: (strokes: InkStroke[]) => void;
  /** Hears the keys while the focus is elsewhere on the page too. */
  pageKeys?: boolean;
};

/** Where a key already means something else: text being typed, a panel or a menu. */
const BUSY =
  'input:not([type="radio"], [type="checkbox"]), textarea, select, [contenteditable], [role="dialog"], [role="menu"], [role="listbox"]';

/** What a press does until it lifts. */
type Action = {
  move: (event: PointerEvent) => void;
  /** `keep` is false when the press turns out to be something else. */
  stop: (keep: boolean) => void;
};

type Place = [x: number, y: number];

const COLORS: Record<InkColor, string> = {
  ink: "var(--ink-color, var(--fg))",
  blue: "var(--ink-blue, light-dark(#1d4ed8, #7db0ff))",
  red: "var(--ink-red, light-dark(#c8261b, #ff8a7d))",
};

const ERASER_RADIUS = 10;
/** How long after the pen leaves a touch still counts as the palm. */
const PALM_MS = 600;
/** How long after the first finger a second one still makes a pinch. Later, it
 * is the hand coming to rest beside a line. */
const PINCH_MS = 300;
/** PointerEvent.buttons for a pen turned over, or its side button. */
const ERASER_BUTTONS = 32 | 2;
const MIDDLE_BUTTON = 1;
const SMALLEST_STEP = 0.6;

const DOT_GAP = 25;
/** Below this zoom a reopened drawing runs past the view instead. */
const READABLE_ZOOM = 0.45;
const ZOOM_STEP = 1.25;
/** One notch of a mouse wheel sends 100, and a pinched trackpad about 5. */
const LARGEST_NOTCH = 25;
const WHEEL_LINE = 16;

const isEraserEnd = (event: PointerEvent) =>
  event.pointerType === "pen" && (event.buttons & ERASER_BUTTONS) !== 0;

const round = (value: number) => Math.round(value * 100) / 100;

/** Stands in for pressure where the device has none: a slow line is darker. */
function pressureFromSpeed() {
  const FASTEST = 0.28;
  const SLOWEST = 0.62;
  let pressure = 0.5;

  /** `length` is in CSS pixels, and `passed` in milliseconds. */
  return (length: number, passed: number) => {
    const speed = length / Math.max(1, passed);
    const aim = FASTEST + (SLOWEST - FASTEST) * Math.exp(-speed / 0.8);
    pressure += (aim - pressure) * (1 - Math.exp(-passed / 40));
    return pressure;
  };
}

export function ink(root: HTMLElement, options: InkOptions = {}) {
  const view = root.querySelector<HTMLElement>('[data-slot="ink-view"]')!;
  const canvas = view.querySelector<HTMLCanvasElement>(
    '[data-slot="ink-canvas"]',
  )!;
  const print = view.querySelector<HTMLElement>('[data-slot="ink-print"]');
  const context = canvas.getContext("2d")!;
  /** The finished strokes in view, so that writing only paints one line. */
  const finished = document.createElement("canvas");
  const finishedContext = finished.getContext("2d")!;

  const camera = inkCamera();
  const history = inkHistory(options.strokes ?? []);
  const shapeOf = inkShapes();
  const colors = palette(root, () => repaint());
  const listeners = new AbortController();
  const { signal } = listeners;

  let tool: InkTool = "ink";
  let isSpaceHeld = false;
  let size = { width: 0, height: 0 };
  let clear: ClearArea = { left: 0, top: 0, ...size };
  let frame = 0;
  let isFinishedStale = true;

  let hasPen = false;
  let penSeenAt = -Infinity;
  const fingers = new Map<number, Place>();
  let gesture: {
    action: Action;
    pointers: number[];
    type: string;
    startedAt: number;
  } | null = null;
  let draft: InkStroke | null = null;
  /** What an eraser drag has left so far. */
  let remaining: InkStroke[] | null = null;

  function useSheetUnits(target: CanvasRenderingContext2D) {
    const { left, top, zoom } = camera.get();
    const scale = (canvas.width / size.width) * zoom;
    target.setTransform(scale, 0, 0, scale, -left * scale, -top * scale);
  }

  function paintFinished() {
    isFinishedStale = false;
    finishedContext.resetTransform();
    finishedContext.clearRect(0, 0, finished.width, finished.height);
    useSheetUnits(finishedContext);

    const [left, top] = camera.toSheet(0, 0);
    const [right, bottom] = camera.toSheet(size.width, size.height);
    for (const stroke of remaining ?? history.strokes()) {
      const { path, bounds } = shapeOf(stroke);
      const isInView =
        bounds.right > left &&
        bounds.left < right &&
        bounds.bottom > top &&
        bounds.top < bottom;
      if (!isInView) continue;
      finishedContext.fillStyle = colors.css(COLORS[stroke.color]);
      finishedContext.fill(path);
    }
  }

  function paint() {
    frame = 0;
    if (!size.width) return;
    if (isFinishedStale) paintFinished();

    context.resetTransform();
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(finished, 0, 0);
    if (!draft) return;
    useSheetUnits(context);
    context.fillStyle = colors.css(COLORS[draft.color]);
    context.fill(pathOf(centreLine(draft)));
  }

  function requestPaint() {
    frame ||= requestAnimationFrame(paint);
  }

  function repaint() {
    isFinishedStale = true;
    requestPaint();
  }

  function contentBounds() {
    const all = history.strokes().map((stroke) => shapeOf(stroke).bounds);
    if (print) {
      const { offsetWidth: right, offsetHeight: height } = print;
      all.push({ left: 0, top: -height, right, bottom: 0 });
    }
    return boundsAround(all);
  }

  /** Tells the reader and the theme where the view stands. */
  function showPlace() {
    const { left, top, zoom } = camera.get();
    // Far out, the dots would run together into a grey.
    const thinning = 2 ** Math.max(0, Math.ceil(-Math.log2(zoom * 1.6)));
    view.style.setProperty("--ink-gap", `${DOT_GAP * thinning * zoom}px`);
    view.style.setProperty("--ink-x", `${-left * zoom}px`);
    view.style.setProperty("--ink-y", `${-top * zoom}px`);
    view.style.setProperty("--ink-zoom", `${zoom}`);

    const bounds = contentBounds();
    const isAllShown = !bounds || camera.isShowing(bounds, clear);
    root.toggleAttribute("data-away", zoom !== 1 || !isAllShown);
    const shown = root.querySelector('[data-action="showAll"]');
    if (shown) shown.textContent = `${Math.round(zoom * 100)}%`;
  }

  function moved() {
    showPlace();
    repaint();
  }

  function clearArea(): ClearArea {
    const style = getComputedStyle(root);
    // `auto`, the default, covers nothing.
    const covered = (side: "Top" | "Right" | "Bottom" | "Left") =>
      Number.parseFloat(style[`scrollPadding${side}`]) || 0;
    const left = covered("Left");
    const top = covered("Top");
    return {
      left,
      top,
      width: Math.max(1, size.width - left - covered("Right")),
      height: Math.max(1, size.height - top - covered("Bottom")),
    };
  }

  function measure() {
    const { clientWidth: width, clientHeight: height } = view;
    if (!width || !height) return;
    const isFirst = !size.width;
    const ratio = window.devicePixelRatio || 1;

    size = { width, height };
    clear = clearArea();
    canvas.width = finished.width = Math.round(width * ratio);
    canvas.height = finished.height = Math.round(height * ratio);

    if (isFirst) camera.show(contentBounds(), clear, READABLE_ZOOM);
    showPlace();
    isFinishedStale = true;
    // A resized canvas is blank until it is painted, so do not wait a frame.
    paint();
  }

  /** A place in the view, in CSS pixels from its corner. */
  function placeOf(event: MouseEvent): Place {
    const box = view.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  }

  function wheel(event: WheelEvent) {
    const isZoom = event.ctrlKey || event.metaKey;
    const page = document.documentElement;
    const canPageScroll = page.scrollHeight > page.clientHeight;
    const isInUse = root.contains(document.activeElement);
    // Endless paper would otherwise hold a page that is only scrolling past.
    if (!isZoom && canPageScroll && !isInUse) return;
    event.preventDefault();

    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? WHEEL_LINE : 1;
    const dx = event.deltaX * unit;
    const dy = event.deltaY * unit;
    if (isZoom) {
      const notch = Math.max(-LARGEST_NOTCH, Math.min(LARGEST_NOTCH, dy));
      camera.zoomBy(Math.exp(-notch / 100), ...placeOf(event));
    } else if (event.shiftKey && !dx) camera.pan(-dy, 0);
    else camera.pan(-dx, -dy);
    moved();
  }

  function showState() {
    for (const button of root.querySelectorAll<HTMLElement>("[data-tool]"))
      button.setAttribute("aria-pressed", String(button.dataset.tool === tool));
    root.toggleAttribute("data-hand", tool === "hand" || isSpaceHeld);

    const isPossible: Record<string, boolean> = {
      undo: history.canUndo(),
      redo: history.canRedo(),
      clear: history.strokes().length > 0,
    };
    // aria-disabled keeps the focus on a button whose last step was just taken.
    for (const [action, possible] of Object.entries(isPossible))
      root
        .querySelector(`[data-action="${action}"]`)
        ?.setAttribute("aria-disabled", String(!possible));
  }

  function changed() {
    showState();
    moved();
    options.onChange?.(history.strokes());
  }

  function zoomFromMiddle(factor: number) {
    const x = clear.left + clear.width / 2;
    const y = clear.top + clear.height / 2;
    camera.zoomBy(factor, x, y);
    moved();
  }

  function run(action: string) {
    if (action === "undo" && history.undo()) changed();
    else if (action === "redo" && history.redo()) changed();
    else if (action === "zoomOut") zoomFromMiddle(1 / ZOOM_STEP);
    else if (action === "zoomIn") zoomFromMiddle(ZOOM_STEP);
    else if (action === "showAll") {
      camera.show(contentBounds(), clear);
      moved();
    } else if (action === "clear" && history.strokes().length > 0) {
      history.commit([]);
      camera.show(contentBounds(), clear);
      changed();
    }
  }

  function pick(button: HTMLElement) {
    tool = button.dataset.tool as InkTool;
    showState();
  }

  function click(event: MouseEvent) {
    const button = (event.target as Element).closest<HTMLElement>("button");
    if (button?.dataset.tool) pick(button);
    else if (button?.dataset.action) run(button.dataset.action);
  }

  function write(event: PointerEvent, color: InkColor): Action {
    const { zoom } = camera.get();
    const isPen = event.pointerType === "pen";
    const guessPressure = pressureFromSpeed();
    let lastTime = event.timeStamp;

    const placeOnSheet = (sample: PointerEvent): Place => {
      const [x, y] = camera.toSheet(...placeOf(sample));
      return [round(x), round(y)];
    };
    const first: InkPoint = [
      ...placeOnSheet(event),
      round((isPen && event.pressure) || 0.5),
    ];
    const stroke: InkStroke = { color, points: [first] };
    if (zoom !== 1) stroke.zoom = round(zoom);
    draft = stroke;
    requestPaint();

    return {
      move(next) {
        // The browser merges the samples of a frame into one event.
        const samples = next.getCoalescedEvents?.() ?? [];
        for (const sample of samples.length ? samples : [next]) {
          const last = stroke.points.at(-1)!;
          const [x, y] = placeOnSheet(sample);
          const length = Math.hypot(x - last[0], y - last[1]) * zoom;
          if (length < SMALLEST_STEP) continue;

          const pressure = isPen
            ? sample.pressure || 0.5
            : guessPressure(length, sample.timeStamp - lastTime);
          lastTime = sample.timeStamp;
          stroke.points.push([x, y, round(pressure)]);
        }
        requestPaint();
      },
      stop(keep) {
        draft = null;
        if (!keep) return requestPaint();
        history.commit([...history.strokes(), stroke]);
        changed();
      },
    };
  }

  function erase(event: PointerEvent): Action {
    let kept = history.strokes();
    const rub = (at: PointerEvent) => {
      const place = camera.toSheet(...placeOf(at));
      const radius = ERASER_RADIUS / camera.get().zoom;
      kept = kept.filter((stroke) => !touches(stroke, place, radius));
      remaining = kept;
      repaint();
    };
    rub(event);

    return {
      move: rub,
      stop(keep) {
        remaining = null;
        if (!keep || kept.length === history.strokes().length) return repaint();
        history.commit(kept);
        changed();
      },
    };
  }

  function pan(event: PointerEvent): Action {
    let last = placeOf(event);
    root.toggleAttribute("data-moving", true);

    return {
      move(next) {
        const place = placeOf(next);
        camera.pan(place[0] - last[0], place[1] - last[1]);
        last = place;
        moved();
      },
      stop() {
        root.toggleAttribute("data-moving", false);
      },
    };
  }

  /** Two fingers carry the paper, and spread or close to zoom it. */
  function pinch(first: number, second: number): Action {
    const measureHold = () => {
      const a = fingers.get(first)!;
      const b = fingers.get(second)!;
      return {
        x: (a[0] + b[0]) / 2,
        y: (a[1] + b[1]) / 2,
        spread: Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])),
      };
    };
    let last = measureHold();

    return {
      move() {
        const hold = measureHold();
        camera.pan(hold.x - last.x, hold.y - last.y);
        camera.zoomBy(hold.spread / last.spread, hold.x, hold.y);
        last = hold;
        moved();
      },
      stop() {},
    };
  }

  function actionFor(event: PointerEvent): Action {
    if (event.button === MIDDLE_BUTTON) return pan(event);
    if (isEraserEnd(event)) return erase(event);
    if (isSpaceHeld || tool === "hand") return pan(event);
    if (event.pointerType === "touch" && hasPen) return pan(event);
    return tool === "eraser" ? erase(event) : write(event, tool);
  }

  function begin(
    event: PointerEvent,
    action: Action,
    pointers = [event.pointerId],
  ) {
    canvas.setPointerCapture(event.pointerId);
    gesture = {
      action,
      pointers,
      type: event.pointerType,
      startedAt: event.timeStamp,
    };
  }

  function end(keep: boolean) {
    const ended = gesture;
    gesture = null;
    ended?.action.stop(keep);
  }

  function pressFinger(event: PointerEvent) {
    const isPalm = event.timeStamp - penSeenAt < PALM_MS;
    if (isPalm) return;
    fingers.set(event.pointerId, placeOf(event));

    if (gesture) {
      const isLate = event.timeStamp - gesture.startedAt > PINCH_MS;
      const isTaken = gesture.type !== "touch" || gesture.pointers.length > 1;
      if (isTaken || (draft && isLate)) return;
      end(false);
    }
    const [first, second] = [...fingers.keys()].slice(-2);
    if (second === undefined) begin(event, actionFor(event));
    else begin(event, pinch(first!, second), [first!, second]);
  }

  function press(event: PointerEvent) {
    const isPen = event.pointerType === "pen";
    const isUsed = event.button === 0 || event.button === MIDDLE_BUTTON;
    if (!isUsed && !isPen) return;
    event.preventDefault();
    // The keys need the focus. A frame would only mark a sheet that is already
    // under the hand.
    canvas.focus({ preventScroll: true, focusVisible: false });

    if (event.pointerType === "touch") return pressFinger(event);
    if (gesture) {
      if (gesture.type !== "touch") return;
      // The touch was the palm of the hand that holds the pen.
      end(false);
    }
    if (isPen) hasPen = true;
    // What rests on the glass now is a hand, not half of a later pinch.
    fingers.clear();
    begin(event, actionFor(event));
  }

  function follow(event: PointerEvent) {
    if (fingers.has(event.pointerId))
      fingers.set(event.pointerId, placeOf(event));
    if (gesture?.pointers.includes(event.pointerId)) gesture.action.move(event);
  }

  function lift(event: PointerEvent) {
    if (gesture?.pointers.includes(event.pointerId))
      end(event.type === "pointerup");
    fingers.delete(event.pointerId);
  }

  function notePen(event: PointerEvent) {
    if (event.pointerType === "pen") penSeenAt = event.timeStamp;
  }

  function holdSpace(isHeld: boolean) {
    if (isSpaceHeld === isHeld) return;
    isSpaceHeld = isHeld;
    showState();
  }

  /** Whether a key is for the sheet, and not for what has the focus beside it. */
  function isForSheet(event: KeyboardEvent) {
    const target = event.target as Element;
    if (root.contains(target)) return true;
    const isInView = view.clientWidth > 0;
    return isInView && !event.defaultPrevented && !target.closest(BUSY);
  }

  function pickByKey(key: string) {
    const button = [...root.querySelectorAll<HTMLElement>("[data-tool]")].find(
      (each) => each.getAttribute("aria-keyshortcuts") === key,
    );
    if (button) pick(button);
  }

  function keydown(event: KeyboardEvent) {
    if (!isForSheet(event)) return;
    if (event.key === " " && event.target === canvas) {
      event.preventDefault();
      return holdSpace(true);
    }
    const key = event.key.toLowerCase();
    if (!(event.ctrlKey || event.metaKey)) {
      if (!event.altKey) pickByKey(key);
      return;
    }
    if (key !== "z" && key !== "y") return;
    event.preventDefault();
    run(key === "y" || event.shiftKey ? "redo" : "undo");
  }

  function keyup(event: KeyboardEvent) {
    if (event.key === " ") holdSpace(false);
  }

  const resize = new ResizeObserver(measure);
  resize.observe(view);
  for (const type of ["pointerdown", "pointermove", "pointerup"] as const)
    canvas.addEventListener(type, notePen, { signal });
  canvas.addEventListener("pointerdown", press, { signal });
  canvas.addEventListener("pointermove", follow, { signal });
  canvas.addEventListener("pointerup", lift, { signal });
  canvas.addEventListener("pointercancel", lift, { signal });
  canvas.addEventListener("contextmenu", (event) => event.preventDefault(), {
    signal,
  });
  canvas.addEventListener("blur", () => holdSpace(false), { signal });
  view.addEventListener("wheel", wheel, { passive: false, signal });
  const hearsKeys: HTMLElement | Document = options.pageKeys ? document : root;
  hearsKeys.addEventListener("keydown", keydown as EventListener, { signal });
  root.addEventListener("keyup", keyup, { signal });
  root.addEventListener("click", click, { signal });
  measure();
  showState();

  return () => {
    end(true);
    listeners.abort();
    resize.disconnect();
    colors.destroy();
    cancelAnimationFrame(frame);
  };
}
