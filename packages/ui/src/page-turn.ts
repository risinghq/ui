// Turns the page of a wall calendar: the sheet lifts from its foot, bends into
// one wide arc, swings over the binding at its top edge and sinks behind it. The
// sheet is a copy of the element, cut into strips that CSS 3D lays along the
// arc, so its text bends with the paper. The element itself holds the next page
// from the start and answers at once.
//
// Painted by the theme's page-turn.css. The element and its binding share a
// positioned, isolated parent: the element at z-index 1, the binding at 2. The
// sheet bends under the binding, then over it at 3, and sinks behind at 0.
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

type Sheet = { width: number; height: number };

/** How the sheet is bent. */
type Curl = {
  /**
   * How far down the sheet the bend starts. Above the sheet, it leaves its
   * binding at an angle already.
   */
  fold: number;
  radius: number;
};

/** One moment of a turn. */
type Pose = Curl & {
  /** How much higher the right side of the lifted paper is than the left. */
  rise: number;
};

/** Whole pixels, or each strip rounds its text to a place of its own. */
const STRIP = 14;
const FRAMES = 48;
/**
 * The path of the paper: the moment, where the bend starts in heights of the
 * page, the angle the whole page bends through, and the rise in heights of the
 * page. The free edge climbs at an even speed, and the page is over its binding
 * by three quarters of the turn.
 */
const PATH = [
  [0, 0.5, 0.05, 0],
  [0.07, 0.34, 1.37, 0.1],
  [0.13, 0.22, 1.78, 0.11],
  [0.22, 0.14, 2.2, 0.11],
  [0.29, 0.1, 2.54, 0.095],
  [0.36, 0.02, 2.6, 0.08],
  [0.42, -0.025, 2.76, 0.07],
  [0.49, -0.056, 3.02, 0.06],
  [0.56, -0.097, 3.34, 0.05],
  [0.63, -0.15, 3.62, 0.04],
  [0.69, -0.24, 3.8, 0.035],
  [0.76, -0.357, 4.4, 0],
  [0.83, -0.59, 4.4, 0],
  [0.89, -0.74, 4.4, 0],
  [1, -1.07, 4.4, 0],
] as const;
type Column = 1 | 2 | 3;
/** The lean at which the sheet has cleared the page and goes behind it. */
const CLEARED = 1.35;
/** The radius the shade is drawn for; its gradient spans four half turns. */
const SHADE_RADIUS = 20;
/** How far a part may paint outside its box, such as a badge. */
const OVERHANG = 8;
/** Quick presses stack sheets up to this many. */
const MOST_SHEETS = 3;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);

/** How far the paper has turned at `s` down the sheet: 0 hangs, π stands. */
const angleAt = (s: number, { fold, radius }: Curl) =>
  Math.max(0, (s - fold) / radius);

/**
 * Where a point `s` down the sheet lies once the paper past the fold is bent
 * around a cylinder, with the top of the sheet held at 0.
 */
export function curlPoint(s: number, curl: Curl): CurlPoint {
  const { fold, radius } = curl;
  if (s <= fold) return { y: s, z: 0 };
  const lean = angleAt(0, curl);
  const angle = angleAt(s, curl);
  return {
    y: Math.max(0, fold) + radius * (Math.sin(angle) - Math.sin(lean)),
    z: radius * (Math.cos(lean) - Math.cos(angle)),
  };
}

/** The slope of a column of the path at one of its moments. */
function slopeAt(i: number, column: Column): number {
  const before = PATH[Math.max(0, i - 1)]!;
  const after = PATH[Math.min(PATH.length - 1, i + 1)]!;
  return (after[column] - before[column]) / (after[0] - before[0]);
}

/** A column of the path at any moment, on a smooth curve through its points. */
function follow(time: number, column: Column): number {
  const next = Math.max(
    1,
    PATH.findIndex(([at]) => at >= time),
  );
  const from = PATH[next - 1]!;
  const to = PATH[next]!;
  const span = to[0] - from[0];
  const t = (time - from[0]) / span;
  const rest = 1 - t;
  return (
    rest * rest * (1 + 2 * t) * from[column] +
    t * t * (3 - 2 * t) * to[column] +
    t *
      rest *
      span *
      (rest * slopeAt(next - 1, column) - t * slopeAt(next, column))
  );
}

const poseAt = (time: number, { height }: Sheet): Pose => ({
  fold: follow(time, 1) * height,
  radius: height / follow(time, 2),
  rise: follow(time, 3) * height,
});

/** The highest and lowest that the sheet reaches. */
function reachOf(curl: Curl, { height }: Sheet) {
  const heights = Array.from(
    { length: 25 },
    (_, i) => curlPoint((i / 24) * height, curl).y,
  );
  return { top: Math.min(...heights), foot: Math.max(...heights) };
}

/**
 * The z-index of the sheet: under the binding while it hangs from it, over it
 * from when the free edge gets there, and behind the page once it cleared it.
 */
function layerOf(pose: Pose, sheet: Sheet): 0 | 1 | 3 {
  if (angleAt(0, pose) > CLEARED) return 0;
  return reachOf(pose, sheet).top < 0 ? 3 : 1;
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

/** One part of the page: its size, and where it lies down the page. */
type Span = { from: number; to: number; width: number; height: number };

/** The span of each part of the page, in document order. */
function spansOf(page: HTMLElement): Span[] {
  const origin = page.getBoundingClientRect().top;
  return [...page.querySelectorAll("*")].map((el) => {
    const { top, bottom, width, height } = el.getBoundingClientRect();
    return { from: top - origin, to: bottom - origin, width, height };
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

/** Lifts the right side of a layer as wide as the sheet by `rise`. */
const slant = (rise: number, { width }: Sheet) =>
  `skewY(${-Math.atan2(rise, width)}rad)`;

function stripFrames(start: number, poses: Pose[], sheet: Sheet): Keyframe[][] {
  const angles = poses.map((pose) => angleAt(start + STRIP / 2, pose));
  return [
    poses.map((pose, i) => {
      const { y, z } = curlPoint(start, pose);
      // Paper that still hangs stays level, and upright paper has all the rise.
      const rise =
        pose.rise * smooth(clamp(angleAt(start, pose) / (Math.PI / 2)));
      const place = `translate3d(0, ${y - start}px, ${z}px)`;
      return {
        transform: `${place} ${slant(rise, sheet)} rotateX(${angles[i]}rad)`,
      };
    }),
    // The back shows just before the strip is upright, where the print would
    // be a line of specks along the foot of the bend.
    angles.map((angle) => ({ opacity: angle > Math.PI * 0.42 ? 1 : 0 })),
  ];
}

/** Keeps the shade, drawn for one radius, on the paper that is bent. */
const shadeFrames = (poses: Pose[]): Keyframe[] =>
  poses.map(({ fold, radius }) => ({
    transform: `translateY(${fold}px) scaleY(${radius / SHADE_RADIUS})`,
  }));

/** Builds the sheet and its shadow, and returns their animations. */
function rollUp(page: HTMLElement, options: KeyframeAnimationOptions) {
  const width = page.offsetWidth;
  const height = page.offsetHeight;
  const sheet = { width, height };
  const poses = Array.from({ length: FRAMES + 1 }, (_, i) =>
    poseAt(i / FRAMES, sheet),
  );
  const animations: Animation[] = [];
  const animate = (el: Element, frames: Keyframe[]) =>
    animations.push(el.animate(frames, options));

  const shadow = box("page-turn-shadow", width, height);
  shadow.style.borderRadius = getComputedStyle(page).borderRadius;
  const cast = box("page-turn-cast", width, height * 0.3);
  shadow.append(cast);
  animate(
    cast,
    poses.map((pose, i) => ({
      // It starts under the lip, so no light shows between the two.
      transform: `translateY(${reachOf(pose, sheet).foot - 4}px) ${slant(pose.rise, sheet)}`,
      opacity: clamp(i / 6) * clamp(2 - angleAt(0, pose)),
    })),
  );

  const stage = box("page-turn", width, height);
  stage.style.perspective = `${height * 10}px`;
  animate(
    stage,
    poses.map((pose) => ({ zIndex: layerOf(pose, sheet) })),
  );

  const print = copyOf(page);
  const spans = spansOf(page);
  const shading = shadeFrames(poses);
  const count = Math.ceil(height / STRIP);
  for (let i = 0; i < count; i += 1) {
    const start = i * STRIP;
    // A strip overlaps the next, so no seam shows between them.
    const strip = box(
      "page-turn-strip",
      width,
      Math.min(STRIP + 4, height - start),
    );
    strip.style.top = `${start}px`;

    const paper = box("page-turn-paper", width, height);
    paper.style.top = `${-start}px`;
    paper.style.borderRadius = getComputedStyle(page).borderRadius;
    const back = box("page-turn-back", width, height);
    const dusk = box("page-turn-shade", width, SHADE_RADIUS * Math.PI * 4);
    const copy = print.cloneNode(true) as HTMLElement;
    paper.append(keepBand(copy, spans, start, start + STRIP), back, dusk);
    strip.append(paper);
    stage.append(strip);

    const [moves, turns] = stripFrames(start, poses, sheet);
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
