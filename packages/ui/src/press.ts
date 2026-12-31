// A native button's press: work it waits for, and the attributes of a button
// that rests.

import { announce } from "./announce.ts";

export type Resting = {
  disabled?: boolean;
  /** Keeps a disabled button in the tab order, for one whose reason a tooltip
   * gives. */
  focusableWhenDisabled?: boolean;
  /** Work the button waits for that no promise tells it of, such as the form
   * action it submits. */
  pending?: boolean;
};

export type PressOptions = Pick<Resting, "disabled" | "pending"> & {
  /** Said when the work takes longer than a second. */
  pendingLabel: string;
  /** What a press runs. A promise it returns makes the button pending. */
  run: () => unknown[];
};

/** Work that ends sooner is not worth a word. */
const ANNOUNCE_AFTER = 1000;

const isPromise = (value: unknown): value is Promise<unknown> =>
  typeof (value as Promise<unknown> | undefined)?.then === "function";

/** `press` returns the work it started, so a failure reaches the caller. */
export function pressable(setPending: (isPending: boolean) => void) {
  let isPending = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function track(work: Promise<unknown>[], label: string) {
    setPending((isPending = true));
    timer = setTimeout(() => announce(label), ANNOUNCE_AFTER);
    await Promise.allSettled(work);
    clearTimeout(timer);
    setPending((isPending = false));
  }

  function press(
    event: Event,
    { disabled, pending, pendingLabel, run }: PressOptions,
  ): Promise<unknown> | undefined {
    if (disabled || pending || isPending) {
      // Or a submit button would send its form.
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }

    const work = run().filter(isPromise);
    if (!work.length) return;
    void track(work, pendingLabel);
    return Promise.all(work);
  }

  return { press, stop: () => clearTimeout(timer) };
}

/** The native `disabled` drops the focus, so a button that works or that asks
 * to stay focusable only says it rests. */
export function restingAttributes(
  { disabled, focusableWhenDisabled, pending }: Resting,
  isWorking: boolean,
) {
  const isPending = pending || isWorking;

  const isNative = disabled && !focusableWhenDisabled;
  const isSaid = !isNative && (disabled || isPending);
  return {
    disabled: isNative ? true : undefined,
    "aria-disabled": isSaid ? ("true" as const) : undefined,
    "aria-busy": isPending ? ("true" as const) : undefined,
    "data-disabled": disabled ? "" : undefined,
    "data-pending": isPending ? "" : undefined,
  };
}

/** Runs a handler as an element takes it: a function, or Solid's
 * `[handler, data]`. */
export function handle(handler: unknown, event: Event): unknown {
  if (typeof handler === "function") return handler(event);
  if (Array.isArray(handler)) return handler[0](handler[1], event);
  return undefined;
}
