// A button that marks something as done, and then grows a way to undo it. The
// theme's done-button.css paints and moves it.
//
// The markup, inside the root:
//   path[data-slot="done-button-shell"]   the outline, drawn here
//   [data-slot="done-button-face"]        what is seen in it, clipped
//   [data-slot="done-button-kept"]        the done label, for its size
//   [data-slot="done-button-undo"]        the button that goes back
//   [data-slot="done-button-mark"]        the button at rest, over them
//   [data-slot="done-button-status"]      a live region, written here
// The root carries data-state="done" once marked. data-undone stays from an
// undo until the next mark. --rest is the width at rest, --kept and --undo
// those of the two pills, and data-ready says that they are known.

import { drawWhileMoving, joinedPills } from "./joined-pills.ts";

export type DoneButtonWork = {
  isDone: boolean;
  /** Runs with what it is to be. */
  onChange: (isDone: boolean) => void;
  /** What a screen reader hears after each. */
  doneLabel: string;
  undoneLabel: string;
};

export type DoneButtonControl = {
  /** Shows the work as it is now, after it changed. */
  update: () => void;
  stop: () => void;
};

/** A double click ends where it began: its second press undoes nothing. */
const DOUBLE_PRESS = 400;

// Parts of the button's height.
/** The radius of the neck, which never breaks. */
const NECK = 0.16;
/** How far the second pill starts from its place, towards the first. */
const START = 0.375;

/** The size of the second pill as it starts. */
const SMALL = 0.3;

/** Starts the button in `root`. `read` returns the work as it is now. */
export function doneButton(
  root: HTMLElement,
  read: () => DoneButtonWork,
): DoneButtonControl {
  const slot = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-slot="done-button-${name}"]`)!;
  const shell = slot<SVGPathElement>("shell");
  const face = slot("face");
  const mark = slot("mark");
  const kept = slot("kept");
  const undo = slot("undo");
  const status = slot("status");
  const listening = new AbortController();
  const { signal } = listening;
  let markedAt = 0;
  let isShown = false;
  let sizes = { rest: 0, kept: 0, undo: 0, total: 0, height: 0 };

  function draw() {
    const style = getComputedStyle(root);
    const open = Number(style.getPropertyValue("--rising-done-open"));
    const { rest, total, height } = sizes;
    const mix = (from: number, to: number) => from + (to - from) * open;
    const left = mix((total - rest) / 2, 0);
    const right = mix((total + rest) / 2, sizes.kept);
    const size = Math.max(mix(SMALL, 1), 0);
    const place = total - sizes.undo / 2;
    const middle = mix(place - START * height, place);

    const outline = joinedPills(
      { left, width: right - left, height },
      {
        left: middle - (sizes.undo * size) / 2,
        width: sizes.undo * size,
        height: height * size,
      },
      NECK * height,
      style.direction === "rtl" ? total : undefined,
    );
    shell.setAttribute("d", outline);
    face.style.clipPath = `path("${outline}")`;
  }

  function show(isDone: boolean) {
    const hadFocus = root.contains(document.activeElement);
    if (isDone) root.dataset.state = "done";
    else delete root.dataset.state;
    root.toggleAttribute("data-undone", !isDone && isShown);
    isShown = isDone;
    mark.inert = isDone;
    undo.inert = !isDone;
    if (hadFocus) (isDone ? undo : mark).focus({ preventScroll: true });
  }

  function update() {
    const { isDone, doneLabel, undoneLabel } = read();
    if (isDone === isShown) return;
    show(isDone);
    status.textContent = isDone ? doneLabel : undoneLabel;
  }

  const measuring = new ResizeObserver(() => {
    sizes = {
      rest: mark.offsetWidth,
      kept: kept.offsetWidth,
      undo: undo.offsetWidth,
      total: root.offsetWidth,
      height: mark.offsetHeight,
    };
    for (const name of ["rest", "kept", "undo"] as const)
      root.style.setProperty(`--${name}`, `${sizes[name]}px`);
    draw();
    root.setAttribute("data-ready", "");
  });
  for (const el of [root, mark, kept, undo]) measuring.observe(el);
  const stopDrawing = drawWhileMoving(root, draw);
  show(read().isDone);

  mark.addEventListener(
    "click",
    (event) => {
      markedAt = event.timeStamp;
      read().onChange(true);
    },
    { signal },
  );
  undo.addEventListener(
    "click",
    (event) => {
      if (event.timeStamp - markedAt >= DOUBLE_PRESS) read().onChange(false);
    },
    { signal },
  );

  return {
    update,
    stop: () => {
      listening.abort();
      measuring.disconnect();
      stopDrawing();
    },
  };
}
