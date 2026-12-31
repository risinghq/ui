// Flies a copy of one element to the place of another, along an arc: what was
// picked goes into the list, the basket or the picture it belongs to. The
// copy is on top of the page and goes when it lands. Both elements stay as they
// are, so the page is right with no motion at all.

import { motionAllowed } from "./motion.ts";

export type FlightOptions = {
  /** In ms. Defaults to 520. */
  duration?: number;
  /** In ms, before it leaves. For several in turn. */
  delay?: number;
  /** How high the arc is, as a part of the distance. Negative goes below.
   * Defaults to 0.25. */
  arc?: number;
  /** Hides the target until the copy lands on it. Defaults to true. */
  hide?: boolean;
  /** The size the target springs back from as it is hit. Defaults to 1.12;
   * 1 for none. */
  land?: number;
};

/** Reads the target after the page has drawn what the same event changed. */
export type FlightTarget = Element | (() => Element | null | undefined);

const EASE = "cubic-bezier(0.4, 0.1, 0.3, 1)";
const LAND_MS = 320;
const LAND_EASE = "cubic-bezier(0.2, 0, 0, 1)";
const POINTS = 12;

/** What the copy would lose outside its place in the page. */
const INHERITED = ["color", "font", "letter-spacing", "line-height"];

const nextFrame = () =>
  new Promise<unknown>((resolve) => requestAnimationFrame(resolve));

function copyOf(from: Element, box: DOMRect): HTMLElement {
  const holder = document.createElement("div");
  const copy = from.cloneNode(true) as HTMLElement;
  for (const el of [copy, ...copy.querySelectorAll("[id]")])
    el.removeAttribute("id");

  const style = getComputedStyle(from);
  for (const name of INHERITED)
    holder.style.setProperty(name, style.getPropertyValue(name));
  Object.assign(copy.style, {
    boxSizing: "border-box",
    width: "100%",
    height: "100%",
    margin: "0",
  });
  Object.assign(holder.style, {
    position: "fixed",
    inset: "auto",
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: "0",
    padding: "0",
    border: "0",
    background: "none",
    overflow: "visible",
    pointerEvents: "none",
  });

  holder.inert = true;
  holder.dataset.slot = "flight";
  // The top layer, so that it also leaves an open dialog.
  holder.popover = "manual";
  holder.appendChild(copy);
  return holder;
}

/** The steps of an arc between the middles of two boxes. */
function arcOf(from: DOMRect, to: DOMRect, arc: number): Keyframe[] {
  const x = to.x + to.width / 2 - from.x - from.width / 2;
  const y = to.y + to.height / 2 - from.y - from.height / 2;
  const height = Math.hypot(x, y) * arc;
  const scale = {
    x: from.width ? to.width / from.width : 1,
    y: from.height ? to.height / from.height : 1,
  };

  return Array.from({ length: POINTS + 1 }, (_, i) => {
    const t = i / POINTS;
    const rise = 4 * height * t * (1 - t);
    const size = [scale.x, scale.y].map((full) => 1 + (full - 1) * t);
    return {
      transform: `translate(${x * t}px, ${y * t - rise}px) scale(${size})`,
    };
  });
}

/** Flies `from` to `to`. Resolves when it lands, or at once with motion off. */
export async function flight(
  from: Element,
  to: FlightTarget,
  options: FlightOptions = {},
): Promise<void> {
  if (!motionAllowed()) return;
  const { duration = 520, delay = 0, arc = 0.25 } = options;
  const { hide = true, land = 1.12 } = options;

  // Now, since the change that asked for the flight may take `from` away.
  const start = from.getBoundingClientRect();
  const copy = copyOf(from, start);
  await nextFrame();
  const target = typeof to === "function" ? to() : to;
  if (!target) return;

  document.body.appendChild(copy);
  copy.showPopover();
  const whole = { duration: duration + delay, fill: "backwards" } as const;
  const hidden = hide
    ? target.animate([{ opacity: 0 }, { opacity: 0 }], whole)
    : undefined;
  const trip = copy.animate(arcOf(start, target.getBoundingClientRect(), arc), {
    duration,
    delay,
    easing: EASE,
    fill: "both",
  });

  await trip.finished.catch(() => {});
  copy.remove();
  hidden?.cancel();
  if (land !== 1)
    target.animate([{ scale: land }, { scale: 1 }], {
      duration: LAND_MS,
      easing: LAND_EASE,
    });
}
