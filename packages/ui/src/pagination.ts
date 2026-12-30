// Which pages a row of page links shows, and which clicks turn one.

const span = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

/** With more pages than this, the middle ones collapse. */
const MOST_SHOWN = 7;

/** The first page, the last, and the current one with a neighbour on each
 * side. A gap of one page shows that page, so the row keeps its width. */
export function shownPages(page: number, count: number): (number | "gap")[] {
  if (count <= MOST_SHOWN) return span(1, count);

  const from = Math.min(Math.max(page - 1, 3), count - 4);
  const to = from + 2;
  return [
    1,
    from > 3 ? "gap" : 2,
    ...span(from, to),
    to < count - 2 ? "gap" : count - 1,
    count,
  ];
}

export const pageWithin = (page: number, count: number): number =>
  Math.min(Math.max(page, 1), Math.max(1, count));

/** A click that follows a link here, and not into a new tab or window. */
export const isPlain = (event: MouseEvent): boolean =>
  event.button === 0 &&
  !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey);
