// Fields for the glyphs scene. A field maps a point and a time to a weight in
// 0..1, and the scene draws the glyph of that weight. Points are in units of
// the canvas height: y runs 0..1 from the top, and x runs 0..aspect.

import { fbm3, hash, noise, noise3 } from "../noise.ts";

/** A weight in 0..1 for the point (x, y) at `t` seconds. */
export type Field = (x: number, y: number, t: number, aspect: number) => number;

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const fract = (v: number) => v - Math.floor(v);

/** Three ridges of sand that drift with the wind, with grains blown off the crests. */
function dunes(seed: number): Field {
  const layers = [
    { base: 0.3, amp: 0.16, freq: 1.1, drift: 0.018, fall: 9 },
    { base: 0.52, amp: 0.18, freq: 0.8, drift: 0.03, fall: 7 },
    { base: 0.76, amp: 0.15, freq: 0.55, drift: 0.045, fall: 5 },
  ];
  const crest = (k: number, x: number, t: number) => {
    const l = layers[k]!;
    const n = noise(x * l.freq + t * l.drift, k * 7.3, seed + k);
    // A folded noise gives the sharp crest and soft trough of a dune.
    return l.base - l.amp * (1 - Math.abs(n * 2 - 1)) ** 1.5 * 2 + l.amp;
  };
  return (x, y, t) => {
    let v = 0;
    for (let k = 0; k < layers.length; k++) {
      const top = crest(k, x, t);
      const d = y - top;
      if (d < -0.035) continue;
      if (d < 0) {
        // Grains lift off the crest and blow downwind.
        const g = hash(
          Math.floor(x * 90 - t * 14),
          Math.floor(y * 60),
          seed + k,
        );
        v = Math.max(v, g > 0.93 ? 0.3 : 0);
        continue;
      }
      const slope = crest(k, x + 0.01, t) - top;
      const lee = slope > 0 ? 0.55 : 1;
      const ripple =
        0.72 + 0.28 * noise3(x * 14 + y * 6, y * 42, t * 0.4, seed + 5);
      const body = Math.exp(-d * layers[k]!.fall);
      v = body * lee * ripple;
    }
    return clamp(v);
  };
}

/** One fire, centred on the bottom edge, that narrows as it climbs and sways. */
function flame(seed: number): Field {
  return (x, y, t, aspect) => {
    const rise = 1 - y;
    const sway =
      (noise(rise * 2 - t * 0.8, t * 0.3, seed + 5) - 0.5) * 0.18 * rise;
    const half = 0.34 * (1 - rise) ** 0.8 + 0.02;
    const ragged = (fbm3(x * 5, y * 4 + t * 1.6, t * 0.6, seed) - 0.5) * 1.0;
    const edge = Math.abs(x - aspect / 2 - sway) / half + ragged;
    const body = clamp(1.15 - edge) ** 0.8;
    const streak = noise3(x * 8, y * 6 + t * 2.6, t * 0.7, seed + 3);
    return body * (0.25 + 0.6 * streak);
  };
}

/** Sparks that rise, sway and fade as they climb. */
function embers(seed: number): Field {
  const per = 12;
  return (x, y, t) => {
    const gx = x * per;
    const gy = y * per * 0.5 + t * 0.9;
    const cx = Math.floor(gx);
    const cy = Math.floor(gy);
    const h = hash(cx, cy, seed);
    if (h > 0.22) return 0;
    const sway = Math.sin(t * 1.7 + h * 60) * 0.18;
    const dx = gx - cx - (0.25 + hash(cx, cy, seed + 1) * 0.5 + sway);
    const dy = (gy - cy - 0.5) * 2;
    const glow = 1 - Math.sqrt(dx * dx + dy * dy) / 0.5;
    if (glow <= 0) return 0;
    const twinkle = 0.65 + 0.35 * Math.sin(t * 8 + h * 400);
    return clamp(glow * (0.25 + 0.75 * y) * twinkle);
  };
}

/** Clouds that drift and change shape. */
function cloud(seed: number): Field {
  return (x, y, t) =>
    clamp((fbm3(x * 1.6 + t * 0.05, y * 1.6, t * 0.09, seed) - 0.42) / 0.45);
}

/** The level lines of a slowly changing height map. */
function contour(seed: number): Field {
  return (x, y, t) => {
    const h = fbm3(x * 1.3, y * 1.3, t * 0.07, seed);
    const phase = fract(h * 7);
    return clamp(1 - Math.min(phase, 1 - phase) / 0.18);
  };
}

/** Swells that roll across, brightest on their crests. */
function waves(seed: number): Field {
  return (x, y, t) => {
    const bend = fbm3(x * 0.9, y * 1.8, t * 0.08, seed) * 7;
    const h = 0.5 + 0.5 * Math.sin(x * 3 - t * 0.7 + y * 9 + bend);
    const crest = clamp((h - 0.7) / 0.3);
    return clamp(crest * (0.35 + 0.65 * y) + (h > 0.97 ? 0.15 : 0));
  };
}

const BURST_S = 4.2;

/** A blast from the centre: a ring that spreads and breaks up, then a pause. */
function burst(seed: number): Field {
  return (x, y, t, aspect) => {
    const p = fract(t / BURST_S) * 1.5;
    if (p > 1) return 0;
    const dx = x - aspect / 2;
    const dy = (y - 0.5) * 1.6;
    const d = Math.sqrt(dx * dx + dy * dy);
    const reach = Math.max(aspect, 1) * 0.5;
    const r = reach * (1 - (1 - p) ** 3);
    const angle = Math.atan2(dy, dx);
    const rough = noise(angle * 5 + 20, d * 6, seed);
    const ring = Math.exp(-(((d - r) / (0.05 + 0.08 * p)) ** 2));
    const core = (1 - p) ** 3 * Math.exp(-d / 0.12);
    return clamp((ring * (0.35 + 0.9 * rough) + core) * (1 - p * 0.7));
  };
}

export const FIELDS = {
  dunes,
  flame,
  embers,
  cloud,
  contour,
  waves,
  burst,
} as const;

export type FieldName = keyof typeof FIELDS;

export const FIELD_NAMES = Object.keys(FIELDS) as FieldName[];
