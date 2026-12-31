// Films live markup like a camera: the set, an element holding any UI, is
// tilted in perspective inside its frame, drifts at one speed through a list
// of shots with a cut between them, and is seen through a lens that blurs it
// by its distance from the focus.
//
// The frame carries `data-shot-state`: "running", "paused" (off screen or
// hidden) or "still" (the stage holds a pose, or motion is off and it holds
// the middle of the first shot).

import { schedule, wake } from "../clock.ts";
import { motionAllowed } from "../motion.ts";
import { watchPresence } from "../presence.ts";
import { masks, radii, slope, type Tilt } from "./lens.ts";

export { slope, masks, type Slope, type Tilt } from "./lens.ts";

export type Pose = {
  /** Point of the set held at the frame's centre, 0..1 of its width and height. */
  at: [number, number];
  /** Degrees around x, y and z. A positive x tips the top away. */
  tilt: Tilt;
  /** Scale of the set: 1 fits its width to the frame. */
  zoom: number;
  /** Sharp point across the frame: 0 at the nearest edge, 1 at the farthest. */
  focus: number;
};

/** How much of the camera a view shows: flat markup, the tilt, the drift, or all with the lens. */
export const STAGES = ["flat", "tilt", "drift", "final"] as const;
export type ShotStage = (typeof STAGES)[number];

export type ShotOptions = {
  shots: Pose[];
  /** Seconds each shot runs before the cut. */
  hold: number;
  /** Drift in set pixels per second, the same in every shot. */
  speed: number;
  /** Drift direction across the set in degrees: 0 right, 90 down. */
  heading: number;
  /**
   * Blur in pixels, for a 1000px tall frame, one frame height of depth away
   * from focus. 0 turns the lens off.
   */
  aperture: number;
  /** CSS perspective of the frame in pixels. */
  perspective: number;
  stage: ShotStage;
};

export const shot = {
  name: "shot",
  defaults: {
    shots: [
      { at: [0.3, 0.3], tilt: [32, 0, -18], zoom: 1.7, focus: 0.45 },
      { at: [0.7, 0.55], tilt: [28, -14, 10], zoom: 2.2, focus: 0.45 },
      { at: [0.45, 0.75], tilt: [40, 8, -26], zoom: 1.5, focus: 0.45 },
    ],
    hold: 4,
    speed: 16,
    heading: -20,
    aperture: 36,
    perspective: 1400,
    stage: "final",
  } satisfies ShotOptions as ShotOptions,
};

const LAYERS = 5;

export type Filming = {
  set(options: Partial<ShotOptions>): void;
  destroy(): void;
};

type Size = { w: number; h: number };

/**
 * Where the camera stands at `time` seconds: the shot and its drifted pose.
 * The flat stage fits the whole set in the frame instead.
 */
export function poseAt(
  { shots, hold, speed, heading, stage }: ShotOptions,
  time: number,
  set: Size,
  frame: Size,
): Pose {
  const base = shots.length
    ? shots[stage === "tilt" ? 0 : Math.floor(time / hold) % shots.length]!
    : {
        at: [0.5, 0.5] as [number, number],
        tilt: [0, 0, 0] as Tilt,
        zoom: 1,
        focus: 0.5,
      };
  if (stage === "flat") {
    const fit = (frame.h * set.w) / Math.max(1, frame.w * set.h);
    return {
      ...base,
      at: [0.5, 0.5],
      tilt: [0, 0, 0],
      zoom: 0.9 * Math.min(1, fit),
    };
  }
  if (stage === "tilt") return base;
  // The drift passes the pose's own point halfway through the shot.
  const travel = speed * ((time % hold) - hold / 2);
  const h = heading * (Math.PI / 180);
  return {
    ...base,
    at: [
      base.at[0] + (Math.cos(h) * travel) / Math.max(1, set.w),
      base.at[1] + (Math.sin(h) * travel) / Math.max(1, set.h),
    ],
  };
}

/** Films `set` inside `frame` until destroy(). Call it in the browser only. */
export function shoot(
  frame: HTMLElement,
  set: HTMLElement,
  options: Partial<ShotOptions> = {},
): Filming {
  let current: ShotOptions = { ...shot.defaults, ...options };
  const frameStyle = frame.style.cssText;
  const setStyle = set.style.cssText;
  if (getComputedStyle(frame).position === "static") {
    frame.style.position = "relative";
  }
  frame.style.overflow = "hidden";
  Object.assign(set.style, {
    position: "absolute",
    left: "0",
    top: "0",
    transformOrigin: "0 0",
  });

  const lens = document.createElement("div");
  lens.setAttribute("aria-hidden", "true");
  lens.style.cssText = "position:absolute;inset:0;pointer-events:none";
  const layers = Array.from({ length: LAYERS }, () => {
    const layer = document.createElement("div");
    layer.style.cssText = "position:absolute;inset:0";
    lens.appendChild(layer);
    return layer;
  });
  frame.appendChild(lens);

  let dirty = true;
  let time = 0;
  let last: number | undefined;
  let blur = -1;

  function invalidate() {
    dirty = true;
    wake();
  }

  function setState(state: string) {
    if (frame.dataset.shotState !== state) frame.dataset.shotState = state;
  }

  function draw(t: number) {
    const fw = frame.clientWidth;
    const fh = frame.clientHeight;
    const sw = set.offsetWidth;
    const sh = set.offsetHeight;
    const pose = poseAt(current, t, { w: sw, h: sh }, { w: fw, h: fh });
    const [x, y, z] = pose.tilt;
    const scale = (pose.zoom * fw) / Math.max(1, sw);
    frame.style.perspective = `${current.perspective}px`;
    set.style.transform =
      `translate(${fw / 2}px, ${fh / 2}px) ` +
      `rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg) scale(${scale}) ` +
      `translate(${-pose.at[0] * sw}px, ${-pose.at[1] * sh}px)`;

    const aperture = (current.aperture * fh) / 1000;
    const lensOn = current.stage === "final" && aperture > 0;
    lens.hidden = !lensOn;
    if (!lensOn) return;
    if (blur !== aperture) {
      blur = aperture;
      radii(blur, LAYERS).forEach((r, i) => {
        layers[i]!.style.backdropFilter = `blur(${r.toFixed(2)}px)`;
      });
    }
    const list = masks(slope(pose.tilt), pose.focus, blur, fw, fh, LAYERS);
    list.forEach((mask, i) => {
      layers[i]!.hidden = mask === null;
      if (mask) layers[i]!.style.maskImage = mask;
    });
  }

  const runner = {
    tick(now: number): boolean {
      const moving =
        motionAllowed() &&
        (current.stage === "drift" || current.stage === "final");
      if (!presence.shown()) {
        last = undefined;
        setState("paused");
        return presence.onScreen() && moving;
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
      draw(moving ? time : current.hold / 2);
      return moving;
    },
  };

  const presence = watchPresence(frame, invalidate);
  const sized = new ResizeObserver(invalidate);
  sized.observe(frame);
  sized.observe(set);
  const unschedule = schedule(runner);

  return {
    set(next) {
      current = { ...current, ...next };
      invalidate();
    },
    destroy() {
      unschedule();
      presence.destroy();
      sized.disconnect();
      lens.remove();
      frame.style.cssText = frameStyle;
      set.style.cssText = setStyle;
      delete frame.dataset.shotState;
    },
  };
}
