// Runs a framework-free behaviour on an element for as long as it is mounted.

import type { ComponentPublicInstance } from "vue";

type Target = Element | ComponentPublicInstance | null;

const elementOf = (target: Target): HTMLElement | undefined => {
  const el = target && "$el" in target ? target.$el : target;
  return el instanceof HTMLElement ? el : undefined;
};

/**
 * A function ref that runs `start` on the element and its teardown once the
 * element goes, including the remount a new key causes. Vue calls a function
 * ref again on every update, so an element already attached is left running.
 */
export function attacher(start: (el: HTMLElement) => (() => void) | undefined) {
  let attached: HTMLElement | undefined;
  let stop: (() => void) | undefined;

  return (target: Target) => {
    const el = elementOf(target);
    if (el === attached) return;

    stop?.();
    attached = el;
    stop = el && start(el);
  };
}

/**
 * Counts the changes in the values it is given. As a key, the count remounts
 * an element whose behaviour reads those values once.
 */
export function changeCount() {
  let last: readonly unknown[] = [];
  let count = 0;

  return (...values: unknown[]) => {
    if (values.some((value, i) => !Object.is(value, last[i]))) count += 1;
    last = values;
    return count;
  };
}
