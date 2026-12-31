// A picture drawn in a few tones: the canvas is cut into square cells, each
// cell's brightness is compared with a threshold from an ordered Bayer matrix
// or from noise, and the result picks a tone between ink and paper. With no
// source it dithers a slow drifting field.

import {
  dropTexture,
  FULLSCREEN_VERTEX,
  fullscreen,
  present,
  program,
  sharedGL,
  texture,
  viewport,
} from "../gl.ts";
import { palette } from "../paint.ts";
import { defineScene } from "../scene.ts";
import { urlSource, type Source, type SourceFrame } from "../source.ts";
import { FRAGMENT } from "./shader.ts";

export {
  imageSource,
  urlSource,
  videoSource,
  type Source,
  type SourceFrame,
} from "../source.ts";

/** How far the breakdown goes: the tone, cut into cells, cut into flat tones, or dithered. */
export const STAGES = ["tone", "pixelate", "quantize", "final"] as const;
export type DitherStage = (typeof STAGES)[number];

export const PATTERNS = ["bayer-2", "bayer-4", "bayer-8", "noise"] as const;
export type DitherPattern = (typeof PATTERNS)[number];

export type DitherOptions = {
  /**
   * What to draw: a source, or the URL of a video or an image. Null draws a
   * drifting field. A URL opens one source per canvas.
   */
  source: Source | string | null;
  stage: DitherStage;
  /** The threshold: a Bayer matrix of that size, or noise. */
  pattern: DitherPattern;
  /** Cell size in CSS pixels. */
  cell: number;
  /** Tones from ink to paper, 2 or more; 2 is one bit. */
  levels: number;
  /** Contrast around mid grey; 1 leaves the picture as it is. */
  contrast: number;
  /** Brightness added before the threshold, -1..1. */
  exposure: number;
  /** The darkest tone, any CSS colour, theme variables included. */
  ink: string;
  /** The lightest tone. */
  paper: string;
  /** Whether the pointer lights the cells around it. */
  pointer: boolean;
  /** How fast the generated field drifts; 0 holds it. */
  speed: number;
};

/** How fast the pointer light fades in and out, per second. */
const LIGHT_RATE = 6;

export const dither = defineScene<DitherOptions>({
  name: "dither",
  defaults: {
    source: null,
    stage: "final",
    pattern: "bayer-4",
    cell: 3,
    levels: 2,
    contrast: 1.2,
    exposure: 0,
    ink: "#14161a",
    paper: "#f4f4f2",
    pointer: true,
    speed: 1,
  },
  still: 6,
  setup(canvas, redraw) {
    const shared = sharedGL();
    if (!shared) return null;
    const { gl } = shared;
    const key = `dither-${Math.random()}`;
    const colors = palette(canvas, redraw);
    let given: DitherOptions["source"] = null;
    let source: Source | null = null;
    let unsubscribe = () => {};
    let uploaded: SourceFrame | null = null;
    let bound: WebGLTexture | null = null;
    let drift = 0;
    const light = { x: 0.5, y: 0.5, s: 0 };

    function release() {
      unsubscribe();
      if (typeof given === "string") source?.stop();
    }

    function use(next: DitherOptions["source"]) {
      if (next === given) return;
      release();
      given = next;
      source = typeof next === "string" ? urlSource(next) : next;
      unsubscribe = source?.onFrame(redraw) ?? (() => {});
      uploaded = null;
    }

    return {
      draw(frame, o) {
        if (gl.isContextLost()) return;
        use(o.source);
        const f = source?.frame() ?? null;
        drift = frame.moving ? drift + frame.dt * o.speed : frame.time;

        const p = frame.pointer;
        const on = o.pointer && frame.moving && p.over;
        const k = frame.moving ? 1 - Math.exp(-frame.dt * LIGHT_RATE) : 1;
        if (on && light.s === 0) [light.x, light.y] = p.uv;
        const follow = Math.min(1, k * 2);
        light.x += (p.uv[0] - light.x) * follow;
        light.y += (p.uv[1] - light.y) * follow;
        light.s += ((on ? 1 : 0) - light.s) * k;
        if (light.s < 0.01 && !on) light.s = 0;

        const prog = program(gl, "dither", FULLSCREEN_VERTEX, FRAGMENT);
        gl.useProgram(prog);
        viewport(shared, frame.width, frame.height);
        // A restored context hands back a new, empty texture.
        const t = texture(gl, key);
        if (t !== bound) [bound, uploaded] = [t, null];
        if (f && f !== uploaded) {
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            f.image as TexImageSource,
          );
          uploaded = f;
        }
        const at = (name: string) => gl.getUniformLocation(prog, name);
        const scale = frame.width / Math.max(1, canvas.clientWidth);
        gl.uniform2f(at("u_res"), frame.width, frame.height);
        gl.uniform1f(at("u_cell"), Math.max(1, Math.round(o.cell * scale)));
        gl.uniform1f(at("u_time"), drift);
        gl.uniform1i(at("u_has"), f ? 1 : 0);
        gl.uniform1i(at("u_src"), 0);
        const cover = f ? coverScale(f, frame.width, frame.height) : [1, 1];
        gl.uniform2f(at("u_cover"), cover[0]!, cover[1]!);
        gl.uniform1i(at("u_mirror"), f?.mirror ? 1 : 0);
        gl.uniform1i(at("u_pattern"), Math.max(0, PATTERNS.indexOf(o.pattern)));
        gl.uniform1i(at("u_stage"), Math.max(0, STAGES.indexOf(o.stage)));
        gl.uniform1f(at("u_levels"), Math.max(2, Math.round(o.levels)));
        gl.uniform1f(at("u_contrast"), o.contrast);
        gl.uniform1f(at("u_exposure"), o.exposure);
        gl.uniform3fv(at("u_ink"), colors.rgba(o.ink).slice(0, 3));
        gl.uniform3fv(at("u_paper"), colors.rgba(o.paper).slice(0, 3));
        gl.uniform3f(at("u_light"), light.x, light.y, light.s);
        fullscreen(gl, prog);
        present(shared, canvas);
      },
      destroy() {
        release();
        dropTexture(gl, key);
        colors.destroy();
      },
    };
  },
});

/** The uv scale that crops a frame to cover a w×h canvas. */
function coverScale(f: SourceFrame, w: number, h: number): [number, number] {
  const frame = f.width / Math.max(1, f.height);
  const canvas = w / Math.max(1, h);
  return canvas > frame ? [1, frame / canvas] : [canvas / frame, 1];
}
