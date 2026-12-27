// Arrow keys inside a set of buttons that is one tab stop, such as a tab list:
// which item a key moves to. The caller moves the focus and the tab stop.

export type Orientation = "horizontal" | "vertical";

const STEPS: Record<Orientation, Record<string, number>> = {
  horizontal: { ArrowRight: 1, ArrowLeft: -1 },
  vertical: { ArrowDown: 1, ArrowUp: -1 },
};

const isDisabled = (item: HTMLElement) =>
  item.matches(":disabled, [aria-disabled='true']");

/**
 * The item that takes the focus after a key pressed on one of `items`, or
 * undefined when the key does not move it. The ends wrap around.
 */
export function rovingTarget(
  event: KeyboardEvent,
  items: Iterable<HTMLElement>,
  orientation: Orientation = "horizontal",
): HTMLElement | undefined {
  if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;

  const open = [...items].filter((item) => !isDisabled(item));
  const from = open.indexOf(event.target as HTMLElement);
  if (from < 0) return;

  if (event.key === "Home") return open[0];
  if (event.key === "End") return open.at(-1);

  const step = STEPS[orientation][event.key];
  if (!step) return;

  const isMirrored =
    orientation === "horizontal" &&
    getComputedStyle(open[from]!).direction === "rtl";
  const to = from + (isMirrored ? -step : step);
  return open[(to + open.length) % open.length];
}
