// A status shown as a dot on a person's picture. Pressing the dot opens it into
// a row of choices. The theme's status-picker.css paints and moves it.
//
// The markup, inside the root:
//   [data-slot="status-picker-dot"]      the button that opens the row
//   [data-slot="status-picker-row"]      a role="menu", inert at rest; it holds
//     [data-slot="status-picker-choice"]   a role="menuitemradio" for each
//   [data-slot="status-picker-tip"]      the name of the choice pointed at
//     [data-slot="letters"]                drawn by letters.ts
// The root gets data-open; data-tip while the name shows; data-picked from a
// pick until the row opens again; --shift, what keeps the open row on screen;
// and --tip-at and --tip-width, the name's place over the row.

import { letters } from "./letters.ts";
import { popMenu, shiftInto } from "./pop-menu.ts";

export type StatusPickerWork = {
  /** Runs when a choice is picked that is not the current one. */
  onPick: (value: string) => void;
};

const CHOICE = '[data-slot="status-picker-choice"]';

/** Where a name starts: over `middle`, and between the row's ends. */
export function tipStart(
  middle: number,
  width: number,
  row: number,
  inset: number,
): number {
  if (width > row - 2 * inset) return (row - width) / 2;
  return Math.min(Math.max(middle - width / 2, inset), row - inset - width);
}

/**
 * Starts the picker in `root`. `read` returns the work as it is now. Returns
 * the teardown.
 */
export function statusPicker(
  root: HTMLElement,
  read: () => StatusPickerWork,
): () => void {
  const slot = (name: string) =>
    root.querySelector<HTMLElement>(`[data-slot="status-picker-${name}"]`)!;
  const dot = slot("dot");
  const row = slot("row");
  const tip = slot("tip");
  const name = tip.querySelector<HTMLElement>('[data-slot="letters"]')!;
  const text = letters(name);
  const listening = new AbortController();
  let named: HTMLElement | undefined;

  const isOpen = () => root.hasAttribute("data-open");
  const choices = () => [...row.querySelectorAll<HTMLElement>(CHOICE)];
  const choiceOf = (target: EventTarget | null) =>
    choices().find((el) => target instanceof Node && el.contains(target));

  /** Sizes at rest in the open state, which CSS alone knows. */
  function measure() {
    const style = getComputedStyle(row);
    const px = (token: string) =>
      Number.parseFloat(style.getPropertyValue(token));
    return {
      width: px("--rising-status-row"),
      start: px("--rising-status-start"),
      end: px("--rising-status-end"),
      pitch: px("--rising-status-pitch"),
    };
  }

  /** Keeps the open row on screen, which it may reach past at either side. */
  function keepOnScreen() {
    const { width, start } = measure();
    const box = root.getBoundingClientRect();
    const isRtl = getComputedStyle(root).direction === "rtl";
    const left = isRtl ? box.right - start - width : box.left + start;
    const screen = document.documentElement.clientWidth;
    const shift = shiftInto(left, left + width, screen);
    root.style.setProperty("--shift", `${isRtl ? -shift : shift}px`);
  }

  function showTip(choice: HTMLElement) {
    const isShown = root.hasAttribute("data-tip");
    if (!isOpen() || (isShown && choice === named)) return;
    named = choice;
    const label = choice.getAttribute("aria-label")!;
    if (isShown) text.set(label);
    else text.write(label);

    const { width, end, pitch } = measure();
    const middle = end + choices().indexOf(choice) * pitch;
    // It keeps some room to the round ends of the row.
    const padding = Number.parseFloat(getComputedStyle(tip).paddingInlineStart);
    const own = name.offsetWidth + 2 * padding;
    const start = tipStart(middle, own, width, padding * 0.75);
    root.style.setProperty("--tip-at", `${start}px`);
    root.style.setProperty("--tip-width", `${own}px`);

    // A name that comes in is already in place; one that changes slides there.
    void tip.offsetWidth;
    root.setAttribute("data-tip", "");
  }

  function pick(choice: HTMLElement) {
    if (choice.getAttribute("aria-checked") === "true") return;
    root.setAttribute("data-picked", "");
    read().onPick(choice.dataset.value!);
  }

  /** Shows the name of what has the focus or the pointer. */
  function point(event: Event) {
    const choice = choiceOf(event.target);
    const isSeen =
      event.type !== "focusin" || choice?.matches(":focus-visible");
    if (choice && isSeen) showTip(choice);
  }

  function leaveRow() {
    const focused = choiceOf(document.activeElement);
    if (focused?.matches(":focus-visible")) showTip(focused);
    else root.removeAttribute("data-tip");
  }

  const stopMenu = popMenu(root, {
    trigger: dot,
    menu: row,
    item: CHOICE,
    isOver: true,
    onOpen: () => {
      keepOnScreen();
      root.removeAttribute("data-picked");
    },
    onClose: () => root.removeAttribute("data-tip"),
    onPick: pick,
  });
  const options = { signal: listening.signal };
  // Not "pointerover": the row opens under the pointer, which points at a
  // choice only once it moves.
  row.addEventListener("pointermove", point, options);
  row.addEventListener("focusin", point, options);
  row.addEventListener("pointerleave", leaveRow, options);

  return () => {
    listening.abort();
    stopMenu();
    root.removeAttribute("data-picked");
  };
}
