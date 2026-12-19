// Page arithmetic for a set of pages counted from 1, such as a carousel's.

/** The page `step` away, or undefined past an end that does not loop. */
export function pageAt(
  page: number,
  step: number,
  count: number,
  loop: boolean,
): number | undefined {
  const next = page + step;
  if (next >= 1 && next <= count) return next;
  return loop && count > 1 ? ((next - 1 + count) % count) + 1 : undefined;
}

/**
 * The page a key moves to from a row of page buttons, wrapping at both ends.
 * Undefined for any other key.
 */
export function pageForKey(
  key: string,
  page: number,
  count: number,
  rtl: boolean,
): number | undefined {
  if (key === "Home") return 1;
  if (key === "End") return count;
  if (key !== "ArrowLeft" && key !== "ArrowRight") return undefined;
  return pageAt(page, (key === "ArrowRight") === rtl ? -1 : 1, count, true);
}
