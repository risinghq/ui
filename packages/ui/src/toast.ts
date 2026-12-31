// Short messages in a stack at the edge of the window. `toast()` adds one from
// anywhere; `toastRegion()` puts the stack on the page. The region keeps itself
// above an open dialog, which makes the rest of the page inert.

import { announce, topmostHome } from "@risinghq/ui/announce";
import { swipe, type Direction } from "@risinghq/ui/swipe";
import { ENGLISH, type Words } from "@risinghq/ui/words";

export type ToastType =
  | "default"
  | "success"
  | "info"
  | "warning"
  | "error"
  | "loading";

export type ToastAction = {
  label: string;
  /** Makes the action a link. */
  href?: string;
  /** The button is pending, and the toast stays, until a promise this returns
   * settles. */
  onAction?: () => unknown;
  /** False keeps the toast after the press. */
  dismiss?: boolean;
};

export type ToastOptions = {
  /** A toast with the id of one on screen takes its place. */
  id?: string;
  title?: string | Node;
  description?: string | Node;
  type?: ToastType;
  /** Ms on screen, 5000 by default. One with an action, or that is loading,
   * stays until it is closed. */
  duration?: number;
  action?: ToastAction;
  /** False leaves out the close button and the swipe. */
  dismissible?: boolean;
  onDismiss?: () => void;
};

export type RegionOptions = {
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  /** What a screen reader calls the stack and the close buttons. */
  words?: Pick<Words, "notifications" | "dismiss">;
};

type Toast = {
  id: string;
  options: ToastOptions;
  element: HTMLLIElement;
  height: number;
  /** Ms left when its clock last stopped. */
  remaining: number;
  startedAt?: number;
  timer?: ReturnType<typeof setTimeout>;
  stopSwipe?: () => void;
};

const DURATION = 5000;

/** Older ones wait behind these. */
const MAX_VISIBLE = 3;

const SWIPE_DISTANCE = 40;

/** Newest first. */
let toasts: Toast[] = [];
let region: HTMLElement | undefined;
let closeLabel = ENGLISH.dismiss;
let isPaused = false;
let count = 0;

/** The slot is written whole at each call, so the build sees which are used. */
type SlotAttribute = { "data-slot": string };

function part<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: SlotAttribute,
) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes))
    element.setAttribute(name, value);
  return element;
}

function button(slot: SlotAttribute, press: () => void) {
  const element = part("button", slot);
  element.type = "button";
  element.addEventListener("click", press);
  return element;
}

function link(slot: SlotAttribute, href: string, press: () => void) {
  const element = part("a", slot);
  element.href = href;
  element.addEventListener("click", press);
  return element;
}

const durationOf = ({ duration, type, action }: ToastOptions) =>
  duration ?? (type === "loading" || action ? Infinity : DURATION);

const listOf = (host: HTMLElement) => host.firstElementChild as HTMLElement;

// The clock

function stopClock(toast: Toast) {
  if (toast.startedAt === undefined) return;
  clearTimeout(toast.timer);
  toast.remaining -= performance.now() - toast.startedAt;
  toast.startedAt = undefined;
}

function startClock(toast: Toast) {
  if (isPaused || !region || toast.startedAt !== undefined) return;
  // A timer cannot hold Infinity.
  if (!Number.isFinite(toast.remaining)) return;
  toast.startedAt = performance.now();
  toast.timer = setTimeout(() => dismiss(toast.id), toast.remaining);
}

/** Time to read stops while someone points at the stack, is in it, or is not
 * looking at the page. */
function updateClocks(host: HTMLElement) {
  const isRead = host.matches(":hover, :focus-within");
  isPaused = isRead || document.hidden || !document.hasFocus();
  toasts.forEach(isPaused ? stopClock : startClock);
  host.toggleAttribute("data-expanded", isRead);
  for (const { element } of toasts)
    element.toggleAttribute("data-expanded", isRead);
}

// The stack

function measure(toast: Toast) {
  const { style } = toast.element;
  style.transition = "none";
  style.height = "auto";
  toast.height = toast.element.offsetHeight;
  style.removeProperty("height");
  style.setProperty("--toast-height", `${toast.height}px`);
  void toast.element.offsetHeight;
  style.removeProperty("transition");
}

function layOut(host: HTMLElement) {
  let offset = 0;
  toasts.forEach(({ element, height }, index) => {
    const isLimited = index >= MAX_VISIBLE;
    element.style.setProperty("--toast-index", String(index));
    element.style.setProperty("--toast-offset", `${offset}px`);
    element.toggleAttribute("data-front", index === 0);
    element.toggleAttribute("data-limited", isLimited);
    element.inert = isLimited;
    if (!isLimited) offset += height;
  });

  const front = toasts[0]?.height ?? 0;
  const shown = Math.min(toasts.length, MAX_VISIBLE);
  host.style.setProperty("--toast-front-height", `${front}px`);
  host.style.setProperty("--toast-stack-height", `${offset}px`);
  host.style.setProperty("--toast-count", String(shown));
}

/** Puts the region where it can be used and seen: in the topmost modal. */
function settle(host: HTMLElement) {
  const home = topmostHome();
  if (host.parentElement !== home) home.appendChild(host);
  if (toasts.length && !host.matches(":popover-open")) host.showPopover();
  // The dialog may leave the page, and the region with it.
  if (home !== document.body)
    home.addEventListener("close", () => region === host && settle(host), {
      once: true,
    });
}

function enter(toast: Toast, host: HTMLElement) {
  toast.element.dataset.startingStyle = "";
  const list = listOf(host);
  list.insertBefore(toast.element, list.firstChild);
  settle(host);
  measure(toast);
  layOut(host);
  void toast.element.offsetHeight;
  delete toast.element.dataset.startingStyle;
}

async function leave({ element }: Toast, host: HTMLElement) {
  element.dataset.endingStyle = "";
  element.inert = true;
  const motion = element.getAnimations().map(({ finished }) => finished);
  await Promise.allSettled(motion);
  element.remove();
  if (!listOf(host).childElementCount && host.isConnected) host.hidePopover();
}

// One toast

async function act(control: HTMLElement, id: string, action: ToastAction) {
  if (control.ariaBusy) return;
  control.ariaBusy = "true";
  control.dataset.pending = "";
  try {
    await action.onAction?.();
    if (action.dismiss !== false) dismiss(id);
  } finally {
    control.ariaBusy = null;
    delete control.dataset.pending;
  }
}

function fill({ id, element, options }: Toast) {
  const { title, description, type, action, dismissible } = options;
  const labels = part("div", { "data-slot": "toast-labels" });
  if (title)
    labels
      .appendChild(part("div", { "data-slot": "toast-title" }))
      .replaceChildren(title);
  if (description)
    labels
      .appendChild(part("div", { "data-slot": "toast-description" }))
      .replaceChildren(description);
  element.dataset.type = type ?? "default";
  element.replaceChildren(labels);

  if (action) {
    const press = () => act(control, id, action);
    const control: HTMLElement = action.href
      ? link({ "data-slot": "toast-action" }, action.href, press)
      : button({ "data-slot": "toast-action" }, press);
    control.replaceChildren(action.label);
    element.appendChild(control);
  }
  if (dismissible !== false) {
    const close = button({ "data-slot": "toast-close" }, () => dismiss(id));
    close.ariaLabel = closeLabel;
    element.appendChild(close);
  }
}

/** The edges near the stack, which a swipe can throw a toast over. */
function waysOut({ dataset }: HTMLElement): Direction[] {
  const isRtl = getComputedStyle(document.documentElement).direction === "rtl";
  const isRight = (dataset.align === "start") === isRtl;
  const ways: Direction[] = [dataset.side === "top" ? "up" : "down"];
  if (dataset.align !== "center") ways.push(isRight ? "right" : "left");
  return ways;
}

function throwAway(toast: Toast) {
  const { element } = toast;
  return swipe(element, {
    directions: () =>
      region && toast.options.dismissible !== false ? waysOut(region) : [],
    threshold: () => SWIPE_DISTANCE,
    onMove(x, y) {
      element.dataset.swiping = "";
      element.style.setProperty("--toast-swipe-x", `${x}px`);
      element.style.setProperty("--toast-swipe-y", `${y}px`);
    },
    onEnd(way) {
      delete element.dataset.swiping;
      if (way) {
        element.dataset.swipeDirection = way;
        return dismiss(toast.id);
      }
      element.style.removeProperty("--toast-swipe-x");
      element.style.removeProperty("--toast-swipe-y");
    },
  });
}

function create(id: string, options: ToastOptions): Toast {
  const element = part("li", { "data-slot": "toast" });
  element.tabIndex = 0;
  const toast: Toast = { id, options, element, height: 0, remaining: 0 };
  element.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (toast.options.dismissible === false) return;
    // Or the dialog around the region would close too.
    event.preventDefault();
    event.stopPropagation();
    dismiss(id);
  });
  toast.stopSwipe = throwAway(toast);
  return toast;
}

const spoken = (toast: Toast) =>
  [...toast.element.firstElementChild!.children]
    .map(({ textContent }) => textContent)
    .join(". ");

function show(options: ToastOptions): string {
  const id = options.id ?? `toast-${++count}`;
  const known = toasts.find((toast) => toast.id === id);
  const toast = known ?? create(id, options);
  if (!known) toasts.unshift(toast);

  stopClock(toast);
  toast.options = options;
  toast.remaining = durationOf(options);
  fill(toast);
  if (!region) return id;

  if (known) {
    measure(toast);
    layOut(region);
  } else {
    enter(toast, region);
  }
  updateClocks(region);
  announce(spoken(toast), options.type === "error" ? "alert" : "status");
  return id;
}

/** Closes one toast, or all of them. */
function dismiss(id?: string): void {
  if (id === undefined) return toasts.map((t) => t.id).forEach(dismiss);

  const toast = toasts.find((candidate) => candidate.id === id);
  if (!toast) return;
  const hadFocus = toast.element.contains(document.activeElement);
  stopClock(toast);
  toast.stopSwipe?.();
  toasts = toasts.filter((candidate) => candidate !== toast);
  toast.options.onDismiss?.();

  if (region) {
    void leave(toast, region);
    layOut(region);
    if (hadFocus) (toasts[0]?.element ?? cameFrom)?.focus();
    updateClocks(region);
  }
}

// The page

/** Where the focus was before it went to the stack. */
let cameFrom: HTMLElement | undefined;

/** F6 goes from the page to the newest toast and back. */
function jump(event: KeyboardEvent, host: HTMLElement) {
  if (event.key !== "F6" || !toasts.length) return;
  event.preventDefault();
  if (host.contains(document.activeElement)) return cameFrom?.focus();
  toasts[0]!.element.focus();
}

/** Shows the toasts on the page until the returned function is called. A toast
 * added before then waits. */
export function toastRegion({
  side = "bottom",
  align = "end",
  words = ENGLISH,
}: RegionOptions = {}): () => void {
  closeLabel = words.dismiss;
  const host = part("section", { "data-slot": "toast-region" });
  host.appendChild(part("ol", { "data-slot": "toast-list" }));
  host.popover = "manual";
  host.ariaLabel = words.notifications;
  Object.assign(host.dataset, { side, align });
  document.body.appendChild(host);
  region = host;

  const events = new AbortController();
  const { signal } = events;
  const update = () => updateClocks(host);
  host.addEventListener("pointerenter", update, { signal });
  host.addEventListener("pointerleave", update, { signal });
  host.addEventListener(
    "focusin",
    ({ relatedTarget }) => {
      const isInside = host.contains(relatedTarget as Node | null);
      if (!isInside) cameFrom = (relatedTarget as HTMLElement) ?? undefined;
      update();
    },
    { signal },
  );
  // The focus is still in the region while it leaves.
  host.addEventListener("focusout", () => setTimeout(update), { signal });
  document.addEventListener("visibilitychange", update, { signal });
  addEventListener("focus", update, { signal });
  addEventListener("blur", update, { signal });
  document.addEventListener("keydown", (event) => jump(event, host), {
    signal,
  });
  // A modal that opens makes the region inert until it moves in.
  document.addEventListener(
    "toggle",
    ({ target }) => {
      if (toasts.length && target instanceof HTMLDialogElement) settle(host);
    },
    { signal, capture: true },
  );

  for (const toast of toasts.toReversed()) enter(toast, host);
  update();

  return () => {
    events.abort();
    toasts.forEach(stopClock);
    host.remove();
    if (region === host) region = undefined;
  };
}

type Content = string | Node | ToastOptions;

const optionsOf = (content: Content): ToastOptions =>
  typeof content === "string" || content instanceof Node
    ? { title: content }
    : content;

const of =
  (type?: ToastType) =>
  (content: Content, options?: ToastOptions): string =>
    show({ ...optionsOf(content), ...options, ...(type && { type }) });

type Outcome<T> = Content | ((value: T) => Content);

/** One toast that follows a promise from loading to its end. */
function follow<T>(
  work: Promise<T>,
  says: { loading: Content; success: Outcome<T>; error: Outcome<unknown> },
): Promise<T> {
  const id = of("loading")(says.loading);
  const end =
    <V>(type: ToastType, outcome: Outcome<V>) =>
    (value: V) => {
      const content = typeof outcome === "function" ? outcome(value) : outcome;
      of(type)(content, { id });
    };
  work.then(end("success", says.success), end("error", says.error));
  return work;
}

/** Shows a message and returns its id. */
export const toast = /* @__PURE__ */ Object.assign(of(), {
  success: /* @__PURE__ */ of("success"),
  info: /* @__PURE__ */ of("info"),
  warning: /* @__PURE__ */ of("warning"),
  error: /* @__PURE__ */ of("error"),
  loading: /* @__PURE__ */ of("loading"),
  promise: follow,
  dismiss,
});
