// A button that opens into a choice and its confirm button, works, says it is
// done, then comes back. The theme's confirm-button.css paints the states.
//
// The markup, inside the root:
//   [data-slot="confirm-button-shape"]      the shell that changes; it holds
//     [data-slot="confirm-button-trigger"]    the button at rest
//     [data-slot="confirm-button-panel"]      what it opens into, a group that
//                                             takes focus (tabindex="-1"):
//       [data-slot="confirm-button-choice"]     the choice, with its <select>
//                                               when there is more than one
//       [data-slot="confirm-button-go"]         the button that confirms
//     [data-slot="confirm-button-done"]       what it says at the end
//   [data-slot="confirm-button-status"]     a live region, written here
// The root carries data-ready once measured, and data-state: "open", "busy",
// "done", or none at rest.

import { milliseconds } from "./css-time.ts";

export type ConfirmButtonWork = {
  /** Starts the work. The button is busy until the promise settles. */
  action: () => Promise<unknown>;
  /** Runs when the action fails, after the choice is back. */
  onError?: (error: unknown) => void;
  /** What a screen reader hears at each turn. */
  busyLabel: string;
  doneLabel: string;
  failedLabel: string;
};

/**
 * The confirm button opens where the first press was, so the second press of a
 * double click would confirm. Longer than the gap between two such presses.
 */
const DOUBLE_PRESS = 400;

const slot = (root: HTMLElement, name: string) =>
  root.querySelector<HTMLElement>(`[data-slot="confirm-button-${name}"]`)!;

/**
 * Waits for what moves in `el` now, for as long as its tokens make it take. A
 * loop has no end to wait for.
 */
const still = (el: HTMLElement) =>
  Promise.allSettled(
    el
      .getAnimations({ subtree: true })
      .filter((move) => move.effect?.getComputedTiming().endTime !== Infinity)
      .map((move) => move.finished),
  );

/**
 * Starts the button in `root`. `read` returns the work as it is now, so its
 * labels and action may change between presses. Returns the teardown.
 */
export function confirmButton(
  root: HTMLElement,
  read: () => ConfirmButtonWork,
): () => void {
  const shape = slot(root, "shape");
  const trigger = slot(root, "trigger");
  const panel = slot(root, "panel");
  const choice = slot(root, "choice");
  const go = slot(root, "go");
  const done = slot(root, "done");
  const status = slot(root, "status");
  const listening = new AbortController();
  const { signal } = listening;
  let openedAt = 0;

  const isOpen = () => root.dataset.state === "open";

  /** Moves the focus only when the button already holds it. */
  function focus(el: HTMLElement) {
    if (root.contains(document.activeElement))
      el.focus({ preventScroll: true });
  }

  function open(event: MouseEvent) {
    if (root.dataset.state) return;
    openedAt = event.timeStamp;
    root.dataset.state = "open";
    status.textContent = "";
    panel.inert = false;
    // A press leaves the ring out: the panel takes the focus and shows none.
    // Safari does not focus a pressed button, so this does not ask who has it.
    const byKey = event.detail === 0;
    const first = byKey ? (choice.querySelector("select") ?? go) : panel;
    first.focus({ preventScroll: true });
    trigger.inert = true;
  }

  function close() {
    delete root.dataset.state;
    trigger.inert = false;
    focus(trigger);
    panel.inert = true;
    choice.inert = false;
    go.removeAttribute("aria-disabled");
  }

  /** The choice comes back as it was, to try again. */
  function reopen() {
    root.dataset.state = "open";
    choice.inert = false;
    go.removeAttribute("aria-disabled");
  }

  async function confirm(event: Event) {
    if (!isOpen() || event.timeStamp - openedAt < DOUBLE_PRESS) return;
    const { action, onError, busyLabel, doneLabel, failedLabel } = read();
    root.dataset.state = "busy";
    // The focus stays on the pressed button, which `disabled` would drop.
    focus(go);
    choice.inert = true;
    go.setAttribute("aria-disabled", "true");
    status.textContent = busyLabel;

    try {
      await action();
    } catch (error) {
      if (signal.aborted) return;
      status.textContent = failedLabel;
      reopen();
      if (onError) onError(error);
      else reportError(error);
      return;
    }

    // Work that ends at once still shows that it ran.
    await still(shape);
    if (signal.aborted) return;
    status.textContent = doneLabel;
    root.dataset.state = "done";

    const hold = getComputedStyle(root).getPropertyValue(
      "--confirm-button-hold",
    );
    await new Promise((resolve) =>
      setTimeout(resolve, milliseconds(hold || "2100ms")),
    );
    if (!signal.aborted) close();
  }

  // CSS cannot know these widths, and the shell moves from one to another.
  const parts = { rest: trigger, open: panel, go, done };
  const measuring = new ResizeObserver(() => {
    for (const [name, el] of Object.entries(parts))
      root.style.setProperty(`--${name}`, `${el.offsetWidth}px`);
    root.setAttribute("data-ready", "");
  });
  for (const el of Object.values(parts)) measuring.observe(el);

  trigger.addEventListener("click", open, { signal });
  go.addEventListener("click", (event) => void confirm(event), { signal });
  // Enter held down since the first press must not confirm.
  go.addEventListener(
    "keydown",
    (event) => {
      if (event.repeat) event.preventDefault();
    },
    { signal },
  );

  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || !isOpen()) return;
      // A dialog around the button stays open.
      event.preventDefault();
      event.stopPropagation();
      close();
    },
    { signal },
  );
  const isOutside = (target: EventTarget | null) =>
    target instanceof Node && !root.contains(target);
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (isOpen() && isOutside(event.target)) close();
    },
    { signal },
  );
  root.addEventListener(
    "focusout",
    (event) => {
      if (isOpen() && isOutside(event.relatedTarget)) close();
    },
    { signal },
  );

  return () => {
    listening.abort();
    measuring.disconnect();
    close();
    root.removeAttribute("data-ready");
  };
}
