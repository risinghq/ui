// Whether an element can be seen now. A runner draws only while it can, and
// the callback fires when that may have changed: the element scrolled in or
// out, the document was hidden or shown, or the motion preference changed.

import { onMotionChange } from "./motion.ts";

export type Presence = {
  /** On screen, in a visible document, and not hidden by CSS. */
  shown(): boolean;
  /**
   * On screen, though maybe hidden by CSS. No observer reports a change of
   * visibility or display, so a runner keeps polling while this holds.
   */
  onScreen(): boolean;
  destroy(): void;
};

export function watchPresence(el: Element, changed: () => void): Presence {
  let intersecting = false;
  const seen = new IntersectionObserver((entries) => {
    intersecting = entries.at(-1)?.isIntersecting ?? false;
    changed();
  });
  seen.observe(el);
  document.addEventListener("visibilitychange", changed);
  const offMotion = onMotionChange(changed);

  return {
    shown: () =>
      intersecting &&
      !document.hidden &&
      el.checkVisibility({ visibilityProperty: true }),
    onScreen: () => intersecting,
    destroy() {
      seen.disconnect();
      document.removeEventListener("visibilitychange", changed);
      offMotion();
    },
  };
}
