// A panel anchored to its trigger, on the native popover attribute: one a press
// opens, and one the pointer or the focus opens by resting on the trigger. The
// stylesheet places it with CSS anchors.

type Side = "top" | "right" | "bottom" | "left";

/** The gap to the trigger and to the window's edge, for a browser with no CSS
 * anchors. */
const GAP = 8;

const isOpen = (popup: HTMLElement) => popup.matches(":popover-open");

const clamp = (value: number, size: number, room: number) =>
  Math.max(GAP, Math.min(value, room - size - GAP));

/** Does by hand what `position-area` does, once, for a browser without it. */
export function place(trigger: HTMLElement, popup: HTMLElement) {
  if (CSS.supports("position-area", "bottom")) return;

  const anchor = trigger.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const centreX = anchor.left + (anchor.width - width) / 2;
  const centreY = anchor.top + (anchor.height - height) / 2;
  const [left, top] = {
    top: [centreX, anchor.top - height - GAP],
    bottom: [centreX, anchor.bottom + GAP],
    left: [anchor.left - width - GAP, centreY],
    right: [anchor.right + GAP, centreY],
  }[(popup.dataset.side as Side | undefined) ?? "bottom"] as [number, number];
  const isMirrored = getComputedStyle(popup).direction === "rtl";
  const { align } = popup.dataset;
  const isAtLeft = align === (isMirrored ? "end" : "start");
  const edgeX = isAtLeft ? anchor.left : anchor.right - width;
  const x = align ? edgeX : left;

  Object.assign(popup.style, {
    margin: "0",
    left: `${clamp(x, width, innerWidth)}px`,
    top: `${clamp(top, height, innerHeight)}px`,
  });
}

export type PressPopup = {
  /** Shows or hides it to match a state its owner holds. */
  sync: (open: boolean) => void;
  stop: () => void;
};

/**
 * `popup` has `popover` and the trigger names it in `popovertarget`, so the
 * browser opens it, closes it on Escape or a press outside and returns the
 * focus, before any script runs too. This takes the focus in, closes it when
 * the focus leaves and reports each change.
 */
export function pressPopup(
  trigger: HTMLElement,
  popup: HTMLElement,
  onChange: (open: boolean) => void,
): PressPopup {
  const events = new AbortController();
  const { signal } = events;

  function enter() {
    place(trigger, popup);
    // The event comes late: a quick Tab may have entered already.
    if (popup.contains(document.activeElement)) return;
    const first = popup.querySelector<HTMLElement>("[autofocus]") ?? popup;
    first.focus({ preventScroll: true });
  }

  popup.addEventListener(
    "toggle",
    (event) => {
      if (event.target !== popup) return;
      const open = event.newState === "open";
      if (open) enter();
      onChange(open);
    },
    { signal },
  );
  popup.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      const to = relatedTarget as Node | null;
      if (to && to !== trigger && !popup.contains(to)) popup.hidePopover();
    },
    { signal },
  );

  return {
    sync(open) {
      if (open !== isOpen(popup)) popup.togglePopover(open);
    },
    stop: () => events.abort(),
  };
}

export type RestOptions = {
  /** Ms the pointer rests on the trigger first. */
  delay: number;
  /** Ms it may be off both before the panel goes. */
  closeDelay: number;
  disabled?: boolean;
};

/** For this many ms after one closes, the next opens at once. */
const WARM = 300;

let lastClosed = -Infinity;

/** Opens `popup`, a `popover="manual"`, while the pointer rests on, or the
 * keyboard focus is on, its trigger. */
export function restPopup(
  trigger: HTMLElement,
  popup: HTMLElement,
  read: () => RestOptions,
): () => void {
  const events = new AbortController();
  const { signal } = events;
  let timer: ReturnType<typeof setTimeout> | undefined;

  function show() {
    clearTimeout(timer);
    if (isOpen(popup) || read().disabled) return;
    popup.showPopover();
    place(trigger, popup);
  }

  function hide() {
    clearTimeout(timer);
    if (!isOpen(popup)) return;
    popup.hidePopover();
    lastClosed = performance.now();
  }

  function after(ms: number, run: () => void) {
    clearTimeout(timer);
    timer = setTimeout(run, ms);
  }

  function approach(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const isWarm = performance.now() - lastClosed < WARM;
    after(isWarm ? 0 : read().delay, show);
  }

  const leave = () => after(read().closeDelay, hide);

  function escape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !isOpen(popup)) return;
    // Or the dialog around it would close too.
    event.preventDefault();
    hide();
  }

  trigger.addEventListener("pointerenter", approach, { signal });
  trigger.addEventListener("pointerleave", leave, { signal });
  trigger.addEventListener("pointerdown", hide, { signal });
  trigger.addEventListener("click", hide, { signal });
  trigger.addEventListener(
    "focus",
    () => trigger.matches(":focus-visible") && show(),
    { signal },
  );
  trigger.addEventListener("blur", leave, { signal });
  popup.addEventListener("pointerenter", () => clearTimeout(timer), { signal });
  popup.addEventListener("pointerleave", leave, { signal });
  popup.addEventListener("focusin", () => clearTimeout(timer), { signal });
  popup.addEventListener("focusout", leave, { signal });
  document.addEventListener("keydown", escape, { signal, capture: true });

  return () => {
    clearTimeout(timer);
    events.abort();
  };
}
