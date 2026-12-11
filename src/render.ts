import type { Bands, Field } from "./pipeline.ts";

/** Everything one frame of the source produces, shared by every stage view. */
export type Scene = {
  /** The source scaled to the working size. */
  work: HTMLCanvasElement;
  /** The source with the background keyed out. */
  keyed: HTMLCanvasElement;
  field: Field;
  bands: Bands;
  rim: Uint8Array;
  /** One glyph per band, darkest band first. */
  glyphs: string[];
};

export type Stage =
  | { kind: "source" }
  | { kind: "keyed" }
  | { kind: "band"; band: number }
  | { kind: "tile"; band: number }
  | { kind: "matted"; band: number }
  | { kind: "final" };

export type FinalEffects = {
  /** Pointer position and radius in cell units. */
  pointer?: { x: number; y: number; r: number };
  /** 0 shows nothing, 1 shows every row; rows appear from the bottom. */
  reveal?: number;
  time?: number;
  showRim?: boolean;
};

/** Rim shades, outermost and brightest first. */
const RIM_SHADES = ["#5aa6ff", "#2f7cf0", "#1c56c8"];
const INK = "#f4f4f2";
const DOTS = new Set(["●", "•", "⬤"]);

const sprites = new Map<string, HTMLCanvasElement>();

/** A white glyph on a transparent square of `size` device pixels. */
function sprite(glyph: string, size: number): HTMLCanvasElement {
  const key = `${glyph}@${size}`;
  const hit = sprites.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  ctx.fillStyle = INK;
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

/** Size a canvas's backing store to its CSS box and return a context in CSS pixels. */
export function fit(
  canvas: HTMLCanvasElement,
): CanvasRenderingContext2D | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
  const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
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

export function drawStage(
  canvas: HTMLCanvasElement,
  scene: Scene,
  stage: Stage,
  fx: FinalEffects = {},
) {
  const ctx = fit(canvas);
  if (!ctx) return;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  ctx.clearRect(0, 0, w, h);
  switch (stage.kind) {
    case "source":
      drawImageContain(ctx, scene.work, w, h);
      return;
    case "keyed":
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      drawImageContain(ctx, scene.keyed, w, h);
      return;
    case "band":
      drawBand(ctx, scene, stage.band, w, h);
      return;
    case "tile":
      drawTile(ctx, scene, stage.band, w, h);
      return;
    case "matted":
      drawGlyphs(ctx, scene, w, h, { only: stage.band });
      return;
    case "final":
      drawGlyphs(ctx, scene, w, h, fx);
      return;
  }
}

function drawBand(
  ctx: CanvasRenderingContext2D,
  scene: Scene,
  band: number,
  w: number,
  h: number,
) {
  const { field, bands } = scene;
  const g = grid(w, h, field);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = INK;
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
) {
  const { field } = scene;
  const g = grid(w, h, field);
  const img = sprite(
    scene.glyphs[band] ?? "?",
    Math.max(4, Math.round(g.s * 2)),
  );
  ctx.fillStyle = "#000";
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
  fx: FinalEffects & { only?: number },
) {
  const { field, bands, glyphs } = scene;
  const g = grid(w, h, field);
  const px = Math.max(4, Math.round(g.s * 2));
  const art = glyphs.map((ch) => sprite(ch, px));
  const dot = sprite("·", px);
  const last = bands.count - 1;
  const reveal = fx.reveal ?? 1;
  const front = field.rows * (1 - reveal);
  const tick = Math.floor((fx.time ?? 0) / 60);
  const p = fx.pointer;

  ctx.fillStyle = "#000";
  if (fx.only !== undefined) ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < field.rows; y++) {
    if (y < front - 0.5) continue;
    const edge = y - front < 3;
    for (let x = 0; x < field.cols; x++) {
      const c = y * field.cols + x;
      let band = bands.index[c];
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
          RIM_SHADES.length - 1,
          depth - 1 + (bands.level[c] < 0.5 ? 1 : 0),
        );
        const inset = g.s * 0.06;
        ctx.globalAlpha = 1;
        ctx.fillStyle = RIM_SHADES[shade];
        ctx.fillRect(cx + inset, cy + inset, g.s - 2 * inset, g.s - 2 * inset);
        continue;
      }
      let alpha = fx.only === undefined ? 0.45 + 0.55 * bands.level[c] : 1;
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
      ctx.drawImage(art[band], cx + (g.s - s) / 2, cy + (g.s - s) / 2, s, s);
    }
  }
  ctx.globalAlpha = 1;
}
