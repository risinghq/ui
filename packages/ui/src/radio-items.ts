// Buttons with role="radio" that are one tab stop, for parts that lay them out
// their own way. The part's component renders aria-checked and tabindex.

import { rovingTarget } from "./roving.ts";

export type RadioItems = {
  /** False leaves a click alone, such as one on an item that is out of sight. */
  accepts?: (item: HTMLElement) => boolean;
  onPick: (value: string) => void;
};

/** The radios of `root`, in the order they are written. */
export const radiosIn = (root: HTMLElement): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>("[role=radio]"),
];

/** Picks an item on click, and with the arrows, Home and End. */
export function radioItems(
  root: HTMLElement,
  options: () => RadioItems,
): () => void {
  const events = new AbortController();
  const { signal } = events;

  const pick = (item: HTMLElement) => {
    if (item.ariaChecked !== "true") options().onPick(item.dataset.value!);
  };

  const onClick = (event: Event) => {
    const item = (event.target as Element).closest<HTMLElement>("[role=radio]");
    if (item && options().accepts?.(item) !== false) pick(item);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const items = radiosIn(root);
    const next =
      rovingTarget(event, items) ?? rovingTarget(event, items, "vertical");
    if (!next) return;

    event.preventDefault();
    next.focus({ preventScroll: true });
    pick(next);
  };

  root.addEventListener("click", onClick, { signal });
  root.addEventListener("keydown", onKeyDown, { signal });
  return () => events.abort();
}
