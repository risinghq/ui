// Items on a wheel that turns to the chosen one, by a tap, the arrows or a
// drag. The theme's wheel.css places every item from one number on the root,
// --rising-wheel-at: the place that is in the middle. This script moves it.
//
// The root's data-index is the chosen place. The number may run past the ends
// when the wheel loops: from the last item to the first is one step on, not all
// the way back.

import { radioItems, radiosIn } from "./radio-items.ts";
import { swipe } from "./swipe.ts";

export type WheelOptions = {
  onPick: (value: string) => void;
};

const AT = "--rising-wheel-at";

/** The part of a step a slow drag has to go. */
const FAR_ENOUGH = 0.3;

/** The place `index` has on the turn nearest to `at`. */
export function nearestTurn(at: number, index: number, count: number): number {
  return index + Math.round((at - index) / count) * count;
}

/** The px between two neighbours, which the script leaves to the stylesheet.
 * Their middles are evenly spaced whatever their size, also as they move. */
function stepOf(items: HTMLElement[]): number {
  const middles = items
    .map((item) => {
      const { left, width } = item.getBoundingClientRect();
      return left + width / 2;
    })
    .sort((a, b) => a - b);
  const steps = middles.slice(1).map((middle, i) => middle - middles[i]!);
  return Math.min(...steps.filter((step) => step > 1), Infinity);
}

/** Runs the wheel in `root`. Returns the stop. */
export function wheel(
  root: HTMLElement,
  options: () => WheelOptions,
): () => void {
  let from = 0;
  let step = 1;

  const chosen = () => Number(root.dataset.index);
  const shown = () => Number(getComputedStyle(root).getPropertyValue(AT));
  const written = () => Number(root.style.getPropertyValue(AT) || chosen());
  const turnTo = (at: number) => root.style.setProperty(AT, String(at));

  /** Turns to the chosen item, whoever chose it. */
  const settle = () => {
    const count = radiosIn(root).length;
    const isLoop = "loop" in root.dataset && count > 0;
    turnTo(isLoop ? nearestTurn(written(), chosen(), count) : chosen());
  };

  const grab = () => {
    const isMirrored = getComputedStyle(root).direction === "rtl";
    from = shown();
    step = stepOf(radiosIn(root)) * (isMirrored ? -1 : 1);
    root.dataset.dragging = "";
    turnTo(from);
  };

  const release = (isThrown: boolean, way: number) => {
    const items = radiosIn(root);
    const moved = written() - from;
    const steps = isThrown ? Math.round(moved) || way : 0;
    const to = Math.round(from) + steps;
    const place =
      "loop" in root.dataset
        ? ((to % items.length) + items.length) % items.length
        : Math.min(Math.max(to, 0), items.length - 1);

    delete root.dataset.dragging;
    if (place !== chosen()) options().onPick(items[place]!.dataset.value!);
    // The choice has been drawn by then, unless it was refused.
    requestAnimationFrame(settle);
  };

  const stopSwipe = swipe(root, {
    directions: () => ["left", "right"],
    threshold: () => Math.abs(step) * FAR_ENOUGH,
    onMove: (x) => {
      if (!("dragging" in root.dataset)) grab();
      turnTo(from - x / step);
    },
    onEnd: (direction) => {
      if (!("dragging" in root.dataset)) return;
      const isForward = (direction === "left") === step > 0;
      release(direction !== null, isForward ? 1 : -1);
    },
  });
  const stopRadios = radioItems(root, options);
  // The first turn starts from here: by then data-index says where it goes.
  turnTo(chosen());
  const observer = new MutationObserver(settle);
  observer.observe(root, { attributeFilter: ["data-index"] });

  return () => {
    stopSwipe();
    stopRadios();
    observer.disconnect();
    delete root.dataset.dragging;
  };
}
