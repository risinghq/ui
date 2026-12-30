// Runs a <dialog> as a modal window, or as a panel beside a page that stays in
// use. The browser keeps the focus inside, closes on Escape and draws it above
// the page. This adds the press outside, the held page and a way to refuse.

import { swipe, type Direction } from "@risinghq/ui/swipe";

export type DismissReason =
  | "escape-key"
  | "outside-press"
  | "close-press"
  | "swipe";

export type ModalOptions = {
  /** Asks to close. Nothing closes until the owner calls `hide`. */
  onDismiss: (reason: DismissReason) => void;
  /** False leaves the page around it lit and in use. */
  modal?: boolean;
  /** False for a window that holds text a stray press would lose. */
  closeOnOutsidePress?: boolean;
  /** The edge a finger can throw it over. */
  swipeTo?: Direction;
};

export type Modal = {
  show: () => void;
  /** Resolves once the exit motion ends. */
  hide: () => Promise<void>;
  stop: () => void;
};

const locks = new Set<HTMLElement>();

/** Holds the page still. No backdrop covers the room a page keeps for its
 * scrollbar, so padding takes the place of it, or the page would shift. */
function lockScroll(owner: HTMLElement) {
  // `clientWidth` would count a gutter as room for the page.
  const { style, offsetWidth } = document.documentElement;
  const scrollbar = innerWidth - offsetWidth;
  if (!locks.size && scrollbar) {
    style.scrollbarGutter = "auto";
    style.paddingInlineEnd = `${scrollbar}px`;
  }

  locks.add(owner);
  style.overflow = "hidden";
}

function unlockScroll(owner: HTMLElement) {
  if (!locks.delete(owner) || locks.size) return;
  const { style } = document.documentElement;
  for (const name of ["overflow", "scrollbar-gutter", "padding-inline-end"])
    style.removeProperty(name);
}

/** A press on the backdrop is a press on the dialog, outside its box. */
function isOutside(dialog: HTMLElement, event: MouseEvent) {
  if (event.target !== dialog) return false;
  const box = dialog.getBoundingClientRect();
  const { clientX: x, clientY: y } = event;
  return x < box.left || x > box.right || y < box.top || y > box.bottom;
}

const isShown = (dialog: HTMLDialogElement) =>
  dialog.open || dialog.matches(":popover-open");

/** The dialog follows the finger, and its backdrop clears on the way. Dropping
 * the inline styles lets the stylesheet finish from where the finger let go. */
function throwAway(
  dialog: HTMLDialogElement,
  to: Direction,
  read: () => ModalOptions,
) {
  const isVertical = to === "up" || to === "down";
  const sign = to === "up" || to === "left" ? -1 : 1;
  const size = () => (isVertical ? dialog.offsetHeight : dialog.offsetWidth);

  return swipe(dialog, {
    directions: () => [to],
    threshold: () => size() * 0.4,
    // A mouse selects text.
    accepts: (event) =>
      event.pointerType !== "mouse" &&
      !(event.target as Element).closest("input, textarea, select"),
    onMove(x, y) {
      // It never leaves its edge the other way.
      const moved = Math.max(0, sign * (isVertical ? y : x));
      const axis = isVertical ? "Y" : "X";
      dialog.dataset.swiping = "";
      dialog.style.transform = `translate${axis}(${sign * moved}px)`;
      dialog.style.setProperty("--swiped", String(moved / size()));
    },
    onEnd(way) {
      delete dialog.dataset.swiping;
      dialog.style.removeProperty("transform");
      dialog.style.removeProperty("--swiped");
      if (way) read().onDismiss("swipe");
    },
  });
}

export function modal(
  dialog: HTMLDialogElement,
  read: () => ModalOptions,
): Modal {
  const events = new AbortController();
  const { signal } = events;
  const isModal = () => read().modal !== false;
  const { swipeTo } = read();
  const stopSwipe = swipeTo && throwAway(dialog, swipeTo, read);
  let isPressOutside = false;
  let opener: Element | null = null;

  /** A touch keyboard that opens unasked hides half the window. */
  function placeFocus() {
    const isTouch = matchMedia("(pointer: coarse)").matches;
    if (isModal() && !isTouch) return;
    if (dialog.querySelector("[autofocus], [data-autofocus]")) return;
    dialog.tabIndex = -1;
    dialog.focus({ preventScroll: true });
  }

  function show() {
    if (isShown(dialog)) return;
    opener = document.activeElement;
    if (isModal()) {
      dialog.removeAttribute("popover");
      dialog.showModal();
      lockScroll(dialog);
    } else {
      dialog.popover = "manual";
      dialog.showPopover();
    }
    placeFocus();
  }

  function close() {
    unlockScroll(dialog);
    if (dialog.open) return dialog.close();
    if (!dialog.matches(":popover-open")) return;

    const hadFocus = dialog.contains(document.activeElement);
    dialog.hidePopover();
    if (hadFocus && opener instanceof HTMLElement) opener.focus();
  }

  async function hide() {
    close();
    const motion = dialog.getAnimations();
    await Promise.allSettled(motion.map(({ finished }) => finished));
  }

  // A file input inside sends a `cancel` of its own.
  dialog.addEventListener(
    "cancel",
    (event) => {
      if (event.target !== dialog) return;
      event.preventDefault();
      read().onDismiss("escape-key");
    },
    { signal },
  );
  dialog.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || isModal() || event.defaultPrevented) return;
      event.preventDefault();
      read().onDismiss("escape-key");
    },
    { signal },
  );
  // A form with method="dialog", or a second Escape the browser does not let a
  // page refuse.
  dialog.addEventListener(
    "close",
    (event) => {
      if (event.target !== dialog || !locks.has(dialog)) return;
      unlockScroll(dialog);
      read().onDismiss("close-press");
    },
    { signal },
  );
  dialog.addEventListener(
    "pointerdown",
    (event) => {
      isPressOutside = isOutside(dialog, event);
    },
    { signal },
  );
  dialog.addEventListener(
    "click",
    (event) => {
      if (event.defaultPrevented) return;
      const target = event.target as Element;
      const button = target.closest(
        '[data-slot="dialog-close"], [data-slot="drawer-close"]',
      );
      if (button?.closest("dialog") === dialog) {
        // React and Solid run a click handler at the root, after this one.
        setTimeout(() => {
          if (!event.defaultPrevented) read().onDismiss("close-press");
        });
        return;
      }

      const { closeOnOutsidePress = true } = read();
      if (closeOnOutsidePress && isPressOutside && isOutside(dialog, event))
        read().onDismiss("outside-press");
    },
    { signal },
  );

  return {
    show,
    hide,
    stop() {
      events.abort();
      stopSwipe?.();
      close();
    },
  };
}

export type PresentModal = {
  sync: (isOpen: boolean) => void;
  stop: () => void;
};

/** A modal for an owner that keeps the dialog on the page only while it is
 * open or on its way out, which `onPresent` reports. */
export function presentModal(
  dialog: HTMLDialogElement,
  read: () => ModalOptions,
  onPresent: (isPresent: boolean) => void,
): PresentModal {
  const { show, hide, stop } = modal(dialog, read);
  let isWanted = false;

  async function leave() {
    await hide();
    if (!isWanted) onPresent(false);
  }

  return {
    sync(isOpen) {
      if (isOpen === isWanted) return;
      isWanted = isOpen;
      if (!isOpen) return void leave();
      onPresent(true);
      show();
    },
    stop,
  };
}
