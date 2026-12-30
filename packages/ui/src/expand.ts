// A view that grows out of the element it was opened from, and goes back into
// it. The view is laid out at its full size the whole time: a clip opens over
// it, so its text never reflows, and its picture keeps to the middle of the
// clip.
//
// The markup is a <dialog>, which the modal of the kit runs:
//   [data-slot="expand-picture"]  optional, the picture that fills the view
//   [data-arrive]                 comes when the view is nearly open, or after
//                                 the milliseconds it names. It stays on while
//                                 the view closes over it
// The owner sets data-open on the dialog, and takes it off when `onDismiss`
// asks for it. The dialog gets data-moving while it opens and closes.

import { milliseconds } from "./css-time.ts";
import { insideModal } from "./inside-modal.ts";
import { modal, type DismissReason } from "./modal.ts";
import { motionAllowed } from "./motion.ts";

export type ExpandWork = {
  /** What the view grows out of. Read again as it closes, since the page may
   * show another by then. Without one the view fades. */
  from: () => Element | null | undefined;
  /** Covers the box around it rather than the window. The box needs a
   * position. */
  inside?: boolean;
  onDismiss: (reason: DismissReason) => void;
};

const OPEN = { duration: 600, easing: "cubic-bezier(0.17, 1, 0.19, 0.98)" };
const CLOSE = { duration: 333, easing: "cubic-bezier(0.16, 0.87, 0.28, 1)" };
const SWAP_MS = 120;
const ARRIVE = { delay: 180, duration: 180 };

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
  const run = read().inside ? insideModal : modal;
  const view = run(dialog, () => ({
    onDismiss: (reason) => read().onDismiss(reason),
  }));
  let moves: Animation[] = [];
  let fades: Animation[] = [];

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
  async function move(from: Pose, to: Pose, pace: typeof OPEN) {
    const timing = { ...pace, fill: "both" } as const;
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

  /** Fades in what arrives. */
  function fadeIn() {
    const texts = [...dialog.querySelectorAll<HTMLElement>("[data-arrive]")];
    stopFades();
    fades = texts.map((text) =>
      text.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: ARRIVE.duration,
        delay: Number(text.dataset.arrive) || ARRIVE.delay,
        fill: "backwards",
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
    view.show();
    dialog.inert = false;
    const from = read().from();
    if (!motionAllowed()) {
      stopFades();
      stopMoves();
      return;
    }

    // Turned around while it closed, it still has its words.
    if (!wasShown) fadeIn();
    if (!now && !from) {
      dialog.animate([{ opacity: 0 }, { opacity: 1 }], ARRIVE.duration);
      return;
    }

    const start = now ?? poseOver(from!, dialog.getBoundingClientRect());
    const { borderRadius } = getComputedStyle(dialog);
    const rest = { clip: `inset(0px round ${borderRadius})`, picture: "none" };
    if (await move(start, rest, OPEN)) stopMoves();
  }

  async function close() {
    if (!dialog.open) return;
    const from = read().from();
    dialog.inert = true;

    if (motionAllowed()) {
      const full = dialog.getBoundingClientRect();
      if (from && !(await move(current(), poseOver(from, full), CLOSE))) return;
      const asked = getComputedStyle(dialog).getPropertyValue("--expand-swap");
      const swap = dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: asked ? milliseconds(asked) : SWAP_MS,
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
  if (dialog.dataset.open !== undefined) update();

  return () => {
    watch.disconnect();
    stopMoves();
    stopFades();
    view.stop();
  };
}
