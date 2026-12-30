// One panel shown out of several, where a stylesheet may move the old one out
// while the new one comes in. data-starting-style marks where a panel comes in
// from, and data-ending-style, which the component renders, its way out.

/** Makes the browser move the panel from its starting style. */
export function enter(el: HTMLElement) {
  el.setAttribute("data-starting-style", "");
  void getComputedStyle(el).opacity;
  el.removeAttribute("data-starting-style");
}

/** Waits for the panel's motion. One without motion is over at once. */
export async function whenStill(el: HTMLElement): Promise<void> {
  const motion = el.getAnimations();
  if (motion.length)
    await Promise.allSettled(motion.map(({ finished }) => finished));
}
