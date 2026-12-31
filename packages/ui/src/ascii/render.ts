// Draws one stage of a built frame into a 2D context, in backing-store pixels.

import type { Built as Scene } from "./build.ts";
import type { Field } from "./pipeline.ts";

export const STAGES = [
  "source",
  "keyed",
  "band",
  "tile",
  "matted",
  "final",
] as const;

export type AsciiStage = (typeof STAGES)[number];

export type FinalEffects = {
  /** Pointer position and radius in cell units. */
  pointer?: { x: number; y: number; r: number };
  /** 0 shows nothing, 1 shows every row; rows appear from the bottom. */
  reveal?: number;
  time?: number;
  showRim?: boolean;
};

/** Colours a 2D context accepts. */
export type Inks = {
  ink: string;
  background: string;
  /** Outermost first. */
  rim: readonly string[];
};
const DOTS = new Set(["●", "•", "⬤"]);

const sprites = new Map<string, HTMLCanvasElement>();

/** An `ink` glyph on a transparent square of `size` device pixels. */
function sprite(glyph: string, size: number, ink: string): HTMLCanvasElement {
  const key = `${glyph}@${size}@${ink}`;
  const hit = sprites.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.fillStyle = ink;
  if (DOTS.has(glyph)) {
    // Font dots sit small and off-centre; the effect's dot fills its cell.
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(size * 1.05)}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
    ctx.fillText(glyph, size / 2, size / 2 + size * 0.05);
  }
  if (sprites.size > 256) sprites.clear();
  sprites.set(key, c);
  return c;
}

export type Grid = { s: number; ox: number; oy: number };

/** Cell size and offset that centre the field in a `width` x `height` box. */
export function grid(width: number, height: number, field: Field): Grid {
  const s = Math.min(width / field.cols, height / field.rows);
  return {
    s,
    ox: (width - s * field.cols) / 2,
    oy: (height - s * field.rows) / 2,
  };
}

function drawImageContain(
  ctx: CanvasRenderingContext2D,
  img: HTMLCanvasElement,
  w: number,
  h: number,
) {
  const k = Math.min(w / img.width, h / img.height);
  const dw = img.width * k;
  const dh = img.height * k;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/**
 * Draws `stage` over the whole `w` x `h` context. The band, tile and matted
 * stages show one band, `band`; the final stage takes the effects in `fx`.
 */
export function drawStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: Scene,
  stage: AsciiStage,
  band: number,
  inks: Inks,
  fx: FinalEffects = {},
) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, w, h);
  switch (stage) {
    case "source":
      drawImageContain(ctx, scene.work, w, h);
      return;
    case "keyed":
      ctx.fillStyle = inks.background;
      ctx.fillRect(0, 0, w, h);
      drawImageContain(ctx, scene.keyed, w, h);
      return;
    case "band":
      drawBand(ctx, scene, band, w, h, inks);
      return;
    case "tile":
      drawTile(ctx, scene, band, w, h, inks);
      return;
    case "matted":
      drawGlyphs(ctx, scene, w, h, inks, { only: band });
      return;
    case "final":
      drawGlyphs(ctx, scene, w, h, inks, fx);
      return;
  }
}

function drawBand(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  band: number,
  w: number,
  h: number,
  inks: Inks,
) {
  const { field, bands } = scene;
  const g = grid(w, h, field);
  ctx.fillStyle = inks.background;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = inks.ink;
  for (let c = 0; c < bands.index.length; c++) {
    if (bands.index[c] !== band) continue;
    const x = c % field.cols;
    const y = (c / field.cols) | 0;
    ctx.fillRect(g.ox + x * g.s, g.oy + y * g.s, g.s + 0.5, g.s + 0.5);
  }
}

function drawTile(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  band: number,
  w: number,
  h: number,
  inks: Inks,
) {
  const { field } = scene;
  const g = grid(w, h, field);
  const img = sprite(
    scene.glyphs[band] ?? "?",
    Math.max(4, Math.round(g.s * 2)),
    inks.ink,
  );
  ctx.fillStyle = inks.background;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 0.85;
  for (let y = 0; y < field.rows; y++) {
    for (let x = 0; x < field.cols; x++) {
      ctx.drawImage(img, g.ox + x * g.s, g.oy + y * g.s, g.s, g.s);
    }
  }
  ctx.globalAlpha = 1;
}

/** A cheap hash so the reveal's flicker is stable within a frame. */
function noise(c: number, t: number): number {
  let n = (c * 374761393 + t * 668265263) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function drawGlyphs(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  w: number,
  h: number,
  inks: Inks,
  fx: FinalEffects & { only?: number },
) {
  const { field, bands, glyphs } = scene;
  const g = grid(w, h, field);
  const px = Math.max(4, Math.round(g.s * 2));
  const art = glyphs.map((ch) => sprite(ch, px, inks.ink));
  const dot = sprite("·", px, inks.ink);
  const last = bands.count - 1;
  const reveal = fx.reveal ?? 1;
  const front = field.rows * (1 - reveal);
  const tick = Math.floor((fx.time ?? 0) / 60);
  const p = fx.pointer;

  ctx.fillStyle = inks.background;
  if (fx.only !== undefined) ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < field.rows; y++) {
    if (y < front - 0.5) continue;
    const edge = y - front < 3;
    for (let x = 0; x < field.cols; x++) {
      const c = y * field.cols + x;
      let band = bands.index[c]!;
      let scale = 1;
      let lift = 0;
      if (p) {
        const d = Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y);
        if (d < p.r) {
          const f = 1 - d / p.r;
          lift = f * f;
        }
      }
      if (band < 0) {
        if (lift > 0 && fx.only === undefined) {
          ctx.globalAlpha = lift * 0.5;
          ctx.drawImage(dot, g.ox + x * g.s, g.oy + y * g.s, g.s, g.s);
        }
        continue;
      }
      if (fx.only !== undefined && band !== fx.only) continue;
      const cx = g.ox + x * g.s;
      const cy = g.oy + y * g.s;
      const depth = scene.rim[c];
      if (fx.showRim && depth && !edge && lift === 0) {
        const shade = Math.min(
          inks.rim.length - 1,
          depth - 1 + (bands.level[c]! < 0.5 ? 1 : 0),
        );
        const inset = g.s * 0.06;
        ctx.globalAlpha = 1;
        ctx.fillStyle = inks.rim[shade] ?? inks.ink;
        ctx.fillRect(cx + inset, cy + inset, g.s - 2 * inset, g.s - 2 * inset);
        continue;
      }
      let alpha = fx.only === undefined ? 0.45 + 0.55 * bands.level[c]! : 1;
      if (lift > 0) {
        band = Math.min(last, band + Math.round(lift * 2));
        scale += lift * 0.6;
        alpha = Math.min(1, alpha + lift);
      }
      if (edge) {
        band = Math.floor(noise(c, tick) * bands.count);
        alpha = 1;
      }
      const s = g.s * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(art[band]!, cx + (g.s - s) / 2, cy + (g.s - s) / 2, s, s);
    }
  }
  ctx.globalAlpha = 1;
}
