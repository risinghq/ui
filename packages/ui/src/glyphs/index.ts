// A moving field drawn in text glyphs on a canvas: dunes, flame, embers and
// the like. The field changes in steps of `fps`, so it reads as frames of
// type rather than a smooth gradient. One fillText per row keeps a full-width
// field cheap; nothing is drawn between steps.

import { palette } from "../paint.ts";
import { defineScene } from "../scene.ts";
import { FIELDS, type Field, type FieldName } from "./fields.ts";

export { FIELD_NAMES, FIELDS, type Field, type FieldName } from "./fields.ts";

export type GlyphsOptions = {
  /** A built-in field, or a function of a point and a time. */
  field: FieldName | Field;
  /** Picks the noise of a built-in field; the same seed draws the same field. */
  seed: number;
  /** Glyph size in CSS pixels. Rows are 1.2 times as tall. */
  size: number;
  /** Glyphs from empty to heaviest. */
  ramp: string;
  /**
   * The glyph colour, any CSS colour, theme variables included.
   * "currentColor" takes the canvas's `color`.
   */
  ink: string;
  /** Frames a second. */
  fps: number;
  /** How fast time runs; 0 holds the field still. */
  speed: number;
};

/** A time at which every built-in field shows its shape. */
const STILL = 1.5;
const LINE = 1.2;

export const glyphs = defineScene<GlyphsOptions>({
  name: "glyphs",
  defaults: {
    field: "cloud",
    seed: 1,
    size: 10,
    ramp: " .:-=+*#%@",
    ink: "currentColor",
    fps: 12,
    speed: 1,
  },
  still: STILL,
  setup(canvas, redraw) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let stale = true;
    const restyle = () => {
      stale = true;
      redraw();
    };
    const colors = palette(canvas, restyle);
    void document.fonts?.ready.then(restyle);

    let drawn = "";
    let lastOptions: GlyphsOptions | undefined;
    let field: Field | undefined;
    let fieldKey: unknown;

    return {
      draw(frame, o) {
        const fps = Math.max(1, o.fps);
        const step = Math.floor(frame.time * fps);
        const key = `${step}|${frame.width}|${frame.height}`;
        if (!stale && o === lastOptions && key === drawn) return;
        stale = false;
        lastOptions = o;
        drawn = key;

        const given =
          typeof o.field === "function" ? o.field : o.field + o.seed;
        if (given !== fieldKey) {
          fieldKey = given;
          field =
            typeof o.field === "function"
              ? o.field
              : (FIELDS[o.field] ?? FIELDS.cloud)(o.seed);
        }

        const style = getComputedStyle(canvas);
        const scale = frame.width / Math.max(1, canvas.clientWidth);
        const px = o.size * scale;
        const line = px * LINE;
        ctx.font = `${px}px ${style.fontFamily || "monospace"}`;
        ctx.textBaseline = "top";
        ctx.fillStyle =
          o.ink === "currentColor" ? style.color : colors.css(o.ink);
        ctx.clearRect(0, 0, frame.width, frame.height);

        const advance = ctx.measureText("M").width || px * 0.6;
        const cols = Math.ceil(frame.width / advance);
        const rows = Math.ceil(frame.height / line);
        const ramp = Array.from(o.ramp);
        const last = ramp.length - 1;
        const unit = frame.height || 1;
        const aspect = frame.width / unit;
        const t = (step / fps) * o.speed;
        const at = frame.moving ? t : STILL;

        for (let r = 0; r < rows; r++) {
          const y = ((r + 0.5) * line) / unit;
          let text = "";
          for (let c = 0; c < cols; c++) {
            const v = field!(((c + 0.5) * advance) / unit, y, at, aspect);
            text += ramp[Math.min(last, Math.floor(v * (last + 1)))];
          }
          if (text.trim()) ctx.fillText(text, 0, r * line);
        }
      },
      destroy() {
        colors.destroy();
      },
    };
  },
});
