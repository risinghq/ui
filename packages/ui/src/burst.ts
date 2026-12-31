// Dots that fly out from a disc when work ends well. The theme's burst.css
// moves them, by --burst-size, the width of the disc.

import { motionAllowed } from "./motion.ts";

/** The rings the dots settle on: distance and size, in disc widths. */
const RINGS = [
  { reach: 0.47, size: 0.06 },
  { reach: 0.43, size: 0.042 },
  { reach: 0.35, size: 0.028 },
];
/** Between two dots, in radians: the golden angle, which never lines them up. */
const TURN = (137.5 * Math.PI) / 180 / RINGS.length;

/** The same dots every time. */
function dot(i: number): HTMLElement {
  const ring = RINGS[i % RINGS.length]!;
  const stray = Math.sin(i * 12.9898);
  const angle = i * TURN + stray * 0.15;
  const reach = ring.reach + stray * 0.03;
  const el = document.createElement("span");
  el.dataset.slot = "burst-dot";
  el.style.setProperty("--x", (reach * Math.cos(angle)).toFixed(3));
  el.style.setProperty("--y", (reach * Math.sin(angle)).toFixed(3));
  el.style.setProperty("--size", String(ring.size));
  return el;
}

/** Sends the dots out from `disc`. `count` is a token's text; 48 without one. */
export function burst(disc: HTMLElement, count: string): void {
  if (!motionAllowed()) return;
  const wanted = Number.parseInt(count, 10);
  const length = Number.isNaN(wanted) ? 48 : wanted;

  const dots = document.createDocumentFragment();
  dots.append(...Array.from({ length }, (_, i) => dot(i)));
  disc.insertBefore(dots, disc.firstChild);
}

export function clearBurst(disc: HTMLElement): void {
  for (const el of disc.querySelectorAll('[data-slot="burst-dot"]'))
    el.remove();
}
