// A solid drawn the way an engraver would: level cuts stacked along its height,
// each filled with the paper colour and outlined in ink. Cuts are drawn from
// the far one to the near one, so a near cut hides the lines behind it. The
// cuts do not depend on the angle, so a solid is traced once and turning it
// only moves points.

import { palette } from "../paint.ts";
import { defineScene } from "../scene.ts";
import { cut, type Loop, type Solid } from "./contour.ts";

export type { Solid } from "./contour.ts";

export type EngravingOptions = {
  /** What to draw. Several solids turn into each other as `progress` runs. */
  solids: readonly Solid[];
  /**
   * 0 shows the first solid and 1 the last. Null follows `--scrub`, which a
   * `data-scrub` ancestor runs as it crosses the viewport.
   */
  progress: number | null;
  /** Cuts through the height of the cube. */
  cuts: number;
  /** The angle around the upright axis, in turns. */
  turn: number;
  /** Turns added from progress 0 to 1. */
  sweep: number;
  /** Turns a minute, whatever the progress. */
  spin: number;
  /** How far the solid leans towards the viewer, in turns. */
  tilt: number;
  /** How far it leans to its side, in turns. */
  roll: number;
  /** Line width in CSS pixels. */
  line: number;
  /** The line colour, any CSS colour, theme variables included. */
  ink: string;
  /** The fill that hides the lines behind; the colour under the canvas. */
  paper: string;
};

const TAU = Math.PI * 2;
/** The part of the way between two solids spent changing; they hold before and after. */
const CHANGE = 0.5;
/** How far the cuts at the change fan out, in radians, and over what height. */
const FAN = 1.1;
const FAN_HEIGHT = 0.16;

const smoothstep = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** A coin standing on its edge, with a milled rim and a raised mark. */
export const coin: Solid = (x, y, z) => {
  const r = Math.hypot(x, y);
  const a = Math.atan2(y, x);
  const milled = 0.94 + 0.025 * Math.sign(Math.sin(a * 36));
  const ring = smoothstep(0.7, 0.74, r);
  const bar = smoothstep(0.16, 0.12, Math.abs(Math.abs(x + y * 0.35) - 0.24));
  const mark = bar * smoothstep(0.48, 0.44, Math.abs(y));
  const half = 0.15 + 0.09 * Math.max(ring, mark);
  return Math.max(r - milled, Math.abs(z) - half);
};

const traced = new WeakMap<Solid, Map<string, Loop[]>>();

function loops(solid: Solid, index: number, count: number): Loop[] {
  let cuts = traced.get(solid);
  if (!cuts) traced.set(solid, (cuts = new Map()));
  const key = `${index}/${count}`;
  let found = cuts.get(key);
  if (!found) {
    found = cut(solid, ((index + 0.5) / count) * 2 - 1);
    cuts.set(key, found);
  }
  return found;
}

export const engraving = defineScene<EngravingOptions>({
  name: "engraving",
  defaults: {
    solids: [coin],
    progress: 0,
    cuts: 44,
    turn: 0.1,
    sweep: 0,
    spin: 1,
    tilt: 0.07,
    roll: 0.03,
    line: 1,
    ink: "currentColor",
    paper: "#fff",
  },
  still: 0,
  setup(canvas, redraw) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const colors = palette(canvas, redraw);
    const style = getComputedStyle(canvas);
    let drawn = "";
    let options: EngravingOptions | undefined;

    return {
      draw(frame, o) {
        const { width, height } = frame;
        const progress = Math.min(
          1,
          Math.max(
            0,
            o.progress ?? (Number(style.getPropertyValue("--scrub")) || 0),
          ),
        );
        const turn =
          (o.turn + o.sweep * progress + (o.spin * frame.time) / 60) * TAU;
        const ink = o.ink === "currentColor" ? style.color : colors.css(o.ink);
        const paper = colors.css(o.paper);

        const state = [width, height, progress, turn, ink, paper].join();
        if (frame.moving && state === drawn && o === options) return;
        [drawn, options] = [state, o];

        const last = o.solids.length - 1;
        const at = Math.min(Math.floor(progress * last), Math.max(0, last - 1));
        const from = o.solids[at];
        const to = o.solids[at + 1] ?? from;
        if (!from || !to) return;
        const change =
          last > 0
            ? Math.min(
                1,
                Math.max(0, (progress * last - at - 0.5) / CHANGE + 0.5),
              )
            : 0;

        const ct = Math.cos(o.tilt * TAU);
        const st = Math.sin(o.tilt * TAU);
        const cr = Math.cos(o.roll * TAU);
        const sr = Math.sin(o.roll * TAU);
        // The corner of the cube furthest from the axis stays on the canvas.
        const size = Math.min(width, height) / 2.5;
        const scale = width / Math.max(1, canvas.clientWidth);

        ctx.clearRect(0, 0, width, height);
        ctx.lineWidth = o.line * scale;
        ctx.lineJoin = "round";
        ctx.strokeStyle = ink;
        ctx.fillStyle = paper;

        for (let n = 0; n < o.cuts; n++) {
          // The near cuts are the high ones while the solid leans forward.
          const k = st >= 0 ? n : o.cuts - 1 - n;
          const v = (k + 0.5) / o.cuts;
          const solid = v < change ? to : from;
          const away = (v - change) / FAN_HEIGHT;
          const fan = FAN * Math.sin(Math.PI * change) * Math.exp(-away * away);
          const ca = Math.cos(turn + fan);
          const sa = Math.sin(turn + fan);
          const y = v * 2 - 1;

          ctx.beginPath();
          for (const loop of loops(solid, k, o.cuts)) {
            for (let i = 0; i < loop.length; i += 2) {
              const x = loop[i] as number;
              const z = loop[i + 1] as number;
              const across = x * ca + z * sa;
              const up = y * ct - (z * ca - x * sa) * st;
              const px = width / 2 + (across * cr - up * sr) * size;
              const py = height / 2 - (across * sr + up * cr) * size;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
          }
          ctx.fill("evenodd");
          ctx.stroke();
        }
      },
      destroy: () => colors.destroy(),
    };
  },
});
