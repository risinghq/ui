// A round button that parts into two when pressed: one to confirm and one to
// cancel. The theme's confirm-split-button.css paints and moves it.
//
// The markup, inside the root:
//   path[data-slot="confirm-split-button-shell"]  the outline, drawn here
//   [data-slot="confirm-split-button-face"]       what is seen in it, clipped
//   [data-slot="confirm-split-button-go"]         the button that confirms
//   [data-slot="confirm-split-button-cancel"]     the button that goes back
//   [data-slot="confirm-split-button-trigger"]    the button at rest, over them
//   [data-slot="confirm-split-button-status"]     a live region, written here
// The root carries data-state: "open", "busy", or none at rest. --main and
// --twin are the widths of the two buttons, measured here, and data-ready says
// that they are known.

import { drawWhileMoving, joinedPills, neckReach } from "./joined-pills.ts";

export type ConfirmSplitWork = {
  /** What to do. The button is busy until its promise settles. */
  action: () => unknown;
  /** Runs when the action fails, with the two buttons still there. */
  onError?: (error: unknown) => void;
  /** Runs when the question is dropped. */
  onCancel?: () => void;
  /** What a screen reader hears at each turn. */
  busyLabel: string;
  doneLabel: string;
  failedLabel: string;
};

/** A double click ends where it began: its second press confirms nothing. */
const DOUBLE_PRESS = 400;

// The rest are parts of the button's height.
/** How far the swelling of the first pill goes. */
const SWELL = 0.65;
/** Where the second pill comes from, left of the middle for left to right. */
const ORIGIN = 0.06;
/** The radius of the neck while the two still touch. */
const NECK = 0.41;

/** Starts the button in `root`. Returns the teardown. */
export function confirmSplitButton(
  root: HTMLElement,
  read: () => ConfirmSplitWork,
): () => void {
  const slot = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-slot="confirm-split-button-${name}"]`)!;
  const shell = slot<SVGPathElement>("shell");
  const face = slot("face");
  const trigger = slot("trigger");
  const go = slot("go");
  const cancel = slot("cancel");
  const status = slot("status");
  const listening = new AbortController();
  const { signal } = listening;
  let openedAt = 0;
  let sizes = { main: 0, twin: 0, total: 0, height: 0 };

  function draw() {
    const style = getComputedStyle(root);
    const moved = (name: string) =>
      Number(style.getPropertyValue(`--rising-split-${name}`));
    const { main, twin, total, height } = sizes;
    const start = ((total - height) / 2) * (1 - moved("far"));
    const near = moved("near");
    const end = ((total + height) / 2) * (1 - near) + main * near;
    const swell = 1 + 2 * SWELL * (moved("swell") - moved("settle"));
    const size = moved("twin");
    const middle =
      (total / 2 + ORIGIN * height) * (1 - size) + (total - twin / 2) * size;

    const first = { left: start, width: end - start, height: height * swell };
    const second = {
      left: middle - (twin * size) / 2,
      width: twin * size,
      height: height * size,
    };
    const outline = joinedPills(
      first,
      second,
      neckReach(first, second, NECK * height, total - main - twin),
      style.direction === "rtl" ? total : undefined,
    );
    shell.setAttribute("d", outline);
    face.style.clipPath = `path("${outline}")`;
  }

  function show(state: "open" | "busy" | undefined) {
    if (state) root.dataset.state = state;
    else delete root.dataset.state;
    trigger.inert = state !== undefined;
    go.inert = state === undefined;
    cancel.inert = state !== "open";
    go.setAttribute("aria-disabled", String(state === "busy"));
  }

  function open(event: MouseEvent) {
    openedAt = event.timeStamp;
    status.textContent = "";
    show("open");
    // The way back is the safe answer for a key pressed twice.
    cancel.focus({ preventScroll: true });
  }

  function close() {
    const hadFocus = root.contains(document.activeElement);
    show(undefined);
    if (hadFocus) trigger.focus({ preventScroll: true });
  }

  function drop() {
    if (root.dataset.state !== "open") return;
    close();
    read().onCancel?.();
  }

  async function confirm(event: MouseEvent) {
    if (root.dataset.state !== "open") return;
    if (event.timeStamp - openedAt < DOUBLE_PRESS) return;
    const { action, onError, busyLabel, doneLabel, failedLabel } = read();

    try {
      const work = action();
      if (work instanceof Promise) {
        go.focus({ preventScroll: true });
        show("busy");
        status.textContent = busyLabel;
        await work;
      }
      if (signal.aborted) return;
      status.textContent = doneLabel;
      close();
    } catch (error) {
      if (signal.aborted) return;
      status.textContent = failedLabel;
      show("open");
      if (onError) onError(error);
      else reportError(error);
    }
  }

  const measuring = new ResizeObserver(() => {
    sizes = {
      main: go.offsetWidth,
      twin: cancel.offsetWidth,
      total: root.offsetWidth,
      height: go.offsetHeight,
    };
    root.style.setProperty("--main", `${sizes.main}px`);
    root.style.setProperty("--twin", `${sizes.twin}px`);
    draw();
    root.setAttribute("data-ready", "");
  });
  for (const el of [root, go, cancel]) measuring.observe(el);
  const stopDrawing = drawWhileMoving(root, draw);

  trigger.addEventListener("click", open, { signal });
  go.addEventListener("click", (event) => void confirm(event), { signal });
  cancel.addEventListener(
    "click",
    (event) => {
      if (event.timeStamp - openedAt >= DOUBLE_PRESS) drop();
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || root.dataset.state !== "open") return;
      event.preventDefault();
      event.stopPropagation();
      drop();
    },
    { signal },
  );
  root.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && !root.contains(relatedTarget))
        drop();
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    ({ target }) => {
      if (!root.contains(target as Node)) drop();
    },
    { signal },
  );

  return () => {
    listening.abort();
    measuring.disconnect();
    stopDrawing();
    show(undefined);
  };
}
