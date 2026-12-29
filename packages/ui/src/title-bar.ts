// A bar that names what is open, and whose last button parts into actions: they
// come out of it like drops while the title gives way. The theme's
// title-bar.css moves everything from one number.
//
// The markup, inside the root:
//   path[data-slot="title-bar-edge"], path[data-slot="title-bar-ground"]
//                                    the round grounds, drawn here
//   [data-slot="title-bar-back"]     optional, a button
//   [data-slot="title-bar-subject"]  the picture and the title
//   [data-slot="title-bar-action"]   a button per action, with data-value
//   [data-slot="title-bar-more"]     the button they come out of
// The root gets data-state="open". The actions are inert while closed, and the
// way back while open.

import {
  drawWhileMoving,
  joinedPills,
  neckReach,
  type Pill,
} from "./joined-pills.ts";

export type TitleBarWork = {
  /** Runs with the value of the action that was pressed. */
  onSelect: (value: string) => void;
};

/** The radius of the neck between two grounds that touch, by their size. */
const NECK = 0.2;

/** Starts the bar in `root`. Returns the teardown. */
export function titleBar(
  root: HTMLElement,
  read: () => TitleBarWork,
): () => void {
  const find = <T extends Element>(slot: string) =>
    root.querySelector<T>(`[data-slot="title-bar-${slot}"]`);
  const more = find<HTMLElement>("more")!;
  const back = find<HTMLElement>("back");
  const paths = [
    find<SVGPathElement>("edge")!,
    find<SVGPathElement>("ground")!,
  ];
  const actions = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="title-bar-action"]'),
  ];
  const listening = new AbortController();
  const options = { signal: listening.signal };

  const isOpen = () => root.dataset.state === "open";

  function set(open: boolean) {
    if (open) root.dataset.state = "open";
    else delete root.dataset.state;
    more.setAttribute("aria-expanded", String(open));
    for (const action of actions) action.inert = !open;
    if (back) back.inert = open;
  }

  function draw() {
    const frame = root.getBoundingClientRect();
    const isRtl = getComputedStyle(root).direction === "rtl";
    // Counted from the end of the bar, where the actions come out.
    const pillOf = (el: HTMLElement): Pill => {
      const { left, right, width } = el.getBoundingClientRect();
      const from = isRtl ? left - frame.left : frame.right - right;
      return { left: from, width, height: width };
    };

    const rest = more.offsetWidth;
    const gap = actions[0]
      ? Number.parseFloat(getComputedStyle(root).columnGap)
      : 0;
    const pills = [more, ...actions.toReversed()].map(pillOf);
    const mirror = isRtl ? undefined : frame.width;
    const joined = pills.slice(1).map((pill, i) => {
      const reach = neckReach(pills[i]!, pill, rest * NECK, gap);
      return joinedPills(pills[i]!, pill, reach, mirror);
    });
    for (const path of paths) path.setAttribute("d", joined.join(""));
  }

  function click(event: MouseEvent) {
    const target = event.target as Element;
    if (more.contains(target)) return set(!isOpen());
    const action = actions.find((one) => one.contains(target));
    if (action) read().onSelect(action.dataset.value!);
  }

  function key(event: KeyboardEvent) {
    if (event.key !== "Escape" || !isOpen()) return;
    event.preventDefault();
    if (actions.some((one) => one.contains(document.activeElement)))
      more.focus({ preventScroll: true });
    set(false);
  }

  set(isOpen());
  const stopDrawing = drawWhileMoving(root, draw);
  const resizing = new ResizeObserver(draw);
  resizing.observe(root);
  root.addEventListener("click", click, options);
  root.addEventListener("keydown", key, options);
  root.setAttribute("data-ready", "");

  return () => {
    listening.abort();
    stopDrawing();
    resizing.disconnect();
    root.removeAttribute("data-ready");
  };
}
