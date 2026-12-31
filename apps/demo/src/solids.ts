import type { Solid } from "@risinghq/ui/engraving";

const box = (
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  r = 0,
) => {
  const a = Math.abs(x) - w + r,
    b = Math.abs(y) - h + r,
    c = Math.abs(z) - d + r;
  return (
    Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) +
    Math.min(0, Math.max(a, b, c)) -
    r
  );
};
const disc = (x: number, y: number, z: number, r: number, d: number) =>
  Math.max(Math.hypot(x, y) - r, Math.abs(z) - d);

export const padlock: Solid = (x, y, z) => {
  const body = box(x, y + 0.36, z, 0.66, 0.56, 0.3, 0.12);
  const a = Math.max(0, y - 0.42);
  const arch = Math.hypot(Math.hypot(x, a) - 0.4, z) - 0.125;
  const shackle = Math.max(arch, 0.1 - y);
  const hole = Math.min(
    disc(x, y + 0.24, z - 0.3, 0.15, 0.14),
    box(x, y + 0.5, z - 0.3, 0.06, 0.22, 0.14),
  );
  return Math.min(Math.max(body, -hole), shackle);
};

const fullLaptop: Solid = (x, y, z) => {
  const by = y + 0.62;
  let base = box(x, by, z - 0.1, 0.92, 0.07, 0.6, 0.05);
  const kx = Math.abs(((x + 2) % 0.15) - 0.075) - 0.05;
  const kz = Math.abs(((z + 2) % 0.15) - 0.075) - 0.05;
  const keys = Math.max(kx, kz, Math.abs(x) - 0.78, Math.abs(z + 0.1) - 0.3);
  base = Math.min(base, Math.max(keys, Math.abs(by - 0.08) - 0.05));
  const c = Math.cos(0.3),
    s = Math.sin(0.3);
  const ly = (y + 0.56) * c - (z + 0.5) * s;
  const lz = (y + 0.56) * s + (z + 0.5) * c;
  const lid = box(x, ly - 0.66, lz, 0.92, 0.66, 0.05, 0.04);
  const glass = box(x, ly - 0.68, lz - 0.06, 0.8, 0.54, 0.04);
  return Math.min(base, Math.max(lid, -glass));
};

export const stopwatch: Solid = (x, y, z) => {
  const cy = y + 0.14;
  const r = Math.hypot(x, cy);
  const body = Math.max(r - 0.78, Math.abs(z) - 0.2);
  const face = Math.max(r - 0.64, 0.12 - z);
  const a = Math.atan2(cy, x);
  const tick = Math.max(
    Math.abs(r - 0.55) - 0.06,
    (Math.abs(Math.sin(a * 6)) * r) / 6 - 0.025,
    Math.abs(z - 0.12) - 0.05,
  );
  const hx = x * 0.8 + cy * 0.6,
    hy = cy * 0.8 - x * 0.6;
  const hand = box(hx, hy - 0.18, z - 0.14, 0.04, 0.28, 0.05);
  const stem = box(x, y - 0.74, z, 0.1, 0.12, 0.1, 0.03);
  const crown = box(x, y - 0.9, z, 0.22, 0.07, 0.15, 0.05);
  const ux = (x - 0.6) * Math.SQRT1_2 + (y - 0.5) * Math.SQRT1_2,
    uy = (y - 0.5) * Math.SQRT1_2 - (x - 0.6) * Math.SQRT1_2;
  const side = box(ux, uy, z, 0.12, 0.08, 0.1, 0.03);
  return Math.min(Math.max(body, -face), tick, hand, stem, crown, side);
};

/** Drawn smaller, so its corners stay on the canvas as it turns. */
export const laptop: Solid = (x, y, z) =>
  fullLaptop(x / 0.78, y / 0.78, z / 0.78) * 0.78;
