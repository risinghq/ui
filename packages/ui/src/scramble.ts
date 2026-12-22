// Text that resolves left to right out of random glyphs, as a caption does
// when a scene changes. Spaces stay put so the words keep their shape. The
// element should be aria-hidden next to a label that holds the final text,
// since a reader would otherwise hear every frame.

import { schedule } from "./clock.ts";
import { motionAllowed } from "./motion.ts";

export type ScrambleOptions = {
  /** Milliseconds until the last character settles. Defaults to 500. */
  duration?: number;
  /** Characters drawn for the unsettled part. */
  glyphs?: string;
};

const GLYPHS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=?";

/**
 * Writes `text` into `el` through a scramble. Returns the function that stops
 * it and writes the final text.
 */
export function scramble(
  el: HTMLElement,
  text: string,
  { duration = 500, glyphs = GLYPHS }: ScrambleOptions = {},
): () => void {
  if (!motionAllowed() || duration <= 0) {
    el.textContent = text;
    return () => {};
  }
  let start: number | undefined;
  const finish = () => {
    stop();
    el.textContent = text;
  };
  const stop = schedule({
    tick(now) {
      start ??= now;
      const settled = Math.floor(((now - start) / duration) * text.length);
      if (settled >= text.length) {
        finish();
        return false;
      }
      let frame = text.slice(0, settled);
      for (const char of text.slice(settled))
        frame += char.trim()
          ? glyphs[Math.floor(Math.random() * glyphs.length)]
          : char;
      el.textContent = frame;
      return true;
    },
  });
  return finish;
}
