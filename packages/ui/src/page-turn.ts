// Turns the page of a wall calendar: the sheet rolls up from its foot, goes
// over the binding at its top edge and drops behind. The sheet is a copy of
// the element, cut into strips that CSS 3D lays along a cylinder, so its text
// bends with the paper. The element itself holds the next page from the start
// and answers at once.
//
// Painted by the theme's page-turn.css. The element and its binding share a
// positioned, isolated parent: the element at z-index 1, the binding at 2. The
// sheet rolls under the binding, then over it at 3, and drops behind at 0.
//
// Timing comes from the element: --page-turn-duration. Nothing turns under
// reduced motion or data-motion="off".

import { milliseconds } from "./css-time.ts";
import { motionAllowed } from "./motion.ts";

export type PageTurner = {
  /**
   * Turns to the next page (1) or back to the one before (-1). Call it before
   * the element's content changes, since the old page is copied from it.
   */
  turn: (direction: 1 | -1) => void;
  /** Ends every turn at once. */
  stop: () => void;
};

export type CurlPoint = { y: number; z: number };

type Sheet = {
  width: number;
  height: number;
  /** The tilted frame the strips are cut from, wide enough for the sheet. */
  frame: { width: number; height: number };
};

/** One moment of a turn. */
type Pose = {
  /** Where the paper leaves the wall, measured down the tilted frame. */
  fold: number;
  radius: number;
  /** How far the sheet has straightened over the binding, 0 to 1. */
  level: number;
  /** How far it has dropped behind the binding, 0 to 1. */
  drop: number;
};

/** The fold rises to the right by this angle, as a page turned by one hand. */
const TILT = (-3.5 * Math.PI) / 180;
/** Whole pixels, or each strip rounds its text to a place of its own. */
const STRIP = 14;
const FRAMES = 48;
/** The part of the turn the roll takes; the drop takes the rest. */
const ROLL = 0.76;
/** The radius the shade is drawn for; its gradient spans four half turns. */
const SHADE_RADIUS = 20;
/** How far a part may paint outside its box, such as a badge. */
const OVERHANG = 8;
/** Quick presses stack sheets up to this many. */
const MOST_SHEETS = 3;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const degrees = (radians: number) => (radians * 180) / Math.PI;

/**
 * Where a point `s` down a sheet lies once the paper below `fold` is rolled
 * around a cylinder of `radius` and laid back over itself.
 */
export function curlPoint(s: number, fold: number, radius: number): CurlPoint {
  const past = s - fold;
  if (past <= 0) return { y: s, z: 0 };

  const angle = past / radius;
  if (angle >= Math.PI)
    return { y: fold - (past - Math.PI * radius), z: 2 * radius };
  return {
    y: fold + radius * Math.sin(angle),
    z: radius * (1 - Math.cos(angle)),
  };
}

function poseAt(time: number, sheet: Sheet): Pose {
  const rolled = smooth(clamp(time / ROLL));
  const dropped = clamp((time - ROLL) / (1 - ROLL));
  return {
    fold: sheet.frame.height * (1 - rolled),
    radius: sheet.height * (0.05 + 0.09 * Math.sin(Math.PI * rolled)),
    // The page keeps to its rings until the roll is about to reach them.
    level: (smooth(clamp((rolled - 0.6) / 0.4)) + smooth(dropped)) / 2,
    drop: dropped * dropped * (2 - dropped),
  };
}

/**
 * The z-index of the sheet: under the binding while it hangs from it, over it
 * from when the rolled edge gets there, and behind the page as it drops.
 */
function layerOf({ fold, radius, drop }: Pose, sheet: Sheet): 0 | 1 | 3 {
  if (drop > 0) return 0;
  const edge = curlPoint(sheet.frame.height, fold, radius).y;
  const top = sheet.frame.height - sheet.height;
  return edge < top ? 3 : 1;
}

function box(slot: string, width: number, height: number): HTMLElement {
  const el = document.createElement("div");
  el.dataset.slot = slot;
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  return el;
}

/** A still copy of the page, out of reach of the reader and of its own ids. */
function copyOf(page: HTMLElement): HTMLElement {
  const copy = page.cloneNode(true) as HTMLElement;
  copy.dataset.pageCopy = "";
  copy.removeAttribute("id");
  copy.style.position = "absolute";
  for (const el of copy.querySelectorAll("[id]:not(svg *)"))
    el.removeAttribute("id");
  return copy;
}

/** One part of the page: its size, and where it lies down the tilted frame. */
type Span = { from: number; to: number; width: number; height: number };

/** The span of each part of the page, in document order. */
function spansOf(page: HTMLElement, { width, height, frame }: Sheet): Span[] {
  const origin = page.getBoundingClientRect();
  const down = (x: number, y: number) =>
    (x - origin.left - width / 2) * -Math.sin(TILT) +
    (y - origin.top - height / 2) * Math.cos(TILT) +
    frame.height / 2;
  return [...page.querySelectorAll("*")].map((el) => {
    const { left, top, right, bottom } = el.getBoundingClientRect();
    return {
      from: down(left, top),
      to: down(right, bottom),
      width: right - left,
      height: bottom - top,
    };
  });
}

/**
 * Empties each part of the copy that lies off a strip and keeps its box, or
 * the browser lays out the whole page once for every strip.
 */
function keepBand(
  copy: HTMLElement,
  spans: Span[],
  from: number,
  to: number,
): HTMLElement {
  // Same order as the spans: the copy has the elements of the page.
  const parts = [...copy.querySelectorAll("*")];
  for (const [i, { width, height, ...span }] of spans.entries()) {
    const part = parts[i]!;
    if (span.to >= from - OVERHANG && span.from <= to + OVERHANG) continue;
    if (!(part instanceof HTMLElement) || !copy.contains(part)) continue;
    if (part.matches("table, thead, tbody, tfoot")) continue;

    part.style.boxSizing = "border-box";
    part.style.height = `${height}px`;
    if (part instanceof HTMLTableRowElement) {
      const cell = document.createElement("td");
      cell.colSpan = part.cells.length;
      cell.style.padding = "0";
      part.replaceChildren(cell);
      continue;
    }
    part.style.width = `${width}px`;
    part.style.flex = "none";
    part.replaceChildren();
  }
  return copy;
}

/** Lays a layer of the turn over the page. */
function cover(page: HTMLElement, layer: HTMLElement) {
  layer.inert = true;
  layer.setAttribute("aria-hidden", "true");
  layer.style.left = `${page.offsetLeft}px`;
  layer.style.top = `${page.offsetTop}px`;
  page.parentElement?.append(layer);
}

function measure(page: HTMLElement): Sheet {
  const width = page.offsetWidth;
  const height = page.offsetHeight;
  const cos = Math.cos(TILT);
  const sin = Math.abs(Math.sin(TILT));
  return {
    width,
    height,
    frame: {
      width: width * cos + height * sin,
      height: height * cos + width * sin,
    },
  };
}

function stripFrames(start: number, end: number, poses: Pose[]): Keyframe[][] {
  const placed = poses.map(({ fold, radius }) => {
    const from = curlPoint(start, fold, radius);
    const to = curlPoint(end, fold, radius);
    return { from, angle: Math.atan2(to.z - from.z, to.y - from.y) };
  });
  return [
    placed.map(({ from, angle }) => ({
      transform: `translate3d(0, ${from.y - start}px, ${from.z}px) rotateX(${angle}rad)`,
    })),
    // The back shows just before the strip is upright, where the print would
    // be a line of specks along the foot of the roll.
    placed.map(({ angle }) => ({ opacity: angle > Math.PI * 0.42 ? 1 : 0 })),
  ];
}

/**
 * Keeps the shade, drawn for a roll of radius 1, on the paper that is rolled.
 * It lies inside the turned paper, whose corners clip it, and turns back.
 */
function shadeFrames(sheet: Sheet, poses: Pose[]): Keyframe[] {
  const middle = sheet.height / 2;
  const top = (sheet.height - sheet.frame.height) / 2;
  return poses.map(({ fold, radius }) => {
    const scale = radius / SHADE_RADIUS;
    const y = fold + top + middle * (scale - 1);
    return {
      transform: `rotate(${TILT}rad) translateY(${y}px) scaleY(${scale})`,
    };
  });
}

/** Builds the sheet and its shadow, and returns their animations. */
function rollUp(page: HTMLElement, options: KeyframeAnimationOptions) {
  const sheet = measure(page);
  const { width, height, frame } = sheet;
  const poses = Array.from({ length: FRAMES + 1 }, (_, i) =>
    poseAt(i / FRAMES, sheet),
  );
  const animations: Animation[] = [];
  const animate = (el: Element, frames: Keyframe[]) =>
    animations.push(el.animate(frames, options));

  const left = (width - frame.width) / 2;
  const top = (height - frame.height) / 2;
  const tilt = `rotate(${TILT}rad)`;

  const place = (el: HTMLElement) => {
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.transform = tilt;
  };

  const shadow = box("page-turn-shadow", width, height);
  shadow.style.borderRadius = getComputedStyle(page).borderRadius;
  const cast = box("page-turn-cast", frame.width, frame.height);
  place(cast);
  const shade = box("page-turn-cast-shade", frame.width, height * 0.3);
  cast.append(shade);
  shadow.append(cast);
  animate(
    shade,
    poses.map(({ fold, radius }) => ({
      transform: `translateY(${fold}px)`,
      opacity: clamp(radius / (height * 0.08)),
    })),
  );

  const stage = box("page-turn", width, height);
  stage.style.perspective = `${height * 8}px`;
  const hinge = box("page-turn-hinge", width, height);
  const strips = box("page-turn-strips", frame.width, frame.height);
  place(strips);
  hinge.append(strips);
  stage.append(hinge);
  animate(
    stage,
    poses.map((pose) => ({ zIndex: layerOf(pose, sheet) })),
  );

  // Rolled over a tilted fold, the sheet lands turned by twice the tilt and
  // short of the binding by twice the frame's overhang.
  const overhang = frame.height - height * Math.cos(TILT);
  animate(
    hinge,
    poses.map(({ level, drop }) => ({
      transform: `translateY(${level * overhang}px) rotateX(${drop * 90}deg) rotateZ(${degrees(-2 * TILT * level)}deg)`,
    })),
  );

  const print = copyOf(page);
  const spans = spansOf(page, sheet);
  const shading = shadeFrames(sheet, poses);
  const count = Math.ceil(frame.height / STRIP);
  for (let i = 0; i < count; i += 1) {
    const start = i * STRIP;
    // A strip overlaps the next, so no seam shows between them.
    const strip = box("page-turn-strip", frame.width, STRIP + 4);
    strip.style.top = `${start}px`;

    const paper = box("page-turn-paper", width, height);
    paper.style.left = `${-left}px`;
    paper.style.top = `${-top - start}px`;
    paper.style.transform = `rotate(${-TILT}rad)`;
    paper.style.borderRadius = getComputedStyle(page).borderRadius;
    const back = box("page-turn-back", width, height);
    const dusk = box(
      "page-turn-shade",
      frame.width,
      SHADE_RADIUS * Math.PI * 4,
    );
    dusk.style.left = `${left}px`;
    dusk.style.transformOrigin = `50% ${height / 2}px`;
    const copy = print.cloneNode(true) as HTMLElement;
    paper.append(keepBand(copy, spans, start, start + STRIP), back, dusk);
    strip.append(paper);
    strips.append(strip);

    const [moves, turns] = stripFrames(start, start + STRIP, poses);
    animate(strip, moves!);
    animate(back, turns!);
    animate(dusk, shading);
  }

  return { layers: [shadow, stage], animations };
}

/** Makes `page` turn like the page of a wall calendar. */
export function pageTurner(page: HTMLElement): PageTurner {
  /** Ends each running turn, oldest first. */
  let running: (() => void)[] = [];
  let heading: 1 | -1 = 1;

  const stop = () => {
    for (const end of running) end();
  };

  const play = (direction: 1 | -1, under?: HTMLElement) => {
    const { layers, animations } = rollUp(page, {
      duration: milliseconds(
        getComputedStyle(page).getPropertyValue("--page-turn-duration"),
      ),
      direction: direction === 1 ? "normal" : "reverse",
      fill: "both",
    });
    for (const layer of layers) cover(page, layer);

    const end = () => {
      running = running.filter((other) => other !== end);
      for (const animation of animations) animation.cancel();
      for (const layer of layers) layer.remove();
      under?.remove();
    };
    animations[0]!.onfinish = end;
    running.push(end);
  };

  const turnBack = () => {
    // The old page stays in view under the sheet, which carries the content
    // the element has once its framework has drawn it.
    const under = copyOf(page);
    under.style.width = `${page.offsetWidth}px`;
    under.style.height = `${page.offsetHeight}px`;
    cover(page, under);

    const frame = requestAnimationFrame(() => {
      end();
      page.parentElement?.append(under);
      play(-1, under);
    });
    const end = () => {
      running = running.filter((other) => other !== end);
      cancelAnimationFrame(frame);
      under.remove();
    };
    running.push(end);
  };

  return {
    stop,
    turn(direction) {
      if (!motionAllowed()) return;
      if (direction === -1 || heading === -1) stop();
      heading = direction;
      if (direction === -1) {
        turnBack();
        return;
      }
      if (running.length >= MOST_SHEETS) running[0]!();
      play(1);
    },
  };
}
