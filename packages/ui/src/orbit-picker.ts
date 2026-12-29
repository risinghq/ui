// Items that circle a chosen one. The theme's orbit-picker.css turns the ring and
// moves an item between the middle and its seat, --orbit-picker-seat. When another
// item takes the middle, the one that leaves gets its seat: only two move.

import { radioItems, radiosIn } from "./radio-items.ts";

export type OrbitPickerOptions = {
  onPick: (value: string) => void;
};

const SEAT = "--orbit-picker-seat";

const middleOf = (root: HTMLElement) =>
  radiosIn(root).find((item) => item.ariaChecked === "true");

/** Runs the orbit in `root`. Returns the stop. */
export function orbitPicker(
  root: HTMLElement,
  options: () => OrbitPickerOptions,
): () => void {
  let middle = middleOf(root);

  const trade = () => {
    const next = middleOf(root);
    if (!next || next === middle) return;

    const seat = next.style.getPropertyValue(SEAT);
    middle?.style.setProperty(SEAT, seat);
    middle = next;
  };

  const stopRadios = radioItems(root, options);
  const observer = new MutationObserver(trade);
  observer.observe(root, { attributeFilter: ["aria-checked"], subtree: true });

  return () => {
    stopRadios();
    observer.disconnect();
  };
}
