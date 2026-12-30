import type { Snippet } from "svelte";

/** The snippet with its first values already given, for a list made from data:
 * `cards={notices.map((notice) => ({ content: fill(card, notice) }))}`. */
export function fill<Given extends unknown[], Left extends unknown[]>(
  snippet: Snippet<[...Given, ...Left]>,
  ...given: Given
): Snippet<Left> {
  const draw = snippet as unknown as (at: object, ...values: unknown[]) => void;

  // On the page a snippet draws at a node and reads each value by a call. In a
  // page made on the server it writes to an object and takes the values.
  const filled = (at: object, ...left: unknown[]) => {
    const isPage = "nodeType" in at;
    draw(at, ...given.map((value) => (isPage ? () => value : value)), ...left);
  };
  return filled as unknown as Snippet<Left>;
}
