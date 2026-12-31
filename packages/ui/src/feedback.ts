// One-shot feedback the theme's feedback.css paints: a burst of particles
// around an element and a shake. A script starts each because it answers an
// action; CSS alone would also play it when the page loads. Neither plays
// under reduced motion or data-motion="off".

import { motionAllowed } from "./motion.ts";

export type BurstOptions = {
  /** Particles, spread evenly round the circle. Defaults to 8. */
  count?: number;
};

/**
 * Sends particles out from the middle of `el`, a `[data-slot="burst"]`. A
 * second burst replaces the first.
 */
export function burst(el: HTMLElement, options: BurstOptions = {}): void {
  for (const old of el.querySelectorAll(
    ":scope > [data-slot='burst-particle']",
  ))
    old.remove();
  if (!motionAllowed()) return;
  const count = options.count ?? 8;
  for (let i = 0; i < count; i++) {
    const particle = document.createElement("span");
    particle.dataset.slot = "burst-particle";
    particle.setAttribute("aria-hidden", "true");
    particle.style.setProperty("--angle", `${(360 / count) * i}deg`);
    particle.addEventListener("animationend", () => particle.remove(), {
      once: true,
    });
    el.appendChild(particle);
  }
}

/** Shakes `el` once, as for a refused input. A shake under way starts over. */
export function shake(el: HTMLElement): void {
  el.removeAttribute("data-shake");
  if (!motionAllowed()) return;
  void el.offsetWidth;
  el.setAttribute("data-shake", "");
  const ended = (event: AnimationEvent) => {
    if (event.target !== el) return;
    el.removeAttribute("data-shake");
    el.removeEventListener("animationend", ended);
  };
  el.addEventListener("animationend", ended);
}
