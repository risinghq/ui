// A subject drawn in glyphs: the background keyed out, the brightness cut into
// bands, one glyph per band, a blue rim around the silhouette and a swell that
// follows the pointer. After an After Effects breakdown by easebysrish;
// ui.rising.sh/effects/ascii/ walks through each stage.

import { palette } from "../paint.ts";
import { defineScene } from "../scene.ts";
import { urlSource, type Source as AsciiSource } from "../source.ts";
import { build } from "./build.ts";
import { drawStage, grid, type AsciiStage } from "./render.ts";

export { STAGES, type AsciiStage } from "./render.ts";
export {
  imageSource,
  urlSource,
  videoSource,
  type SourceFrame as AsciiFrame,
  type Source as AsciiSource,
} from "../source.ts";

export type AsciiOptions = {
  /**
   * What to draw: a source, or the URL of a video or an image. A source can
   * be shared by many canvases; a URL opens one source per canvas.
   */
  source: AsciiSource | string | null;
  /** How far down the breakdown to draw; "final" is the full effect. */
  stage: AsciiStage;
  /** The band the band, tile and matted stages show; 0 is the darkest. */
  band: number;
  /** Grid columns; rows follow the source's aspect with square cells. */
  cols: number;
  /** One glyph per band, darkest first. Its length sets the band count. */
  glyphs: string;
  /** Whether the silhouette's outer cells are drawn as a blue rim. */
  rim: boolean;
  /** Whether rows rise in from the bottom when a source starts. */
  reveal: boolean;
  /** Whether glyphs swell around the pointer. */
  pointer: boolean;
  /** The glyph colour, any CSS colour, theme variables included. */
  ink: string;
  /** What the breakdown stages draw behind the cells; the final stage is clear. */
  background: string;
  /** The rim's shades, outermost first. */
  rimShades: readonly [string, string, string];
};

const REVEAL_S = 1.6;
/** The swell's radius in cells. */
const SWELL = 7;

export const ascii = defineScene<AsciiOptions>({
  name: "ascii",
  defaults: {
    source: null,
    stage: "final",
    band: 0,
    cols: 45,
    glyphs: "/1X●",
    rim: true,
    reveal: true,
    pointer: true,
    ink: "#f4f4f2",
    background: "#000",
    rimShades: ["#5aa6ff", "#2f7cf0", "#1c56c8"],
  },
  still: 0,
  setup(canvas, redraw) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    let given: AsciiOptions["source"] = null;
    let source: AsciiSource | null = null;
    let unsubscribe = () => {};
    /** Scene time of the source's first drawn frame. */
    let startedAt: number | undefined;
    /** The eased pointer in backing-store pixels; null while it is away. */
    let eased: { x: number; y: number } | null = null;
    const colors = palette(canvas, redraw);

    function release() {
      unsubscribe();
      if (typeof given === "string") source?.stop();
    }

    function use(next: AsciiOptions["source"]) {
      if (next === given) return;
      release();
      given = next;
      source = typeof next === "string" ? urlSource(next) : next;
      unsubscribe = source?.onFrame(redraw) ?? (() => {});
      startedAt = undefined;
    }

    return {
      draw(frame, o) {
        use(o.source);
        const f = source?.frame();
        if (!f) {
          ctx.clearRect(0, 0, frame.width, frame.height);
          return;
        }
        startedAt ??= frame.time;
        const built = build(f, o.cols, [...o.glyphs]);
        const t = Math.min(1, (frame.time - startedAt) / REVEAL_S);
        const reveal = o.reveal && frame.moving ? 1 - (1 - t) ** 3 : 1;

        const p = frame.pointer;
        if (o.pointer && frame.moving && p.over) {
          const x = p.uv[0] * frame.width;
          const y = (1 - p.uv[1]) * frame.height;
          // The swell trails the pointer a little; it starts where it enters.
          const k = eased ? 1 - Math.exp(-frame.dt * 17) : 1;
          eased ??= { x, y };
          eased.x += (x - eased.x) * k;
          eased.y += (y - eased.y) * k;
        } else {
          eased = null;
        }
        const g = grid(frame.width, frame.height, built.field);

        const inks = {
          ink: colors.css(o.ink),
          background: colors.css(o.background),
          rim: o.rimShades.map(colors.css),
        };
        drawStage(
          ctx,
          frame.width,
          frame.height,
          built,
          o.stage,
          o.band,
          inks,
          {
            reveal,
            time: frame.now,
            showRim: o.rim,
            pointer: eased
              ? {
                  x: (eased.x - g.ox) / g.s,
                  y: (eased.y - g.oy) / g.s,
                  r: SWELL,
                }
              : undefined,
          },
        );
      },
      destroy() {
        release();
        colors.destroy();
      },
    };
  },
});
