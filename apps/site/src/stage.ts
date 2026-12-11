// The sticky stage beside the step copy: it shows the figure of the step
// nearest the reading line, and changes figures behind a square-pixel wipe.
// With motion off the figure changes at once.

import { motionAllowed } from "@risinghq/ui";

const WIPE_MS = 560;
const WIPE_CELLS = 14;
const WIPE_COLORS = ["#f4f4f2", "#5aa6ff", "#2f7cf0", "#1c56c8"];

/** A stable 0..1 hash of a cell, so the wipe's order holds across frames. */
function hash(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function mountStage(stage: HTMLElement, steps: HTMLElement[]) {
  const figures = [...stage.querySelectorAll<HTMLElement>("figure")];
  const pill = stage.querySelector<HTMLElement>(".pill");
  const wipe = stage.querySelector<HTMLCanvasElement>(".wipe");
  let shown = -1;
  let target = 0;
  let wipeStart = 0;
  let swapped = true;

  function show(i: number) {
    shown = i;
    figures.forEach((f, j) => f.classList.toggle("active", j === i));
    steps.forEach((s, j) => s.classList.toggle("active", j === i));
    if (pill) {
      pill.textContent = figures[i]?.dataset.pill ?? "";
      pill.classList.remove("pop");
      // Reading layout restarts the pop animation on the same element.
      void pill.offsetWidth;
      pill.classList.add("pop");
    }
  }

  /**
   * Squares cover the old figure from the top-left corner, the figure swaps
   * at the midpoint, and the squares clear in the same order.
   */
  function drawWipe(now: number) {
    if (!wipe) return;
    const t = Math.min(1, (now - wipeStart) / WIPE_MS);
    if (t >= 0.5 && !swapped) {
      swapped = true;
      show(target);
    }
    const ctx = wipe.getContext("2d");
    const w = wipe.clientWidth;
    const h = wipe.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (wipe.width !== Math.round(w * dpr)) {
      wipe.width = Math.round(w * dpr);
      wipe.height = Math.round(h * dpr);
    }
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const s = w / WIPE_CELLS;
    const rows = Math.ceil(h / s);
    const u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < WIPE_CELLS; x++) {
        const k = 0.55 * ((x + y) / (WIPE_CELLS + rows)) + 0.45 * hash(x, y);
        const on = t < 0.5 ? k < u : k >= u;
        if (!on) continue;
        ctx.fillStyle =
          WIPE_COLORS[Math.floor(hash(y, x) * WIPE_COLORS.length)];
        ctx.fillRect(x * s, y * s, s + 0.5, s + 0.5);
      }
    }
    if (t < 1) requestAnimationFrame(drawWipe);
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
    requestAnimationFrame(drawWipe);
  }

  /**
   * The reading line is the middle of the viewport, or, when the stage sits
   * on top of the copy on a narrow screen, the middle of what it leaves free.
   */
  function nearest(): number {
    const r = stage.getBoundingClientRect();
    const stacked = r.width > window.innerWidth * 0.8;
    const top = stacked ? Math.max(0, r.bottom) : 0;
    const line = top + (window.innerHeight - top) / 2;
    let best = 0;
    let bestD = Infinity;
    steps.forEach((s, i) => {
      const b = s.getBoundingClientRect();
      const d = Math.abs((b.top + b.bottom) / 2 - line);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    return best;
  }

  let queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      const i = nearest();
      if (i !== target) start(i);
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  show(nearest());
  target = shown;
}
