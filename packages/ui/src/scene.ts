// A scene draws into one canvas, frame by frame. mount() owns everything around
// the drawing: the backing-store size, visibility, the shared frame loop,
// reduced motion and the pointer. A scene only says what a frame looks like.
//
// A mounted canvas carries `data-scene` (the scene's name) and
// `data-scene-state`: "running", "paused" (off screen or hidden), "still"
// (motion is off, so it shows the scene's still frame) or "unsupported" (setup
// returned null; style the canvas's background as the fallback).

import { schedule, wake } from "./clock.ts";
import { motionAllowed, onMotionChange } from "./motion.ts";

export type Pointer = {
  /** Last position over the canvas, 0..1 with y up. */
  uv: [number, number];
  /** performance.now() of the last move; -Infinity before the first. */
  at: number;
  /** Whether the pointer is over the canvas now. */
  over: boolean;
};

export type Frame = {
  /** Seconds of animation shown so far; the scene's still time when motion is off. */
  time: number;
  /** Seconds since the last frame, at most 0.1; 0 when motion is off. */
  dt: number;
  /** performance.now() for this frame. */
  now: number;
  /** Backing-store size in pixels. */
  width: number;
  height: number;
  pointer: Pointer;
  /** False when motion is off: draw the settled state. */
  moving: boolean;
};

export type Drawer<O> = {
  draw(frame: Frame, options: O): void;
  destroy?(): void;
};

export type Scene<O extends object> = {
  name: string;
  defaults: O;
  /** The time drawn when motion is off. */
  still: number;
  /**
   * Prepares a canvas; null means this browser cannot run the scene. Call
   * `redraw` when something the scene shows changes outside a frame, such as
   * an image that finished loading while motion is off.
   */
  setup(canvas: HTMLCanvasElement, redraw: () => void): Drawer<O> | null;
};

export type MountOptions = {
  /** Largest backing-store width in pixels; the fill-rate cap. Default 1600. */
  maxWidth?: number;
};

export type Mounted<O> = {
  /** Changes some options and redraws. */
  set(options: Partial<O>): void;
  destroy(): void;
};

const DPR_CAP = 2;

export function defineScene<O extends object>(scene: Scene<O>): Scene<O> {
  return scene;
}

/**
 * Every option of `scene`, taken from `given` where it holds a defined value
 * and from the defaults elsewhere. Framework props pass through this, so a
 * prop that is removed returns its option to the default.
 */
export function resolveOptions<O extends object>(
  scene: Scene<O>,
  given: Partial<O>,
): O {
  const out = { ...scene.defaults };
  for (const key of Object.keys(out) as (keyof O)[]) {
    const value = given[key];
    if (value !== undefined) out[key] = value;
  }
  return out;
}

/** Runs `scene` on `canvas` until destroy(). Call it in the browser only. */
export function mount<O extends object>(
  scene: Scene<O>,
  canvas: HTMLCanvasElement,
  options: Partial<O> = {},
  { maxWidth = 1600 }: MountOptions = {},
): Mounted<O> {
  let current: O = { ...scene.defaults, ...options };
  canvas.dataset.scene = scene.name;
  let dirty = true;
  const drawer = scene.setup(canvas, invalidate);
  if (!drawer) {
    canvas.dataset.sceneState = "unsupported";
    return { set() {}, destroy() {} };
  }

  const pointer: Pointer = { uv: [0.5, 0.5], at: -Infinity, over: false };
  let intersecting = false;
  let time = 0;
  let last: number | undefined;

  function setState(state: string) {
    if (canvas.dataset.sceneState !== state) canvas.dataset.sceneState = state;
  }

  function fit() {
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    const scale = Math.min(
      DPR_CAP,
      window.devicePixelRatio || 1,
      maxWidth / Math.max(1, cw),
    );
    const w = Math.max(1, Math.round(cw * scale));
    const h = Math.max(1, Math.round(ch * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  }

  function invalidate() {
    dirty = true;
    wake();
  }

  const runner = {
    tick(now: number): boolean {
      // checkVisibility catches visibility:hidden and display:none ancestors,
      // which no observer reports; polling it keeps the loop alive meanwhile.
      const shown =
        intersecting &&
        !document.hidden &&
        canvas.checkVisibility({ visibilityProperty: true });
      const moving = motionAllowed();
      if (!shown) {
        last = undefined;
        setState("paused");
        return intersecting && moving;
      }
      if (!moving && !dirty) {
        last = undefined;
        return false;
      }
      const dt =
        moving && last !== undefined ? Math.min(0.1, (now - last) / 1000) : 0;
      last = moving ? now : undefined;
      time += dt;
      dirty = false;
      setState(moving ? "running" : "still");
      fit();
      drawer.draw(
        {
          time: moving ? time : scene.still,
          dt,
          now,
          width: canvas.width,
          height: canvas.height,
          pointer,
          moving,
        },
        current,
      );
      return moving;
    },
  };

  const seen = new IntersectionObserver((entries) => {
    intersecting = entries.at(-1)?.isIntersecting ?? false;
    invalidate();
  });
  seen.observe(canvas);
  const sized = new ResizeObserver(invalidate);
  sized.observe(canvas);

  function move(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer.uv = [
      (e.clientX - r.left) / r.width,
      1 - (e.clientY - r.top) / r.height,
    ];
    pointer.at = e.timeStamp;
    pointer.over = true;
    invalidate();
  }
  function leave() {
    pointer.over = false;
    invalidate();
  }
  canvas.addEventListener("pointermove", move, { passive: true });
  canvas.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", invalidate);
  const offMotion = onMotionChange(invalidate);
  const unschedule = schedule(runner);

  return {
    set(next) {
      current = { ...current, ...next };
      invalidate();
    },
    destroy() {
      unschedule();
      offMotion();
      document.removeEventListener("visibilitychange", invalidate);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      sized.disconnect();
      seen.disconnect();
      drawer.destroy?.();
      delete canvas.dataset.sceneState;
    },
  };
}
