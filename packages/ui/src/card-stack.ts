// A pile of cards whose top one is thrown off by a swipe or an arrow key, and
// goes to the back. The theme's card-stack.css places a card from its
// --stack-depth, 0 on top. The cards belong to whoever renders them: this
// script moves the top one off and reports it.

import { motionAllowed } from "./motion.ts";
import { swipe } from "./swipe.ts";

export type Throw = "left" | "right";

export type CardStackOptions = {
  onThrow: (direction: Throw) => void;
};

const THROW_MS = 260;
/** How far a drag tilts the card, in degrees for each px, and the most. */
const TILT = 0.05;
const MAX_TILT = 12;

const KEYS: Record<string, Throw> = { ArrowLeft: "left", ArrowRight: "right" };

const topOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>("[data-slot=card-stack-card][data-top]");

function held(x: number): string {
  const tilt = Math.min(Math.max(x * TILT, -MAX_TILT), MAX_TILT);
  return `translateX(${x}px) rotate(${tilt}deg)`;
}

/** Where the card is off the screen, on its way past the root's edge. */
function goneTo(card: HTMLElement, direction: Throw): string {
  const { left, right } = card.getBoundingClientRect();
  const { m41 } = new DOMMatrix(getComputedStyle(card).transform);
  const away =
    direction === "left"
      ? Math.max(-right, -1.5 * card.offsetWidth)
      : Math.min(innerWidth - left, 1.5 * card.offsetWidth);
  return held(m41 + away);
}

/** Runs the pile in `root`. Returns the stop. */
export function cardStack(
  root: HTMLElement,
  options: () => CardStackOptions,
): () => void {
  let flying: Animation | undefined;

  /** Puts the thrown card, unseen, where the new order has it. */
  const land = (card: HTMLElement) => {
    card.style.transform = "";
    card.dataset.thrown = "";
    requestAnimationFrame(() => {
      card.getBoundingClientRect();
      delete card.dataset.thrown;
    });
  };

  const throwOff = async (direction: Throw) => {
    const card = topOf(root);
    if (!card || flying) return;

    if (motionAllowed()) {
      flying = card.animate([{}, { transform: goneTo(card, direction) }], {
        duration: THROW_MS,
        easing: "cubic-bezier(0.3, 0.2, 0.6, 1)",
        fill: "forwards",
      });
      await flying.finished.catch(() => {});
      land(card);
      flying.cancel();
      flying = undefined;
    } else {
      card.style.transform = "";
    }
    if (root.isConnected) options().onThrow(direction);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const direction = KEYS[event.key];
    if (!direction || event.target !== root) return;
    event.preventDefault();
    void throwOff(direction);
  };

  const stopSwipe = swipe(root, {
    directions: () => ["left", "right"],
    threshold: () => root.offsetWidth / 4,
    accepts: (event) =>
      !flying && !!topOf(root)?.contains(event.target as Node),
    onMove: (x) => {
      root.dataset.dragging = "";
      topOf(root)?.style.setProperty("transform", held(x));
    },
    onEnd: (direction) => {
      delete root.dataset.dragging;
      if (direction === "left" || direction === "right") {
        void throwOff(direction);
        return;
      }
      topOf(root)?.style.removeProperty("transform");
    },
  });
  root.addEventListener("keydown", onKeyDown);

  return () => {
    flying?.cancel();
    stopSwipe();
    root.removeEventListener("keydown", onKeyDown);
  };
}
