// A walkthrough's behaviour, for any framework's markup: it shows the figure of
// the step nearest the reading line and changes figures behind a square-pixel
// wipe. With motion off the figure changes at once.
//
// The markup, inside the root:
//   [data-slot="walkthrough-step"]    one per step, in order
//   [data-slot="walkthrough-figure"]  one per step, in order, with data-pill
//   [data-slot="walkthrough-stage"]   the sticky box that holds the figures
//   canvas[data-slot="walkthrough-wipe"] and [data-slot="walkthrough-pill"]
// The active step and figure carry data-active.

import { motionAllowed } from "./motion.ts";

const WIPE_MS = 560;
const WIPE_CELLS = 14;
/** The wipe's square colours, as theme variables, with a plain fallback. */
const WIPE_COLORS: readonly [string, string][] = [
  ["--surface", "#f4f4f2"],
  ["--accent-6", "#5aa6ff"],
  ["--accent-8", "#2f7cf0"],
  ["--accent-10", "#1c56c8"],
];

/** A stable 0..1 hash of a cell, so the wipe's order holds across frames. */
function hash(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function slots<T extends HTMLElement>(root: HTMLElement, name: string): T[] {
  return [...root.querySelectorAll<T>(`[data-slot="${name}"]`)];
}

/** Starts the walkthrough in `root`. Returns the teardown. */
export function walkthrough(root: HTMLElement): () => void {
  const steps = slots(root, "walkthrough-step");
  const figures = slots(root, "walkthrough-figure");
  const [stage] = slots(root, "walkthrough-stage");
  const [pill] = slots(root, "walkthrough-pill");
  const [wipe] = slots<HTMLCanvasElement>(root, "walkthrough-wipe");
  let shown = -1;
  let target = 0;
  let wipeStart = -Infinity;
  let swapped = true;
  let frame = 0;

  function show(i: number) {
    shown = i;
    for (const list of [figures, steps])
      for (const [j, el] of list.entries())
        el.toggleAttribute("data-active", j === i);
    if (!pill) return;
    pill.textContent = figures[i]?.dataset.pill ?? "";
    pill.removeAttribute("data-pop");
    // Reading layout restarts the pop animation on the same element.
    void pill.offsetWidth;
    pill.setAttribute("data-pop", "");
  }

  function colors(): string[] {
    const style = getComputedStyle(root);
    return WIPE_COLORS.map(
      ([name, fallback]) => style.getPropertyValue(name).trim() || fallback,
    );
  }

  /**
   * Squares cover the old figure from the top-left corner, the figure swaps
   * at the midpoint, and the squares clear in the same order.
   */
  function drawWipe(canvas: HTMLCanvasElement, palette: string[]) {
    const t = Math.min(1, (performance.now() - wipeStart) / WIPE_MS);
    if (t >= 0.5 && !swapped) {
      swapped = true;
      show(target);
    }
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const s = w / WIPE_CELLS;
    const rows = Math.ceil(h / s);
    const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < WIPE_CELLS; x++) {
        const k = 0.55 * ((x + y) / (WIPE_CELLS + rows)) + 0.45 * hash(x, y);
        if (t < 0.5 ? k >= u : k < u) continue;
        ctx.fillStyle = palette[Math.floor(hash(y, x) * palette.length)]!;
        ctx.fillRect(x * s, y * s, s + 0.5, s + 0.5);
      }
    }
    if (t < 1) frame = requestAnimationFrame(() => drawWipe(canvas, palette));
    else if (target !== shown) start(target);
  }

  function start(i: number) {
    target = i;
    if (!motionAllowed() || !wipe || shown < 0) {
      show(i);
      return;
    }
    // A wipe in flight picks up the new target at its midpoint.
    if (performance.now() - wipeStart < WIPE_MS) return;
    wipeStart = performance.now();
    swapped = false;
    const palette = colors();
    frame = requestAnimationFrame(() => drawWipe(wipe, palette));
  }

  /**
   * The reading line is the middle of the viewport, or, when the stage sits
   * on top of the copy, the middle of what it leaves free.
   */
  function nearest(): number {
    const r = stage?.getBoundingClientRect();
    const stacked = r !== undefined && r.width > root.clientWidth * 0.8;
    const top = r && stacked ? Math.max(0, r.bottom) : 0;
    const line = top + (window.innerHeight - top) / 2;
    let best = 0;
    let bestD = Infinity;
    for (const [i, s] of steps.entries()) {
      const b = s.getBoundingClientRect();
      const d = Math.abs((b.top + b.bottom) / 2 - line);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  let queued = 0;
  function onScroll() {
    if (queued) return;
    queued = requestAnimationFrame(() => {
      queued = 0;
      const i = nearest();
      if (i !== target) start(i);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  show(nearest());
  target = shown;

  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    cancelAnimationFrame(frame);
    cancelAnimationFrame(queued);
  };
}
