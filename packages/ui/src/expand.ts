// A view that grows out of the element it was opened from, and goes back into
// it. The view is laid out at its full size the whole time: a clip opens over
// it, so its text never reflows, and its picture keeps to the middle of the
// clip.
//
// The markup is a <dialog>, which the modal of the kit runs:
//   [data-slot="expand-picture"]  optional, the picture that fills the view
//   [data-arrive]                 comes when the view is nearly open, and goes
//                                 before the closing clip would cut it
// The owner sets data-open on the dialog, and takes it off when `onDismiss`
// asks for it. The dialog gets data-moving while it opens and closes.

import { modal, type DismissReason } from "./modal.ts";
import { motionAllowed } from "./motion.ts";

export type ExpandWork = {
  /** What the view grows out of. Read again as it closes, since the page may
   * show another by then. Without one the view fades. */
  from: () => Element | null | undefined;
  /** What the view covers. Defaults to the window. */
  within?: () => Element | null | undefined;
  onDismiss: (reason: DismissReason) => void;
};

const OPEN_MS = 500;
const CLOSE_MS = 380;
const SWAP_MS = 120;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const ARRIVE = { delay: 180, duration: 220 };
const LEAVE = { duration: 100 };

type Pose = { clip: string; picture: string };

/** The clip and the picture's place that put the view over `el`. */
function poseOver(el: Element, view: DOMRect): Pose {
  const box = el.getBoundingClientRect();
  const sides = [
    box.top - view.top,
    view.right - box.right,
    view.bottom - box.bottom,
    box.left - view.left,
  ].map((side) => `${side}px`);
  const x = box.left + box.width / 2 - view.left - view.width / 2;
  const y = box.top + box.height / 2 - view.top - view.height / 2;
  const scale = Math.max(box.width / view.width, box.height / view.height);

  return {
    clip: `inset(${sides.join(" ")} round ${getComputedStyle(el).borderRadius})`,
    picture: `translate(${x}px, ${y}px) scale(${scale})`,
  };
}

/** Runs the view. Returns the teardown. */
export function expand(
  dialog: HTMLDialogElement,
  read: () => ExpandWork,
): () => void {
  const picture = dialog.querySelector<HTMLElement>(
    '[data-slot="expand-picture"]',
  );
  const view = modal(dialog, () => ({
    onDismiss: (reason) => read().onDismiss(reason),
  }));
  let moves: Animation[] = [];
  let fades: Animation[] = [];

  /** Lays the view over what it covers. The dialog itself is in the top layer,
   * so a box around it could not hold it. */
  function place() {
    const box = read().within?.()?.getBoundingClientRect();
    const sides = box && {
      left: `${box.left}px`,
      top: `${box.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    };
    for (const side of ["left", "top", "width", "height"] as const)
      dialog.style[side] = sides?.[side] ?? "";
  }

  /** Where the view is now, halfway through a move or at rest. */
  function current(): Pose {
    const { clipPath, borderRadius } = getComputedStyle(dialog);
    const transform = picture && getComputedStyle(picture).transform;
    return {
      clip: clipPath === "none" ? `inset(0px round ${borderRadius})` : clipPath,
      picture: !transform || transform === "none" ? "none" : transform,
    };
  }

  /** Resolves true once at `to`, or false when another move took over. */
  async function move(from: Pose, to: Pose, duration: number) {
    const timing = { duration, easing: EASE, fill: "both" } as const;
    stopMoves();
    dialog.dataset.moving = "";
    moves = [
      dialog.animate([{ clipPath: from.clip }, { clipPath: to.clip }], timing),
    ];
    if (picture)
      moves.push(
        picture.animate(
          [{ transform: from.picture }, { transform: to.picture }],
          timing,
        ),
      );

    const mine = moves;
    await Promise.allSettled(mine.map(({ finished }) => finished));
    return moves === mine;
  }

  function stopMoves() {
    for (const one of moves) one.cancel();
    moves = [];
    delete dialog.dataset.moving;
  }

  /** Fades what is over the picture, from `start` or from how it is now. */
  function fadeText(start: number | undefined, end: number, timing: object) {
    const texts = [...dialog.querySelectorAll("[data-arrive]")];
    const starts = texts.map((text) => start ?? getComputedStyle(text).opacity);
    stopFades();
    fades = texts.map((text, index) =>
      text.animate([{ opacity: starts[index]! }, { opacity: end }], {
        ...timing,
        fill: end ? "backwards" : "both",
      }),
    );
  }

  function stopFades() {
    for (const one of fades) one.cancel();
    fades = [];
  }

  async function open() {
    const wasShown = dialog.open;
    const now = wasShown ? current() : undefined;
    place();
    view.show();
    dialog.inert = false;
    const from = read().from();
    if (!motionAllowed()) {
      stopFades();
      stopMoves();
      return;
    }

    fadeText(wasShown ? undefined : 0, 1, ARRIVE);
    if (!now && !from) {
      dialog.animate([{ opacity: 0 }, { opacity: 1 }], ARRIVE.duration);
      return;
    }

    const start = now ?? poseOver(from!, dialog.getBoundingClientRect());
    const { borderRadius } = getComputedStyle(dialog);
    const rest = { clip: `inset(0px round ${borderRadius})`, picture: "none" };
    if (await move(start, rest, OPEN_MS)) stopMoves();
  }

  async function close() {
    if (!dialog.open) return;
    const from = read().from();
    dialog.inert = true;

    if (motionAllowed()) {
      const full = dialog.getBoundingClientRect();
      if (from) fadeText(undefined, 0, LEAVE);
      if (from && !(await move(current(), poseOver(from, full), CLOSE_MS)))
        return;
      const swap = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: SWAP_MS,
        fill: "forwards",
      });
      await swap.finished.catch(() => {});
      swap.cancel();
      // Opened again while it faded.
      if (dialog.dataset.open !== undefined) return;
    }

    stopMoves();
    await view.hide();
    stopFades();
  }

  const update = () =>
    dialog.dataset.open === undefined ? void close() : void open();
  const watch = new MutationObserver(update);
  watch.observe(dialog, { attributeFilter: ["data-open"] });
  addEventListener("resize", place);
  if (dialog.dataset.open !== undefined) update();

  return () => {
    watch.disconnect();
    removeEventListener("resize", place);
    stopMoves();
    stopFades();
    view.stop();
  };
}
