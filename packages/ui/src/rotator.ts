// A word rotator's behaviour, for any framework's markup: every `interval`
// milliseconds the next word rises in as the current one leaves. It runs only
// while the rotator is on screen in a visible tab. With motion off the words
// still change, without movement (motifs.css).
//
// The markup, inside the root:
//   [data-slot="rotator-word"]  one per word, in order
// The shown word carries data-current and the word leaving carries
// data-leaving.

import { watchPresence } from "./presence.ts";

/** Starts the rotator in `root`. Returns the teardown. */
export function rotator(root: HTMLElement, interval = 3000): () => void {
  const words = [
    ...root.querySelectorAll<HTMLElement>('[data-slot="rotator-word"]'),
  ];
  let index = Math.max(
    0,
    words.findIndex((w) => w.hasAttribute("data-current")),
  );
  let timer: ReturnType<typeof setInterval> | undefined;

  function show(next: number) {
    for (const [i, word] of words.entries()) {
      word.toggleAttribute("data-current", i === next);
      word.toggleAttribute("data-leaving", i === index && i !== next);
    }
    index = next;
  }

  show(index);
  if (words.length < 2) return () => {};

  const presence = watchPresence(root, () => {
    const running = presence.shown();
    if (running && timer === undefined)
      timer = setInterval(() => show((index + 1) % words.length), interval);
    else if (!running && timer !== undefined) {
      clearInterval(timer);
      timer = undefined;
    }
  });

  return () => {
    presence.destroy();
    clearInterval(timer);
  };
}
