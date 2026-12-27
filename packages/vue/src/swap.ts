// One panel shown out of several, where a stylesheet may move the old one out
// while the new one comes in.

import { shallowRef, watch, type VNode } from "vue";

/** Makes the browser move the panel from its starting style. */
function enter({ el }: VNode) {
  el!.setAttribute("data-starting-style", "");
  void getComputedStyle(el as Element).opacity;
  el!.removeAttribute("data-starting-style");
}

/**
 * Returns what gives a panel its state attributes, or undefined for one that
 * is not on the page. A panel that was shown stays until its motion ends, so a
 * look without motion swaps the two at once.
 */
export function useSwap(shown: () => string | undefined) {
  const leaving = shallowRef<string[]>([]);

  watch(shown, (now, before) => {
    leaving.value = [...leaving.value, before!].filter((it) => it !== now);
  });

  async function leave(el: Element, value: string) {
    const motion = el.getAnimations();
    if (motion.length)
      await Promise.allSettled(motion.map(({ finished }) => finished));
    leaving.value = leaving.value.filter((it) => it !== value);
  }

  return (value: string) => {
    if (value === shown())
      return {
        "data-selected": "",
        onVnodeMounted: leaving.value.length ? enter : undefined,
      };

    if (leaving.value.includes(value))
      return {
        "data-ending-style": "",
        inert: true,
        onVnodeUpdated: ({ el }: VNode) => void leave(el as Element, value),
      };

    return undefined;
  };
}
