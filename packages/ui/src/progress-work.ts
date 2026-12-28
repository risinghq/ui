// Runs the work behind a button that shows its progress. Each such button
// keeps its own markup and look, and hands this the few places they differ.
//
// A look named "x" has, inside its root:
//   [data-slot="x-control"]  the button
//   [data-slot="x-status"]   a live region, written here
//   the meter                what is read as a progress bar while it is busy
//   [data-slot="x-cancel"]   a button that stops the work, if the look has one
// The root carries data-state: "busy", "done", or none at rest, --value from 0
// to 100, and data-indeterminate. --x-hold is how long "done" stays.

import { milliseconds } from "./css-time.ts";

export type ProgressWork = {
  /**
   * Starts the work. Call `report` with a percentage as it advances. The
   * button is busy until the promise settles. `signal` aborts when the work is
   * stopped, by a look with a button for it or because the button is gone.
   */
  action: (
    report: (percent: number) => void,
    signal: AbortSignal,
  ) => Promise<unknown>;
  /** Runs when the work is stopped, after the button is back. */
  onCancel?: () => void;
  /** Runs when the action fails, after the button is back. */
  onError?: (error: unknown) => void;
  /** What a screen reader hears at each turn. */
  busyLabel: string;
  doneLabel: string;
  failedLabel: string;
  cancelledLabel?: string;
  /** The work cannot say how far it is. */
  indeterminate?: boolean;
};

export type WorkLook = {
  /** Starts every slot and token of the look. */
  name: string;
  meter: HTMLElement;
  /** How long "done" stays when the site sets no --x-hold. */
  hold?: string;
  /** Before the work starts. */
  onOpen?: () => void;
  onProgress?: (percent: number) => void;
  /** As "done" shows. */
  onDone?: () => void;
  /** As the button comes back, after "done" or after a failure. */
  onBack?: (isDone: boolean) => void;
  /** Once "done" is out of sight, or the button is taken away. */
  onRest?: () => void;
};

/**
 * Waits for what moves in `el` now, for as long as its tokens make it take. A
 * loop has no end to wait for.
 */
export const still = (el: HTMLElement) =>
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
export function progressWork(
  root: HTMLElement,
  look: WorkLook,
  read: () => ProgressWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="${look.name}-${name}"]`)!;
  const control = slot("control");
  const status = slot("status");
  const cancel: HTMLElement | null = slot("cancel");
  const { meter } = look;
  const listening = new AbortController();
  const { signal } = listening;
  let isRunning = false;
  let stopping = new AbortController();

  function setValue(percent: number) {
    root.style.setProperty("--value", String(percent));
    meter.setAttribute("aria-valuenow", String(Math.round(percent)));
  }

  function open({ busyLabel, indeterminate }: ProgressWork) {
    look.onOpen?.();
    root.toggleAttribute("data-indeterminate", indeterminate === true);
    root.style.setProperty("--value", "0");
    root.dataset.state = "busy";
    control.setAttribute("aria-disabled", "true");
    meter.removeAttribute("aria-hidden");
    meter.setAttribute("role", "progressbar");
    meter.setAttribute("aria-label", busyLabel);
    if (!indeterminate) meter.setAttribute("aria-valuenow", "0");
    status.textContent = busyLabel;
  }

  function endProgress() {
    meter.setAttribute("aria-hidden", "true");
    for (const name of ["role", "aria-label", "aria-valuenow"])
      meter.removeAttribute(name);
  }

  function rest() {
    delete root.dataset.state;
    control.removeAttribute("aria-disabled");
    isRunning = false;
  }

  /** The button is back at once; how the work itself ends no longer shows. */
  function stop() {
    if (root.dataset.state !== "busy") return;
    const { onCancel, cancelledLabel } = read();
    stopping.abort();
    endProgress();
    status.textContent = cancelledLabel ?? "";
    const hadFocus = cancel === document.activeElement;
    rest();
    look.onBack?.(false);
    if (hadFocus) control.focus({ preventScroll: true });
    onCancel?.();
  }

  async function celebrate({ doneLabel }: ProgressWork, stopped: AbortSignal) {
    // The bar is full before it closes.
    root.style.setProperty("--value", "100");
    await still(root);
    if (signal.aborted || stopped.aborted) return;

    endProgress();
    status.textContent = doneLabel;
    root.dataset.state = "done";
    look.onDone?.();

    const hold = getComputedStyle(root).getPropertyValue(`--${look.name}-hold`);
    await new Promise((resolve) =>
      setTimeout(resolve, milliseconds(hold || look.hold || "1100ms")),
    );
    if (signal.aborted) return;

    rest();
    look.onBack?.(true);
    await still(root);
    if (!isRunning) look.onRest?.();
  }

  async function run() {
    if (isRunning) return;
    isRunning = true;
    look.onRest?.();
    const work = read();
    let isOver = false;
    stopping = new AbortController();
    const stopped = stopping.signal;
    open(work);

    try {
      await work.action((percent) => {
        if (isOver || stopped.aborted || work.indeterminate) return;
        const value = Math.min(Math.max(percent, 0), 100);
        setValue(value);
        look.onProgress?.(value);
      }, stopped);
      if (stopped.aborted) return;
      isOver = true;
      // Work that ends at once still opens the bar, or it would only flicker.
      await still(meter);
      if (!stopped.aborted) await celebrate(work, stopped);
    } catch (error) {
      isOver = true;
      if (stopped.aborted) return;
      endProgress();
      status.textContent = work.failedLabel;
      rest();
      look.onBack?.(false);
      if (work.onError) work.onError(error);
      else reportError(error);
    }
  }

  control.addEventListener("click", () => void run(), { signal });
  cancel?.addEventListener("click", stop, { signal });

  return () => {
    listening.abort();
    stopping.abort();
    look.onRest?.();
    endProgress();
    rest();
  };
}
