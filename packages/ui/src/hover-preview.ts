// One card that shows a picture of the item under the pointer, and glides from
// item to item. The theme's hover-preview.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="hover-preview-item"]     a button or a link, one per item
//   [data-slot="hover-preview-card"]     lies over the items, unseen by them
//     [data-slot="hover-preview-face"]     dips as the pictures change
//       [data-slot="hover-preview-picture"]  one per item, in the same order
// The root gets --x and --y, the middle of the item's near edge, and data-open.
// The shown item and its picture get data-active. The card gets data-below
// where there is no room above, and data-held while it is put down unseen.

import { milliseconds } from "./css-time.ts";
import { motionAllowed } from "./motion.ts";

/** How long the card waits for the next item once the pointer is off one. */
const PATIENCE = 140;

/** The least room between the card and the edge of the window, in px. */
const MARGIN = 8;

/** The part of a dip after which the card is at its faintest. */
const FAINTEST = 0.38;

/** Runs the card in `root`. Returns the teardown. */
export function hoverPreview(root: HTMLElement): () => void {
  const card = root.querySelector<HTMLElement>(
    '[data-slot="hover-preview-card"]',
  )!;
  const face = card.querySelector<HTMLElement>(
    '[data-slot="hover-preview-face"]',
  )!;
  const listening = new AbortController();
  const options = { signal: listening.signal };
  let shown: HTMLElement | undefined;
  /** The item under the pointer, or the last one a finger pressed. */
  let pointed: HTMLElement | undefined;
  let leaving: ReturnType<typeof setTimeout> | undefined;
  let dip: Animation | undefined;

  const items = () => [
    ...root.querySelectorAll<HTMLElement>('[data-slot="hover-preview-item"]'),
  ];
  const itemOf = (target: EventTarget | null) =>
    (target as Element | null)?.closest<HTMLElement>(
      '[data-slot="hover-preview-item"]',
    ) ?? undefined;

  /** Puts the card at `item`, inside the window. Transforms are left out: an
   * item grows as it is shown. */
  function place(item: HTMLElement) {
    const frame = root.getBoundingClientRect();
    const half = card.offsetWidth / 2;
    const middle = frame.left + item.offsetLeft + item.offsetWidth / 2;
    const most = document.documentElement.clientWidth - MARGIN - half;
    const x = Math.max(Math.min(middle, most), MARGIN + half) - frame.left;

    const isBelow = frame.top + item.offsetTop - card.offsetHeight < 0;
    const y = item.offsetTop + (isBelow ? item.offsetHeight : 0);
    card.toggleAttribute("data-below", isBelow);
    root.style.setProperty("--x", `${x}px`);
    root.style.setProperty("--y", `${y}px`);
  }

  /** The card goes small and faint on its way, from however it looks now. */
  function sink() {
    const style = getComputedStyle(face);
    const now = { opacity: style.opacity, scale: style.scale };
    dip?.cancel();
    if (!motionAllowed()) return;
    const faint = {
      opacity: style.getPropertyValue("--_faint"),
      scale: style.getPropertyValue("--_small"),
      offset: FAINTEST,
      easing: "ease-out",
    };
    dip = face.animate([{ ...now, easing: "ease-in" }, faint, {}], {
      duration: milliseconds(style.getPropertyValue("--_dip")),
    });
  }

  function show(item: HTMLElement) {
    clearTimeout(leaving);
    if (item === shown) return;
    const wasOpen = "open" in root.dataset;
    const index = items().indexOf(item);

    shown = item;
    items().forEach((one) => one.toggleAttribute("data-active", one === item));
    [...face.children].forEach((picture, i) =>
      picture.toggleAttribute("data-active", i === index),
    );
    card.toggleAttribute("data-held", !wasOpen);
    place(item);
    if (wasOpen) sink();
    else void card.offsetWidth;
    card.removeAttribute("data-held");
    root.setAttribute("data-open", "");
  }

  function hide() {
    clearTimeout(leaving);
    shown?.removeAttribute("data-active");
    shown = undefined;
    pointed = undefined;
    root.removeAttribute("data-open");
  }

  /** The item that keeps the card without a pointer. */
  const focused = () => {
    const item = itemOf(document.activeElement);
    return item && root.contains(item) && item.matches(":focus-visible")
      ? item
      : undefined;
  };

  /** Waits, then shows the item still pointed at or focused, if any. */
  function settle() {
    clearTimeout(leaving);
    leaving = setTimeout(() => {
      const item = pointed ?? focused();
      if (item) show(item);
      else hide();
    }, PATIENCE);
  }

  function point(item: HTMLElement | undefined) {
    pointed = item;
    if (item) show(item);
    else settle();
  }

  // A finger has no hover: its press shows the card, until the next elsewhere.
  function press(event: PointerEvent) {
    const item = itemOf(event.target);
    if (item && root.contains(item)) point(item);
    else hide();
  }

  root.addEventListener(
    "pointerover",
    (event) => event.pointerType !== "touch" && point(itemOf(event.target)),
    options,
  );
  root.addEventListener(
    "pointerleave",
    (event) => event.pointerType !== "touch" && point(undefined),
    options,
  );
  root.addEventListener(
    "focusin",
    () => {
      const item = focused();
      if (item) show(item);
    },
    options,
  );
  root.addEventListener("focusout", settle, options);
  document.addEventListener("pointerdown", press, options);
  document.addEventListener(
    "keydown",
    (event) => event.key === "Escape" && hide(),
    options,
  );
  const resizing = new ResizeObserver(() => shown && place(shown));
  resizing.observe(root);

  return () => {
    listening.abort();
    resizing.disconnect();
    dip?.cancel();
    hide();
  };
}
