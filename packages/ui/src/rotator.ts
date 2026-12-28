// A word rotator's behaviour, for any framework's markup: on each turn of the
// clock (cycle.ts) the next word rises in as the current one leaves. With
// motion off an interval holds its word, and words that follow a media element
// change without movement (motifs.css).
//
// The markup, inside the root:
//   [data-slot="rotator-word"]  one per word, in order
// The shown word carries data-current and the word leaving carries
// data-leaving.

import { cycle, type CycleClock } from "./cycle.ts";
import { motionAllowed } from "./motion.ts";

export type { CycleClock, MediaClock } from "./cycle.ts";

/** Starts the rotator in `root`. Returns the teardown. */
export function rotator(root: HTMLElement, clock?: CycleClock): () => void {
  const words = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="rotator-word"]'),
  ];
  let index = Math.max(
    0,
    words.findIndex((w) => w.hasAttribute("data-current")),
  );

  function show(next: number) {
    for (const [i, word] of words.entries()) {
      word.toggleAttribute("data-current", i === next);
      word.toggleAttribute("data-leaving", i === index && i !== next);
    }
    index = next;
  }

  show(index);
  return cycle(root, {
    count: words.length,
    start: index,
    clock,
    // A media element has its own pause control; an interval has none.
    allowed: () => typeof clock === "object" || motionAllowed(),
    onChange: show,
  });
}
