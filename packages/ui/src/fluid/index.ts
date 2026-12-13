// A pale fluid gradient with typed text and a refractive ripple that follows
// the caret, or the pointer while it moves. After an After Effects breakdown
// by easebysrish; ui.rising.sh/effects/fluid/ walks through each stage.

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
import { FRAGMENT } from "./shader.ts";
import { caretOn, drawText, TYPE_MS, typedCount } from "./text.ts";

export const STAGES = [
  "gradient",
  "twist",
  "text",
  "ring",
  "refract",
  "final",
] as const;

export type FluidStage = (typeof STAGES)[number];

export type FluidOptions = {
  /** How far down the effect stack to draw; "final" is the full effect. */
  stage: FluidStage;
  phrase: string;
  /** Ripple height, 0..1. */
  wave: number;
  /** Refractive index of the liquid, 1..2. */
  ior: number;
  /** Whether the ripple follows the pointer while it moves. */
  pointer: boolean;
  /** The four gradient colours, any CSS colour, theme variables included. */
  colors: readonly [string, string, string, string];
  /** The text colour. */
  ink: string;
};

const POINTER_HOLD_MS = 1800;

export const fluid = defineScene<FluidOptions>({
  name: "fluid",
  defaults: {
    stage: "final",
    phrase: "How to make this fluid background",
    wave: 0.41,
    ior: 1.34,
    pointer: true,
    colors: ["#b9d3fb", "#e6defa", "#f7f8f6", "#a6cbf2"],
    ink: "#2e3b4f",
  },
  still: 12,
  setup(canvas, redraw) {
    const shared = sharedGL();
    if (!shared) return null;
    const { gl } = shared;
    const text = document.createElement("canvas");
    const ripple: [number, number] = [0.5, 0.5];
    const key = `fluid-text-${Math.random()}`;
    const colors = palette(canvas, redraw);

    return {
      draw(frame, o) {
        if (gl.isContextLost()) return;
        const phrase = o.phrase.trim() || " ";
        // With motion off the text shows complete, caret and all.
        const ms = frame.moving ? frame.time * 1000 : phrase.length * TYPE_MS;
        if (text.width !== frame.width || text.height !== frame.height) {
          text.width = frame.width;
          text.height = frame.height;
        }
        const caret = drawText(
          text,
          phrase,
          typedCount(phrase.length, ms),
          !frame.moving || caretOn(phrase.length, ms),
        );
        const target =
          o.pointer && frame.now - frame.pointer.at < POINTER_HOLD_MS
            ? frame.pointer.uv
            : caret;
        const follow = frame.moving ? 1 - Math.exp(-frame.dt * 6) : 1;
        ripple[0] += (target[0] - ripple[0]) * follow;
        ripple[1] += (target[1] - ripple[1]) * follow;

        const p = program(gl, "fluid", FULLSCREEN_VERTEX, FRAGMENT);
        gl.useProgram(p);
        viewport(shared, frame.width, frame.height);
        texture(gl, key);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          text,
        );
        const at = (name: string) => gl.getUniformLocation(p, name);
        gl.uniform2f(at("u_res"), frame.width, frame.height);
        gl.uniform1f(at("u_time"), frame.time);
        gl.uniform1i(at("u_stage"), Math.max(0, STAGES.indexOf(o.stage)));
        gl.uniform2f(at("u_ripple"), ripple[0], ripple[1]);
        gl.uniform1f(at("u_wave"), o.wave);
        gl.uniform1f(at("u_ior"), o.ior);
        gl.uniform1i(at("u_text"), 0);
        gl.uniform3fv(
          at("u_colors"),
          o.colors.flatMap((c) => colors.rgba(c).slice(0, 3)),
        );
        gl.uniform3fv(at("u_ink"), colors.rgba(o.ink).slice(0, 3));
        fullscreen(gl, p);
        present(shared, canvas);
      },
      destroy() {
        dropTexture(gl, key);
        colors.destroy();
      },
    };
  },
});
